import type { DatabaseHandle } from './types';
import { runExclusive } from './transaction';
import { deleteItemPhotos, listStoredPhotoUris, parseItemPhotos } from '../utils/itemPhotos';

export async function collectAllPhotoUris(database: DatabaseHandle): Promise<string[]> {
  const rows = await database.getAllAsync<{ pictures: string | null }>('SELECT pictures FROM items');
  const uris: string[] = [];
  for (const row of rows) {
    uris.push(...parseItemPhotos(row.pictures));
  }
  return uris;
}

interface WipeOptions {
  /** Keep the config row (delete all lists) instead of resetting it. */
  keepSettings: boolean;
}

/** Deletes every table's rows (children first); callers own the transaction. */
export async function clearTables(
  database: DatabaseHandle,
  { keepConfig }: { keepConfig: boolean },
): Promise<void> {
  await database.runAsync('DELETE FROM items');
  await database.runAsync('DELETE FROM lists');
  await database.runAsync('DELETE FROM collections');
  if (!keepConfig) await database.runAsync('DELETE FROM config');
  await database.runAsync('DELETE FROM vaults');
}

/**
 * Empties the database. The photo files (item references plus every stored
 * app photo file, including orphans and legacy vault photos) are collected
 * before the wipe and removed only after it commits: deleting them first would
 * leave rows pointing at files that are already gone if the wipe failed.
 */
export async function wipeRows(database: DatabaseHandle, { keepSettings }: WipeOptions): Promise<void> {
  const uris = new Set(await collectAllPhotoUris(database));
  for (const uri of listStoredPhotoUris()) uris.add(uri);
  await runExclusive(database, () => clearTables(database, { keepConfig: keepSettings }));
  if (uris.size > 0) {
    await deleteItemPhotos([...uris]);
  }
}
