import { and, eq, inArray } from 'drizzle-orm';
import { read, write } from '../access';
import { items, lists } from '../drizzle/schema';
import type { Item, ItemSearchRow } from '../types';
import type { DrizzleDb } from '../drizzle/engine';
import { itemSchema, itemSearchRowSchema } from '../schemas';
import { parseRowOrNull, parseRows } from '../validate';
import { dbTimestamp } from '../../utils/formatters';
import { toFlag } from '../../utils/flags';
import { nextPosition, reorderPositions, copyItemsInto, itemInsertValues, requireCreatedRow, nameExists } from './shared';
import { deleteItemsWithPhotos, picturesOfLists, writeDeletingPhotos } from './photoReferences';
import { DOMAIN_ERRORS, DuplicateItemNameError } from '../../constants/domainErrors';
import { TABLE_NAMES } from '../constants';

async function assertUniqueItemName(
  db: DrizzleDb,
  listId: number,
  name: string,
  excludeId?: number,
): Promise<void> {
  const duplicate = await nameExists(db, items, items.name, items.id, name.trim(), {
    excludeId,
    where: [eq(items.list_id, listId)],
  });
  if (duplicate) throw new DuplicateItemNameError();
}

export const itemRepo = {
  async listAll(): Promise<Item[]> {
    return read(async db => {
      const rows = await db.select().from(items).orderBy(items.position, items.id).all();
      return parseRows(itemSchema, TABLE_NAMES.items, rows);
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
      return parseRows(itemSearchRowSchema, TABLE_NAMES.items, rows);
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
      return parseRows(itemSchema, TABLE_NAMES.items, rows);
    });
  },

  async get(id: number): Promise<Item | null> {
    return read(async db => {
      const row = await db.select().from(items).where(eq(items.id, id)).get();
      return parseRowOrNull(itemSchema, TABLE_NAMES.items, row);
    });
  },

  async create(data: Omit<Item, 'id' | 'created_at' | 'updated_at' | 'amount_minor' | 'quantity' | 'position'> & {
    /** Defaults to the next position at the end of the list, inside the write. */
    position?: number;
    amount_minor?: number | null;
    quantity?: number;
  }): Promise<Item> {
    return write(async db => {
      await assertUniqueItemName(db, data.list_id, data.name);
      const position = data.position
        ?? await nextPosition(db, items, items.position, eq(items.list_id, data.list_id));
      const rows = await db
        .insert(items)
        .values(itemInsertValues({
          listId: data.list_id,
          name: data.name,
          checked: data.checked ?? 0,
          note: data.note,
          pictures: data.pictures,
          position,
          amountMinor: data.amount_minor,
          quantity: data.quantity,
        }))
        .returning()
        .all();
      return requireCreatedRow(itemSchema, TABLE_NAMES.items, rows);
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
    const patch: Partial<typeof items.$inferInsert> = {};
    if (data.name !== undefined) patch.name = data.name;
    if (data.checked !== undefined) patch.checked = data.checked;
    if (data.note !== undefined) patch.note = data.note;
    if (data.pictures !== undefined) patch.pictures = data.pictures;
    if (data.amount_minor !== undefined) patch.amount_minor = data.amount_minor;
    if (data.quantity !== undefined) patch.quantity = data.quantity;
    if (data.position !== undefined) patch.position = data.position;
    if (Object.keys(patch).length === 0) return;
    await write(async db => {
      if (data.name !== undefined) {
        const row = await db
          .select({ list_id: items.list_id })
          .from(items)
          .where(eq(items.id, id))
          .get();
        if (!row) return;
        await assertUniqueItemName(db, row.list_id, data.name, id);
      }
      await db
        .update(items)
        .set({ ...patch, updated_at: dbTimestamp() })
        .where(eq(items.id, id))
        .run();
    });
  },

  async delete(id: number): Promise<void> {
    await writeDeletingPhotos(db => deleteItemsWithPhotos(db, eq(items.id, id)));
  },

  async deleteMany(ids: number[]): Promise<void> {
    if (ids.length === 0) return;
    await writeDeletingPhotos(db => deleteItemsWithPhotos(db, inArray(items.id, ids)));
  },

  async toggle(id: number): Promise<void> {
    await write(async db => {
      const row = await db.select({ checked: items.checked }).from(items).where(eq(items.id, id)).get();
      if (!row) return;
      await db
        .update(items)
        .set({ checked: toFlag(row.checked !== 1), updated_at: dbTimestamp() })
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
    await writeDeletingPhotos(db =>
      deleteItemsWithPhotos(db, and(eq(items.list_id, listId), eq(items.checked, 1))));
  },

  async duplicateItems(sourceListId: number, targetListId: number): Promise<void> {
    await write(async db => {
      await copyItemsInto(db, sourceListId, targetListId);
    });
  },

  async mergeInto(sourceListId: number, targetListId: number): Promise<void> {
    if (sourceListId === targetListId) {
      throw new Error(DOMAIN_ERRORS.selfMerge);
    }
    await writeDeletingPhotos(async db => {
      await copyItemsInto(db, sourceListId, targetListId);
      const sourceRows = await picturesOfLists(db, [sourceListId]);
      await db.delete(lists).where(eq(lists.id, sourceListId)).run();
      return sourceRows;
    });
  },

  async existsByName(listId: number, name: string, excludeId?: number): Promise<boolean> {
    return read(db =>
      nameExists(db, items, items.name, items.id, name, {
        excludeId,
        where: [eq(items.list_id, listId)],
      }));
  },
};
