import { desc, eq, inArray, ne, sql, type SQL } from 'drizzle-orm';
import { read, write } from '../access';
import { lists, items } from '../drizzle/schema';
import { runResultOf } from '../drizzle/proxy';
import type { List, ListWithCounts } from '../types';
import type { AmountFormat, ListKind } from '../../constants/types';
import type { CurrencyId } from '../../constants/currencies';
import { listSchema } from '../schemas';
import { parseRowOrNull, parseRows } from '../validate';
import { dbTimestamp } from '../../utils/formatters';
import { countRows, countsSelection, nextPosition, positionsPerContainer, copyItemsInto, picturesOfLists, writeDeletingPhotos } from './shared';

export type NewList = Omit<
  List,
  'id' | 'created_at' | 'position' | 'pinned' | 'collection_id' | 'kind' | 'currency' | 'amount_format'
> & {
  collection_id?: number | null;
  kind?: ListKind;
  currency?: CurrencyId | null;
  amount_format?: AmountFormat | null;
};

export const listRepo = {
  async list(): Promise<List[]> {
    return read(async db => {
      const rows = await db.select().from(lists).orderBy(desc(lists.pinned), lists.position, lists.id).all();
      return parseRows(listSchema, 'lists', rows);
    });
  },

  async get(id: number): Promise<List | null> {
    return read(async db => {
      const row = await db.select().from(lists).where(eq(lists.id, id)).get();
      return parseRowOrNull(listSchema, 'lists', row);
    });
  },

  async create(data: NewList): Promise<List> {
    return write(async db => {
      const collectionId = data.collection_id ?? null;
      const position = await nextPosition(
        db,
        lists,
        lists.position,
        collectionId !== null ? eq(lists.collection_id, collectionId) : sql`${lists.collection_id} IS NULL`,
      );
      const result = await db
        .insert(lists)
        .values({
          name: data.name,
          color: data.color,
          icon: data.icon,
          collection_id: collectionId,
          position,
          kind: data.kind ?? 'standard',
          currency: data.currency ?? null,
          amount_format: data.amount_format ?? null,
        })
        .run();
      return {
        ...data,
        collection_id: collectionId,
        kind: data.kind ?? 'standard',
        currency: data.currency ?? null,
        amount_format: data.amount_format ?? null,
        id: runResultOf(result).lastInsertRowId,
        created_at: dbTimestamp(),
        position,
        pinned: 0,
      };
    });
  },

  async duplicate(
    id: number,
    data: { name: string; color: string; icon: string; collection_id?: number | null },
  ): Promise<List> {
    return await write(async db => {
      const collectionId = data.collection_id ?? null;
      const source = await db
        .select({ kind: lists.kind, currency: lists.currency, amount_format: lists.amount_format })
        .from(lists)
        .where(eq(lists.id, id))
        .get();
      const sourceKind = source?.kind ?? 'standard';
      const sourceCurrency = source?.currency ?? null;
      const sourceAmountFormat = source?.amount_format ?? null;
      const position = await nextPosition(
        db,
        lists,
        lists.position,
        collectionId !== null ? eq(lists.collection_id, collectionId) : sql`${lists.collection_id} IS NULL`,
      );
      const created = await db
        .insert(lists)
        .values({
          name: data.name,
          color: data.color,
          icon: data.icon,
          collection_id: collectionId,
          position,
          kind: sourceKind,
          currency: sourceCurrency,
          amount_format: sourceAmountFormat,
        })
        .run();
      const newId = runResultOf(created).lastInsertRowId;
      await copyItemsInto(db, id, newId);
      return {
        ...data,
        collection_id: collectionId,
        kind: sourceKind,
        currency: sourceCurrency,
        amount_format: sourceAmountFormat,
        id: newId,
        created_at: dbTimestamp(),
        position,
        pinned: 0,
      };
    });
  },

  async reorder(orderedIds: number[]): Promise<void> {
    if (orderedIds.length === 0) return;
    await write(async db => {
      const rows = await db
        .select({ id: lists.id, collection_id: lists.collection_id })
        .from(lists)
        .where(inArray(lists.id, orderedIds))
        .all();
      const positions = positionsPerContainer(
        orderedIds,
        new Map(rows.map(row => [row.id, row.collection_id])),
      );
      for (const id of orderedIds) {
        await db
          .update(lists)
          .set({ position: positions.get(id) ?? 0 })
          .where(eq(lists.id, id))
          .run();
      }
    });
  },

  // Drag reorder with an optional pin change (spec 021 "A2"). Positions are
  // per container, like `reorder`; the pin applies to the dragged list.
  async reorderFromDrag(orderedIds: number[], draggedId: number, pin: boolean | null): Promise<void> {
    if (orderedIds.length === 0) return;
    await write(async db => {
      const rows = await db
        .select({ id: lists.id, collection_id: lists.collection_id })
        .from(lists)
        .where(inArray(lists.id, orderedIds))
        .all();
      const positions = positionsPerContainer(
        orderedIds,
        new Map(rows.map(row => [row.id, row.collection_id])),
      );
      if (pin !== null) {
        await db
          .update(lists)
          .set({ pinned: pin ? 1 : 0 })
          .where(eq(lists.id, draggedId))
          .run();
      }
      for (const id of orderedIds) {
        await db
          .update(lists)
          .set({ position: positions.get(id) ?? 0 })
          .where(eq(lists.id, id))
          .run();
      }
    });
  },

  async setPinned(id: number, pinned: boolean): Promise<void> {
    await write(async db => {
      await db.update(lists).set({ pinned: pinned ? 1 : 0 }).where(eq(lists.id, id)).run();
    });
  },

  async moveToCollection(listId: number, collectionId: number): Promise<void> {
    await write(async db => {
      const position = await nextPosition(db, lists, lists.position, eq(lists.collection_id, collectionId));
      await db.update(lists).set({ collection_id: collectionId, position }).where(eq(lists.id, listId)).run();
    });
  },

  async removeFromCollection(listId: number): Promise<void> {
    await write(async db => {
      const position = await nextPosition(db, lists, lists.position, sql`${lists.collection_id} IS NULL`);
      await db.update(lists).set({ collection_id: null, position }).where(eq(lists.id, listId)).run();
    });
  },

  async update(id: number, data: Partial<Omit<NewList, 'collection_id'>>): Promise<void> {
    await write(async db => {
      const set: Partial<typeof lists.$inferInsert> = {};
      if (data.name !== undefined) set.name = data.name;
      if (data.color !== undefined) set.color = data.color;
      if (data.icon !== undefined) set.icon = data.icon;
      if (data.kind !== undefined) set.kind = data.kind;
      if (data.currency !== undefined) set.currency = data.currency;
      if (data.amount_format !== undefined) set.amount_format = data.amount_format;
      if (Object.keys(set).length === 0) return;
      await db.update(lists).set(set).where(eq(lists.id, id)).run();
    });
  },

  async delete(id: number): Promise<void> {
    await writeDeletingPhotos(async db => {
      const photos = await picturesOfLists(db, [id]);
      await db.delete(lists).where(eq(lists.id, id)).run();
      return photos;
    });
  },

  async deleteMany(ids: number[]): Promise<void> {
    if (ids.length === 0) return;
    await writeDeletingPhotos(async db => {
      const photos = await picturesOfLists(db, ids);
      await db.delete(lists).where(inArray(lists.id, ids)).run();
      return photos;
    });
  },

  async withCounts(): Promise<ListWithCounts[]> {
    return read(async db =>
      await db
        .select({
          id: lists.id,
          name: lists.name,
          color: lists.color,
          icon: lists.icon,
          created_at: lists.created_at,
          position: lists.position,
          pinned: lists.pinned,
          kind: lists.kind,
          collection_id: lists.collection_id,
          currency: lists.currency,
          amount_format: lists.amount_format,
          ...countsSelection,
        })
        .from(lists)
        .leftJoin(items, eq(items.list_id, lists.id))
        .groupBy(lists.id)
        .orderBy(desc(lists.pinned), lists.position, lists.id)
        .all());
  },

  async existsByName(name: string, excludeId?: number): Promise<boolean> {
    return read(async db => {
      const conditions: SQL[] = [sql`LOWER(${lists.name}) = LOWER(${name})`];
      if (excludeId !== undefined) conditions.push(ne(lists.id, excludeId));
      return (await countRows(db, lists, conditions)) > 0;
    });
  },
};
