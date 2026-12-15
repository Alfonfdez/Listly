import { eq, inArray } from 'drizzle-orm';
import { write } from '../access';
import { items } from '../drizzle/schema';
import { dbTimestamp } from '../../utils/formatters';
import { deleteItemPhotos, parseItemPhotos, serializeItemPhotos } from '../../utils/itemPhotos';
import { deleteUnreferencedPhotos } from './photoReferences';

interface ItemPicturesRow {
  id: number;
  pictures: string | null;
}

interface PictureRewrite {
  /** New picture list for the row. */
  pictures: string[];
  /** References removed by this rewrite. */
  refsRemoved: number;
  /** Photo URIs the row no longer references. */
  released: string[];
}

/** No reference removed and no file released. */
const NO_PHOTO_CHANGE = { refsRemoved: 0, filesReleased: 0 };

/**
 * Applies a picture rewrite to every item (or only the given ones) inside one
 * transaction, stamping `updated_at` only on the rows that change, and returns
 * the removed reference count plus the URIs the rewrite released.
 */
async function rewriteItemPictures(
  rewrite: (row: ItemPicturesRow) => PictureRewrite | null,
  itemIds?: readonly number[],
  touchUpdatedAt = true,
): Promise<{ refsRemoved: number; released: Set<string> }> {
  const released = new Set<string>();
  let refsRemoved = 0;
  if (itemIds !== undefined && itemIds.length === 0) return { refsRemoved, released };

  await write(async db => {
    const query = db.select({ id: items.id, pictures: items.pictures }).from(items);
    const rows = itemIds === undefined
      ? await query.all()
      : await query.where(inArray(items.id, [...itemIds])).all();
    for (const row of rows) {
      const result = rewrite(row);
      if (result === null) continue;
      refsRemoved += result.refsRemoved;
      for (const uri of result.released) released.add(uri);
      await db
        .update(items)
        .set({
          pictures: serializeItemPhotos(result.pictures),
          ...(touchUpdatedAt ? { updated_at: dbTimestamp() } : {}),
        })
        .where(eq(items.id, row.id))
        .run();
    }
  });

  return { refsRemoved, released };
}

export const itemPhotoRepo = {
  /**
   * Deletes the given app photo files only when no item references them any
   * more. Used by the add/edit form, whose unsaved changes live outside the
   * repositories.
   */
  async deletePhotosIfUnreferenced(uris: string[]): Promise<number> {
    return deleteUnreferencedPhotos(uris);
  },

  /**
   * Removes the selected references only (one item's occurrence), then deletes
   * the app-owned files that no item references any more.
   */
  async removePhotoRefs(
    refs: { itemId: number; uri: string }[],
  ): Promise<{ refsRemoved: number; filesReleased: number }> {
    const byItem = new Map<number, Set<string>>();
    for (const ref of refs) {
      const uris = byItem.get(ref.itemId);
      if (uris) uris.add(ref.uri);
      else byItem.set(ref.itemId, new Set([ref.uri]));
    }
    if (byItem.size === 0) return NO_PHOTO_CHANGE;

    const { refsRemoved, released } = await rewriteItemPictures(row => {
      const targets = byItem.get(row.id);
      if (!targets) return null;
      const pictures = parseItemPhotos(row.pictures);
      const kept = pictures.filter(uri => !targets.has(uri));
      if (kept.length === pictures.length) return null;
      return {
        pictures: kept,
        refsRemoved: pictures.length - kept.length,
        released: pictures.filter(uri => targets.has(uri)),
      };
    }, [...byItem.keys()]);

    const filesReleased = released.size > 0
      ? await deleteUnreferencedPhotos([...released])
      : 0;
    return { refsRemoved, filesReleased };
  },

  /**
   * Repoints photo URIs to their canonical file (duplicate merge) in one
   * transaction, then deletes the replaced files that are now unreferenced.
   */
  async replacePhotoUris(mapping: Map<string, string>): Promise<{ refsUpdated: number; filesReleased: number }> {
    if (mapping.size === 0) return { refsUpdated: 0, filesReleased: 0 };
    // This is a background cleanup (autoMergeDuplicatePhotos), not a user edit:
    // keep the item's Updated timestamp untouched.
    const { refsRemoved: refsUpdated, released } = await rewriteItemPictures(row => {
      const pictures = parseItemPhotos(row.pictures);
      const replaced: string[] = [];
      const next = pictures.map(uri => {
        const canonical = mapping.get(uri);
        if (!canonical || canonical === uri) return uri;
        replaced.push(uri);
        return canonical;
      });
      if (replaced.length === 0) return null;
      return {
        pictures: [...new Set(next)],
        refsRemoved: replaced.length,
        released: replaced,
      };
    }, undefined, false);

    const filesReleased = released.size > 0
      ? await deleteUnreferencedPhotos([...released])
      : 0;
    return { refsUpdated, filesReleased };
  },

  /**
   * Removes the given photo URIs from every item that references them and then
   * deletes the released app-owned files. Missing references are simply dropped;
   * a rolled-back transaction never deletes a file.
   */
  async removePhotos(uris: string[]): Promise<{ refsRemoved: number; filesReleased: number }> {
    const targets = new Set(uris);
    if (targets.size === 0) return NO_PHOTO_CHANGE;

    const { refsRemoved, released } = await rewriteItemPictures(row => {
      const pictures = parseItemPhotos(row.pictures);
      const kept = pictures.filter(uri => !targets.has(uri));
      if (kept.length === pictures.length) return null;
      return {
        pictures: kept,
        refsRemoved: pictures.length - kept.length,
        released: pictures.filter(uri => targets.has(uri)),
      };
    });

    if (released.size > 0) await deleteItemPhotos([...released]);
    return { refsRemoved, filesReleased: released.size };
  },
};
