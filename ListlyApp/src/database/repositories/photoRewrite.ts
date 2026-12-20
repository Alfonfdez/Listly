import { eq, inArray } from 'drizzle-orm';
import { write } from '../access';
import { items } from '../drizzle/schema';
import { dbTimestamp } from '../../utils/formatters';
import { serializeItemPhotos } from '../../utils/itemPhotos';

export interface ItemPicturesRow {
  id: number;
  pictures: string | null;
}

export interface PictureRewrite {
  /** New picture list for the row. */
  pictures: string[];
  /** References removed by this rewrite. */
  refsRemoved: number;
  /** Photo URIs the row no longer references. */
  released: string[];
}

/**
 * Applies a picture rewrite to every item (or only the given ones) inside one
 * transaction, stamping `updated_at` only on the rows that change, and returns
 * the removed reference count plus the URIs the rewrite released.
 */
export async function rewriteItemPictures(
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
