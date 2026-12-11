import { and, eq, inArray, ne, type SQL } from 'drizzle-orm';
import { read, write } from '../access';
import { items, lists } from '../drizzle/schema';
import type { Item, ItemSearchRow } from '../types';
import { itemSchema, itemSearchRowSchema } from '../schemas';
import { parseRowOrNull, parseRows } from '../validate';
import { dbTimestamp } from '../../utils/formatters';
import { deleteItemPhotos, parseItemPhotos, serializeItemPhotos } from '../../utils/itemPhotos';
import { toFlag } from '../../utils/flags';
import { pickDefined } from '../../utils/pickDefined';
import { countRows, nextPosition, reorderPositions, copyItemsInto, requireCreatedRow, caseInsensitiveEquals, deleteUnreferencedPhotos, writeDeletingPhotos } from './shared';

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

export const itemRepo = {
  async listAll(): Promise<Item[]> {
    return read(async db => {
      const rows = await db.select().from(items).orderBy(items.position, items.id).all();
      return parseRows(itemSchema, 'items', rows);
    });
  },

  /**
   * Search projection: every item name grouped later by list. Avoids reading
   * (and parsing) `pictures`, which can be large base64 strings on web.
   */
  async searchNames(): Promise<ItemSearchRow[]> {
    return read(async db => {
      const rows = await db
        .select({ list_id: items.list_id, name: items.name })
        .from(items)
        .orderBy(items.list_id, items.position)
        .all();
      return parseRows(itemSearchRowSchema, 'items', rows);
    });
  },

  async listByList(listId: number): Promise<Item[]> {
    return read(async db => {
      const rows = await db
        .select()
        .from(items)
        .where(eq(items.list_id, listId))
        .orderBy(items.position)
        .all();
      return parseRows(itemSchema, 'items', rows);
    });
  },

  async get(id: number): Promise<Item | null> {
    return read(async db => {
      const row = await db.select().from(items).where(eq(items.id, id)).get();
      return parseRowOrNull(itemSchema, 'items', row);
    });
  },

  async create(data: Omit<Item, 'id' | 'created_at' | 'updated_at' | 'amount_minor' | 'quantity' | 'position'> & {
    /** Defaults to the next position at the end of the list, inside the write. */
    position?: number;
    amount_minor?: number | null;
    quantity?: number;
  }): Promise<Item> {
    return write(async db => {
      const amountMinor = data.amount_minor ?? null;
      const quantity = data.quantity ?? 0;
      const position = data.position
        ?? await nextPosition(db, items, items.position, eq(items.list_id, data.list_id));
      const rows = await db
        .insert(items)
        .values({
          list_id: data.list_id,
          name: data.name,
          checked: data.checked ?? 0,
          note: data.note ?? null,
          pictures: data.pictures ?? null,
          position,
          amount_minor: amountMinor,
          quantity,
        })
        .returning()
        .all();
      return requireCreatedRow(itemSchema, 'items', rows);
    });
  },

  async reorder(listId: number, orderedIds: number[]): Promise<void> {
    await reorderPositions(orderedIds, (db, id, i) =>
      db
        .update(items)
        .set({ position: i, updated_at: dbTimestamp() })
        .where(and(eq(items.id, id), eq(items.list_id, listId)))
        .run());
  },

  async update(id: number, data: Partial<Omit<Item, 'id' | 'created_at'>>): Promise<void> {
    await write(async db => {
      const set = pickDefined({
        name: data.name,
        checked: data.checked,
        note: data.note,
        pictures: data.pictures,
        amount_minor: data.amount_minor,
        quantity: data.quantity,
        position: data.position,
      });
      if (Object.keys(set).length === 0) return;
      await db.update(items).set({ ...set, updated_at: dbTimestamp() }).where(eq(items.id, id)).run();
    });
  },

  async delete(id: number): Promise<void> {
    await writeDeletingPhotos(async db => {
      const row = await db.select({ pictures: items.pictures }).from(items).where(eq(items.id, id)).get();
      await db.delete(items).where(eq(items.id, id)).run();
      return row ? [row] : [];
    });
  },

  async deleteMany(ids: number[]): Promise<void> {
    if (ids.length === 0) return;
    await writeDeletingPhotos(async db => {
      const rows = await db.select({ pictures: items.pictures }).from(items).where(inArray(items.id, ids)).all();
      await db.delete(items).where(inArray(items.id, ids)).run();
      return rows;
    });
  },

  async toggle(id: number): Promise<void> {
    await write(async db => {
      const row = await db.select({ checked: items.checked }).from(items).where(eq(items.id, id)).get();
      if (!row) return;
      await db
        .update(items)
        .set({ checked: row.checked === 1 ? 0 : 1, updated_at: dbTimestamp() })
        .where(eq(items.id, id))
        .run();
    });
  },

  async setAllChecked(listId: number, checked: boolean): Promise<void> {
    await write(async db => {
      await db
        .update(items)
        .set({ checked: toFlag(checked), updated_at: dbTimestamp() })
        .where(eq(items.list_id, listId))
        .run();
    });
  },

  async deleteCompleted(listId: number): Promise<void> {
    await writeDeletingPhotos(async db => {
      const rows = await db
        .select({ pictures: items.pictures })
        .from(items)
        .where(and(eq(items.list_id, listId), eq(items.checked, 1)))
        .all();
      await db
        .delete(items)
        .where(and(eq(items.list_id, listId), eq(items.checked, 1)))
        .run();
      return rows;
    });
  },

  async duplicateItems(sourceListId: number, targetListId: number): Promise<void> {
    await write(async db => {
      await copyItemsInto(db, sourceListId, targetListId);
    });
  },

  async mergeInto(sourceListId: number, targetListId: number): Promise<void> {
    if (sourceListId === targetListId) {
      throw new Error('Cannot merge a list into itself');
    }
    await writeDeletingPhotos(async db => {
      await copyItemsInto(db, sourceListId, targetListId);
      const sourceRows = await db
        .select({ pictures: items.pictures })
        .from(items)
        .where(eq(items.list_id, sourceListId))
        .all();
      await db.delete(lists).where(eq(lists.id, sourceListId)).run();
      return sourceRows;
    });
  },

  async existsByName(listId: number, name: string, excludeId?: number): Promise<boolean> {
    return read(async db => {
      const conditions: SQL[] = [eq(items.list_id, listId), caseInsensitiveEquals(items.name, name)];
      if (excludeId !== undefined) conditions.push(ne(items.id, excludeId));
      return (await countRows(db, items, conditions)) > 0;
    });
  },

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
