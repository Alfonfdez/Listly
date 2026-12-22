import type { DatabaseHandle } from './types';
import { openEngine } from './engine';
import { migrateDatabase, SCHEMA_VERSION } from './migrations';
import { wipeRows } from './wipe';
import { DATABASE_NAME, FOREIGN_KEYS_SQL } from './constants';

export { SCHEMA_VERSION };

let dbPromise: Promise<DatabaseHandle> | null = null;

export function getDatabase(): Promise<DatabaseHandle> {
  if (!dbPromise) {
    dbPromise = openEngine(DATABASE_NAME).catch(error => {
      // A failed open must not poison every later retry.
      dbPromise = null;
      throw error;
    });
  }
  return dbPromise;
}

let initPromise: Promise<DatabaseHandle> | null = null;

export function initDatabase(): Promise<DatabaseHandle> {
  if (!initPromise) {
    initPromise = (async () => {
      const database = await getDatabase();
      await database.execAsync(FOREIGN_KEYS_SQL);
      await migrateDatabase(database);
      return database;
    })().catch(error => {
      // The App retry path must be able to try the whole initialization again.
      initPromise = null;
      throw error;
    });
  }
  return initPromise;
}

export async function clearDataKeepSettings(): Promise<void> {
  await wipeRows(await getDatabase(), { keepSettings: true });
}

export async function resetDatabase(): Promise<void> {
  await wipeRows(await getDatabase(), { keepSettings: false });
}
