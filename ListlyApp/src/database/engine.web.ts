import sqlWasmUrl from 'sql.js/dist/sql-wasm-browser.wasm';
import { createSqlJsDatabase, onPersistenceError, type SqlJsDatabase } from './sqliteWeb';
import { createIndexedDbStorage } from './storage/indexedDb';
import type { DatabaseHandle } from './types';
import { logError, ERROR_SCOPE } from '../utils/errors';

onPersistenceError((error) => logError(ERROR_SCOPE.saveDatabase, error));

/**
 * The sql.js database lives in memory and is snapshotted to IndexedDB. Flushing
 * when the tab is hidden or closed keeps the last writes that were still in the
 * persistence queue from being lost on reload.
 */
function registerDurabilityHooks(db: SqlJsDatabase): void {
  const flush = () => {
    // The persistence error listener already reports failures; swallow the
    // rejection here so the unload hook never produces an unhandled rejection.
    void db.flush().catch(() => {});
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flush();
    });
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', flush);
  }
}

export async function openEngine(_name: string): Promise<DatabaseHandle> {
  const storage = createIndexedDbStorage();
  const bytes = await storage.get();
  const db = await createSqlJsDatabase(bytes, storage, () => sqlWasmUrl);
  registerDurabilityHooks(db);
  return db;
}
