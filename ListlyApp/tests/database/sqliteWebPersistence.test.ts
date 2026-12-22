import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  SqlJsPersistence,
  onPersistenceError,
  type PersistenceDb,
} from '../../src/database/sqliteWebPersistence';
import { FOREIGN_KEYS_SQL } from '../../src/database/constants';

function makeStorage() {
  return {
    get: vi.fn(async (): Promise<Uint8Array | null> => null),
    set: vi.fn(async (_data: Uint8Array): Promise<void> => {}),
  };
}

function makeDb() {
  const exportFn = vi.fn(() => new Uint8Array([1, 2, 3]));
  const execFn = vi.fn((_source: string) => {});
  const db: PersistenceDb = { export: exportFn, exec: execFn };
  return { db, exportFn, execFn };
}

describe('SqlJsPersistence', () => {
  let cleanups: (() => void)[] = [];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    for (const cleanup of cleanups) cleanup();
    cleanups = [];
  });

  function listen() {
    const listener = vi.fn((_error: unknown) => {});
    cleanups.push(onPersistenceError(listener));
    return listener;
  }

  it('no-ops without storage and while a transaction is open', async () => {
    const { db, exportFn } = makeDb();
    const noStorage = new SqlJsPersistence(db, null);
    noStorage.requestPersist(false);
    await noStorage.flush();
    expect(exportFn).not.toHaveBeenCalled();

    const storage = makeStorage();
    const persistence = new SqlJsPersistence(db, storage);
    persistence.requestPersist(true);
    await persistence.flush();
    expect(exportFn).not.toHaveBeenCalled();
    expect(storage.set).not.toHaveBeenCalled();

    persistence.requestPersist(false);
    await persistence.flush();
    expect(exportFn).toHaveBeenCalledTimes(1);
    expect(storage.set).toHaveBeenCalledTimes(1);
  });

  it('coalesces a burst into one snapshot and does not re-export when clean', async () => {
    const storage = makeStorage();
    const { db, exportFn } = makeDb();
    const persistence = new SqlJsPersistence(db, storage);

    persistence.requestPersist(false);
    persistence.requestPersist(false);
    persistence.requestPersist(false);
    await persistence.flush();

    expect(exportFn).toHaveBeenCalledTimes(1);
    expect(storage.set).toHaveBeenCalledTimes(1);

    await persistence.flush();
    expect(exportFn).toHaveBeenCalledTimes(1);
    expect(storage.set).toHaveBeenCalledTimes(1);
  });

  it('re-applies the foreign-keys pragma after export before writing', async () => {
    const storage = makeStorage();
    const { db, exportFn, execFn } = makeDb();
    const persistence = new SqlJsPersistence(db, storage);

    persistence.requestPersist(false);
    await persistence.flush();

    expect(execFn).toHaveBeenCalledWith(FOREIGN_KEYS_SQL);
    expect(exportFn.mock.invocationCallOrder[0]).toBeLessThan(execFn.mock.invocationCallOrder[0]);
    expect(execFn.mock.invocationCallOrder[0]).toBeLessThan(storage.set.mock.invocationCallOrder[0]);
    expect(storage.set).toHaveBeenCalledWith(new Uint8Array([1, 2, 3]));
  });

  it('reschedules a write that lands between drain completion and cleanup', async () => {
    const storage = makeStorage();
    const { db, exportFn } = makeDb();
    let resolveSet!: () => void;
    const pendingSet = new Promise<void>(resolve => {
      resolveSet = resolve;
    });
    storage.set.mockReturnValueOnce(pendingSet);
    const persistence = new SqlJsPersistence(db, storage);

    persistence.requestPersist(false);
    await Promise.resolve();
    pendingSet.then(() => {
      queueMicrotask(() => persistence.requestPersist(false));
    });
    resolveSet();
    await persistence.flush();

    expect(exportFn).toHaveBeenCalledTimes(2);
    expect(storage.set).toHaveBeenCalledTimes(2);
  });

  it('retries a transient storage failure once and stays quiet', async () => {
    const storage = makeStorage();
    const { db, exportFn } = makeDb();
    const listener = listen();
    storage.set.mockRejectedValueOnce(new Error('transient'));
    const persistence = new SqlJsPersistence(db, storage);

    persistence.requestPersist(false);
    await expect(persistence.flush()).resolves.toBeUndefined();

    expect(exportFn).toHaveBeenCalledTimes(2);
    expect(storage.set).toHaveBeenCalledTimes(2);
    expect(listener).not.toHaveBeenCalled();
  });

  it('resolves flush again once a later snapshot succeeds', async () => {
    const storage = makeStorage();
    const { db } = makeDb();
    storage.set
      .mockRejectedValueOnce(new Error('first failure'))
      .mockRejectedValueOnce(new Error('second failure'));
    const persistence = new SqlJsPersistence(db, storage);

    persistence.requestPersist(false);
    await expect(persistence.flush()).rejects.toThrow('second failure');

    persistence.requestPersist(false);
    await expect(persistence.flush()).resolves.toBeUndefined();
    await expect(persistence.flush()).resolves.toBeUndefined();
  });

  it('keeps background flush failures handled and reports them once', async () => {
    const storage = makeStorage();
    const { db } = makeDb();
    const listener = listen();
    storage.set.mockRejectedValue(new Error('disk full'));
    const persistence = new SqlJsPersistence(db, storage);

    persistence.requestPersist(false);
    await vi.waitFor(() => expect(listener).toHaveBeenCalledTimes(1));
    expect(storage.set).toHaveBeenCalledTimes(2);
  });

  it('reports a persistent failure once per session and stops after unsubscribe', async () => {
    const storage = makeStorage();
    const { db } = makeDb();
    const listener = listen();
    storage.set.mockRejectedValue(new Error('disk full'));
    const persistence = new SqlJsPersistence(db, storage);

    persistence.requestPersist(false);
    await expect(persistence.flush()).rejects.toThrow('disk full');
    expect(storage.set).toHaveBeenCalledTimes(2);
    expect(listener).toHaveBeenCalledTimes(1);

    persistence.requestPersist(false);
    await expect(persistence.flush()).rejects.toThrow('disk full');
    expect(storage.set).toHaveBeenCalledTimes(4);
    expect(listener).toHaveBeenCalledTimes(1);

    cleanups = [];
    const cleanup = onPersistenceError(listener);
    cleanup();
    const another = new SqlJsPersistence(db, storage);
    another.requestPersist(false);
    await expect(another.flush()).rejects.toThrow('disk full');
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
