import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DATABASE_NAME, DB_STORE_NAME, INDEXED_DB_VERSION } from '../../src/database/constants';

type Handler = (() => void) | null;

interface FakeRequest {
  result: unknown;
  error: Error | null;
  onupgradeneeded: Handler;
  onsuccess: Handler;
  onerror: Handler;
  onblocked: Handler;
}

function makeRequest(): FakeRequest {
  return {
    result: undefined,
    error: null,
    onupgradeneeded: null,
    onsuccess: null,
    onerror: null,
    onblocked: null,
  };
}

function makeStore() {
  const getRequests: FakeRequest[] = [];
  const putRequests: FakeRequest[] = [];
  return {
    get: vi.fn(() => {
      const request = makeRequest();
      getRequests.push(request);
      return request;
    }),
    put: vi.fn(() => {
      const request = makeRequest();
      putRequests.push(request);
      return request;
    }),
    getRequests,
    putRequests,
  };
}

function makeDb(options: {
  stores?: string[];
  store?: ReturnType<typeof makeStore>;
  failTransaction?: Error;
} = {}) {
  const stores = new Set(options.stores ?? []);
  const store = options.store ?? makeStore();
  return {
    objectStoreNames: { contains: (name: string) => stores.has(name) },
    createObjectStore: vi.fn((name: string) => {
      stores.add(name);
    }),
    transaction: vi.fn(() => {
      if (options.failTransaction) throw options.failTransaction;
      return { objectStore: () => store };
    }),
    close: vi.fn(),
    onversionchange: null as Handler,
    onclose: null as Handler,
  };
}

function makeOpenFactory() {
  const requests: FakeRequest[] = [];
  const open = vi.fn((_name: string, _version?: number) => {
    const request = makeRequest();
    requests.push(request);
    return request;
  });
  return { open, requests };
}

function stubIndexedDb(open: ReturnType<typeof vi.fn>) {
  vi.stubGlobal('indexedDB', { open } as unknown as IDBFactory);
}

const flush = () => new Promise<void>(resolve => setTimeout(resolve, 0));

async function loadStorage() {
  const module = await import('../../src/database/storage/indexedDb');
  return module.createIndexedDbStorage();
}

async function finishOpen(request: FakeRequest, db: ReturnType<typeof makeDb>) {
  request.result = db;
  request.onsuccess?.();
  await flush();
}

