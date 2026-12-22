import { DB_FILE_KEY, type DatabaseStorage } from '../sqliteWeb';
import { DATABASE_NAME, DB_STORE_NAME, INDEXED_DB_VERSION } from '../constants';

interface OpenHandle {
  db: IDBDatabase | null;
  promise: Promise<IDBDatabase | null>;
}

let open: OpenHandle | null = null;

function dropOpen(handle: OpenHandle): void {
  if (open === handle) open = null;
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (open) return open.promise;
  let request: IDBOpenDBRequest;
  try {
    request = indexedDB.open(DATABASE_NAME, INDEXED_DB_VERSION);
  } catch (error) {
    return Promise.reject(error);
  }
  const handle: OpenHandle = { db: null, promise: Promise.resolve(null) };
  handle.promise = new Promise<IDBDatabase>((resolve, reject) => {
    let settled = false;
    const fail = (error: unknown) => {
      if (settled) return;
      settled = true;
      dropOpen(handle);
      reject(error);
    };
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(DB_STORE_NAME)) {
        db.createObjectStore(DB_STORE_NAME);
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      if (settled) {
        // A blocked attempt already rejected and cleared the cache; close the
        // late connection instead of leaking it.
        db.close();
        return;
      }
      settled = true;
      handle.db = db;
      db.onversionchange = () => {
        db.close();
        dropOpen(handle);
      };
      db.onclose = () => {
        dropOpen(handle);
      };
      resolve(db);
    };
    request.onerror = () => {
      fail(request.error ?? new Error('Failed to open IndexedDB'));
    };
    request.onblocked = () => {
      fail(new Error('IndexedDB open blocked'));
    };
  });
  open = handle;
  return handle.promise;
}

function objectStore(mode: IDBTransactionMode): Promise<IDBObjectStore | null> {
  return openDatabase().then((db) => {
    if (!db) return null;
    try {
      return db.transaction(DB_STORE_NAME, mode).objectStore(DB_STORE_NAME);
    } catch (error) {
      // A closed or version-changed connection cannot be reused; drop it so
      // the next operation reopens.
      if (open?.db === db) open = null;
      throw error;
    }
  });
}

export function createIndexedDbStorage(): DatabaseStorage {
  return {
    async get(): Promise<Uint8Array | null> {
      const store = await objectStore('readonly');
      if (!store) return null;
      return new Promise((resolve, reject) => {
        const request = store.get(DB_FILE_KEY);
        request.onsuccess = () => {
          const value = request.result;
          resolve(value instanceof Uint8Array ? value : null);
        };
        request.onerror = () => reject(request.error ?? new Error('Failed to read IndexedDB'));
      });
    },
    async set(data: Uint8Array): Promise<void> {
      const store = await objectStore('readwrite');
      if (!store) return;
      await new Promise<void>((resolve, reject) => {
        const request = store.put(data, DB_FILE_KEY);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error ?? new Error('Failed to write IndexedDB'));
      });
    },
  };
}
