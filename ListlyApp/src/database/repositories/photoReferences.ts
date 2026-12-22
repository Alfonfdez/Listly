import { inArray, type SQL } from 'drizzle-orm';
import { read, write } from '../access';
import type { DrizzleDb } from '../drizzle/engine';
import { items, lists } from '../drizzle/schema';
import { deleteItemPhotos, isAppPhotoUri, parseItemPhotos, serializeItemPhotos } from '../../utils/itemPhotos';
import { isWeb } from '../../utils/platform';

/**
 * Every photo URI referenced by any item (content-addressed files are shared).
 *
 * Locked lists cannot contain photos (spec 027; enforced by the lock modal and
 * `vaultRepo.lock`), so vault payloads are intentionally not scanned here. If
 * photos are ever allowed in locked lists, a plaintext URI index is required
 * before this can stay safe.
 */
export async function referencedPhotoUris(db: DrizzleDb): Promise<Set<string>> {
  const referenced = new Set<string>();
  const rows = await db.select({ pictures: items.pictures }).from(items).all();
  for (const row of rows) {
    for (const uri of parseItemPhotos(row.pictures)) referenced.add(uri);
  }
  return referenced;
}

/** Deletes the app-owned files that no item references any more. */
export async function deleteUnreferencedPhotos(uris: string[]): Promise<number> {
  const candidates = uris.filter(isAppPhotoUri);
  if (candidates.length === 0) return 0;
  const referenced = await read(referencedPhotoUris);
  const free = candidates.filter(uri => !referenced.has(uri));
  if (free.length > 0) await deleteItemPhotos(free);
  return free.length;
}

/**
 * Runs the row work and deletes only the photo files that no remaining item
 * still references (content-addressed photos are shared by copies). The
 * reference scan runs inside the transaction, after the mutation, so a
 * rollback leaves every file; the raw deletes happen after the commit.
 */
export async function writeDeletingPhotos(
  run: (db: DrizzleDb) => Promise<{ pictures: string | null }[]>,
): Promise<void> {
  const photos = await write(async db => {
    const removed = await run(db);
    const candidates = removed.flatMap(row => parseItemPhotos(row.pictures));
    // Web photos are data URIs and have no files to delete.
    if (isWeb || candidates.length === 0) return [];
    const referenced = await referencedPhotoUris(db);
    return candidates.filter(uri => !referenced.has(uri));
  });
  if (photos.length > 0) await deleteItemPhotos(photos);
}

export async function picturesOfLists(
  db: DrizzleDb,
  listIds: number[],
): Promise<{ pictures: string | null }[]> {
  if (listIds.length === 0) return [];
  return await db
    .select({ pictures: items.pictures })
    .from(items)
    .where(inArray(items.list_id, listIds))
    .all();
}

/** Deletes items matching `where` and returns their picture payloads. */
export async function deleteItemsWithPhotos(
  db: DrizzleDb,
  where: SQL | undefined,
): Promise<{ pictures: string | null }[]> {
  const rows = await db
    .select({ pictures: items.pictures })
    .from(items)
    .where(where)
    .all();
  await db.delete(items).where(where).run();
  return rows;
}

/** Deletes lists and returns the picture payloads of their items. */
export async function deleteListsWithPhotos(
  db: DrizzleDb,
  ids: number[],
): Promise<{ pictures: string | null }[]> {
  if (ids.length === 0) return [];
  const photos = await picturesOfLists(db, ids);
  await db.delete(lists).where(inArray(lists.id, ids)).run();
  return photos;
}

export async function duplicateItemPictures(pictures: string | null): Promise<string | null> {
  // Content-addressed photos are shared by the copy; reference-aware deletion
  // keeps the file while either row exists.
  return serializeItemPhotos(parseItemPhotos(pictures));
}
