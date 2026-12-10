import { and, eq, inArray, ne, type SQL } from 'drizzle-orm';
import { read, write } from '../access';
import { items, lists } from '../drizzle/schema';
import type { Item, ItemSearchRow } from '../types';
import { itemSchema, itemSearchRowSchema } from '../schemas';
import { parseRowOrNull, parseRows } from '../validate';
import { dbTimestamp } from '../../utils/formatters';
import { deleteItemPhotos, isAppPhotoUri, parseItemPhotos, serializeItemPhotos } from '../../utils/itemPhotos';
import { toFlag } from '../../utils/flags';
import { pickDefined } from '../../utils/pickDefined';
import { countRows, nextPosition, reorderPositions, copyItemsInto, requireCreatedRow, caseInsensitiveEquals, referencedPhotoUris, writeDeletingPhotos } from './shared';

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
    const candidates = uris.filter(isAppPhotoUri);
    if (candidates.length === 0) return 0;
    const referenced = await read(referencedPhotoUris);
    const free = candidates.filter(uri => !referenced.has(uri));
    if (free.length > 0) await deleteItemPhotos(free);
    return free.length;
  },

  /**
   * Removes the given photo URIs from every item that references them and then
   * deletes the matching app-owned files. Missing references are simply dropped;
   * a rolled-back transaction never deletes a file.
   */
  async removePhotos(uris: string[]): Promise<{ refsRemoved: number; filesRemoved: number }> {
    const targets = new Set(uris);
    if (targets.size === 0) return { refsRemoved: 0, filesRemoved: 0 };
    const removed = new Set<string>();
    let refsRemoved = 0;
    await write(async db => {
      const rows = await db.select({ id: items.id, pictures: items.pictures }).from(items).all();
      for (const row of rows) {
        const pictures = parseItemPhotos(row.pictures);
        if (!pictures.some(uri => targets.has(uri))) continue;
        const kept = pictures.filter(uri => !targets.has(uri));
        refsRemoved += pictures.length - kept.length;
        for (const uri of pictures) {
          if (targets.has(uri)) removed.add(uri);
        }
        await db
          .update(items)
          .set({ pictures: serializeItemPhotos(kept), updated_at: dbTimestamp() })
          .where(eq(items.id, row.id))
          .run();
      }
    });
    if (removed.size > 0) {
      await deleteItemPhotos([...removed]);
    }
    return { refsRemoved, filesRemoved: removed.size };
  },
};