describe('IndexedDB storage', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('returns null and skips IndexedDB when unavailable', async () => {
    vi.stubGlobal('indexedDB', undefined);
    const storage = await loadStorage();

    await expect(storage.get()).resolves.toBeNull();
    await expect(storage.set(new Uint8Array([1]))).resolves.toBeUndefined();
  });

  it('creates the object store on upgrade and reads/writes through it', async () => {
    const { open, requests } = makeOpenFactory();
    stubIndexedDb(open);
    const store = makeStore();
    const db = makeDb({ store });
    const storage = await loadStorage();

    const pendingGet = storage.get();
    expect(open).toHaveBeenCalledWith(DATABASE_NAME, INDEXED_DB_VERSION);
    const openRequest = requests[0];
    openRequest.result = db;
    openRequest.onupgradeneeded?.();
    expect(db.createObjectStore).toHaveBeenCalledWith(DB_STORE_NAME);
    await finishOpen(openRequest, db);

    const getRequest = store.getRequests[0];
    expect(store.get).toHaveBeenCalledWith(DB_STORE_NAME);
    getRequest.result = new Uint8Array([1, 2]);
    getRequest.onsuccess?.();
    await expect(pendingGet).resolves.toEqual(new Uint8Array([1, 2]));

    const bytes = new Uint8Array([3, 4]);
    const pendingSet = storage.set(bytes);
    await flush();
    const putRequest = store.putRequests[0];
    expect(store.put).toHaveBeenCalledWith(bytes, DB_STORE_NAME);
    putRequest.onsuccess?.();
    await expect(pendingSet).resolves.toBeUndefined();
  });

  it('treats non-binary values as empty and propagates read/write errors', async () => {
    const { open, requests } = makeOpenFactory();
    stubIndexedDb(open);
    const store = makeStore();
    const db = makeDb({ store });
    const storage = await loadStorage();

    const firstGet = storage.get();
    await finishOpen(requests[0], db);
    store.getRequests[0].result = 'not bytes';
    store.getRequests[0].onsuccess?.();
    await expect(firstGet).resolves.toBeNull();

    const failingGet = storage.get();
    await flush();
    store.getRequests[1].error = new Error('read failed');
    store.getRequests[1].onerror?.();
    await expect(failingGet).rejects.toThrow('read failed');

    const failingSet = storage.set(new Uint8Array([5]));
    await flush();
    store.putRequests[0].error = new Error('write failed');
    store.putRequests[0].onerror?.();
    await expect(failingSet).rejects.toThrow('write failed');
  });

  it('clears a failed open so the next operation retries', async () => {
    const { open, requests } = makeOpenFactory();
    stubIndexedDb(open);
    const storage = await loadStorage();

    const first = storage.get();
    requests[0].error = new Error('transient open failure');
    requests[0].onerror?.();
    await expect(first).rejects.toThrow('transient open failure');
    expect(open).toHaveBeenCalledTimes(1);

    const store = makeStore();
    const db = makeDb({ store });
    const second = storage.get();
    expect(open).toHaveBeenCalledTimes(2);
    await finishOpen(requests[1], db);
    store.getRequests[0].result = null;
    store.getRequests[0].onsuccess?.();
    await expect(second).resolves.toBeNull();
  });

  it('rejects a blocked open, closes a late connection and retries next time', async () => {
    const { open, requests } = makeOpenFactory();
    stubIndexedDb(open);
    const storage = await loadStorage();

    const first = storage.get();
    requests[0].onblocked?.();
    await expect(first).rejects.toThrow('IndexedDB open blocked');

    const lateDb = makeDb();
    requests[0].result = lateDb;
    requests[0].onsuccess?.();
    expect(lateDb.close).toHaveBeenCalledTimes(1);

    const store = makeStore();
    const db = makeDb({ store });
    const second = storage.get();
    expect(open).toHaveBeenCalledTimes(2);
    await finishOpen(requests[1], db);
    store.getRequests[0].result = null;
    store.getRequests[0].onsuccess?.();
    await expect(second).resolves.toBeNull();
  });

  it('drops the cached connection on versionchange so the next operation reopens', async () => {
    const { open, requests } = makeOpenFactory();
    stubIndexedDb(open);
    const firstStore = makeStore();
    const firstDb = makeDb({ store: firstStore });
    const storage = await loadStorage();

    const first = storage.get();
    await finishOpen(requests[0], firstDb);
    firstStore.getRequests[0].result = null;
    firstStore.getRequests[0].onsuccess?.();
    await expect(first).resolves.toBeNull();

    firstDb.onversionchange?.();
    expect(firstDb.close).toHaveBeenCalledTimes(1);

    const secondStore = makeStore();
    const secondDb = makeDb({ store: secondStore });
    const second = storage.get();
    expect(open).toHaveBeenCalledTimes(2);
    await finishOpen(requests[1], secondDb);
    secondStore.getRequests[0].result = null;
    secondStore.getRequests[0].onsuccess?.();
    await expect(second).resolves.toBeNull();
  });

  it('drops a connection whose transaction creation fails so the next operation reopens', async () => {
    const { open, requests } = makeOpenFactory();
    stubIndexedDb(open);
    const brokenDb = makeDb({ failTransaction: new Error('connection closed') });
    const storage = await loadStorage();

    const first = storage.get();
    requests[0].result = brokenDb;
    requests[0].onsuccess?.();
    await expect(first).rejects.toThrow('connection closed');

    const store = makeStore();
    const db = makeDb({ store });
    const second = storage.get();
    expect(open).toHaveBeenCalledTimes(2);
    await finishOpen(requests[1], db);
    store.getRequests[0].result = null;
    store.getRequests[0].onsuccess?.();
    await expect(second).resolves.toBeNull();
  });
});
