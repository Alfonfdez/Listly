import { desc, eq, inArray, ne, type SQL } from 'drizzle-orm';
import { read, write } from '../access';
import { collections, items, lists } from '../drizzle/schema';
import type { Collection, CollectionWithCounts } from '../types';
import { collectionSchema } from '../schemas';
import { parseRowOrNull, parseRows } from '../validate';
import { toFlag } from '../../utils/flags';
import { dbTimestamp } from '../../utils/formatters';
import { pickDefined } from '../../utils/pickDefined';
import { COLLECTION_DELETE_MODES, type CollectionDeleteMode } from '../../constants/types';
import { countRows, countsSelection, picturesOfLists, nextPosition, reorderPositions, reorderWithPin, requireCreatedRow, caseInsensitiveEquals, inCollection, writeDeletingPhotos } from './shared';
import type { DrizzleDb } from '../drizzle/engine';

type NewCollection = Omit<Collection, 'id' | 'created_at' | 'updated_at' | 'position' | 'pinned'>;

/**
 * Unlinks the member lists of the given collections and appends them to the
 * standalone container in a stable order. Positions are per container, so the
 * moved lists must be renumbered instead of keeping their collection positions.
 */
async function moveMembersToStandalone(db: DrizzleDb, collectionIds: number[]): Promise<void> {
  const members = await db
    .select({ id: lists.id })
    .from(lists)
    .innerJoin(collections, eq(collections.id, lists.collection_id))
    .where(inArray(lists.collection_id, collectionIds))
    .orderBy(collections.position, lists.position, lists.id)
    .all();
  if (members.length === 0) return;

  let position = await nextPosition(db, lists, lists.position, inCollection(lists.collection_id, null));
  for (const member of members) {
    await db
      .update(lists)
      .set({ collection_id: null, position, updated_at: dbTimestamp() })
      .where(eq(lists.id, member.id))
      .run();
    position += 1;
  }
}

export const collectionRepo = {
  async list(): Promise<Collection[]> {
    return read(async db => {
      const rows = await db.select().from(collections).orderBy(desc(collections.pinned), collections.position, collections.id).all();
      return parseRows(collectionSchema, 'collections', rows);
    });
  },

  async get(id: number): Promise<Collection | null> {
    return read(async db => {
      const row = await db.select().from(collections).where(eq(collections.id, id)).get();
      return parseRowOrNull(collectionSchema, 'collections', row);
    });
  },

  async create(data: NewCollection): Promise<Collection> {
    return write(async db => {
      const position = await nextPosition(db, collections, collections.position);
      const rows = await db
        .insert(collections)
        .values({
          name: data.name,
          color: data.color,
          icon: data.icon,
          position,
        })
        .returning()
        .all();
      return requireCreatedRow(collectionSchema, 'collections', rows);
    });
  },

  async reorder(orderedIds: number[]): Promise<void> {
    await reorderPositions(orderedIds, (db, id, i) =>
      db.update(collections).set({ position: i }).where(eq(collections.id, id)).run());
  },

  // See listRepo.reorderFromDrag — the collections twin (spec 021 "A2").
  async reorderFromDrag(orderedIds: number[], draggedId: number, pin: boolean | null): Promise<void> {
    await reorderWithPin(
      orderedIds,
      draggedId,
      pin,
      (db, id, pinned) => db.update(collections).set({ pinned }).where(eq(collections.id, id)).run(),
      (db, id, index) => db.update(collections).set({ position: index }).where(eq(collections.id, id)).run(),
    );
  },

  async setPinned(id: number, pinned: boolean): Promise<void> {
    await write(async db => {
      await db.update(collections).set({ pinned: toFlag(pinned) }).where(eq(collections.id, id)).run();
    });
  },

  async update(id: number, data: Partial<Omit<NewCollection, 'id' | 'created_at'>>): Promise<void> {
    await write(async db => {
      const set = pickDefined({
        name: data.name,
        color: data.color,
        icon: data.icon,
      });
      if (Object.keys(set).length === 0) return;
      await db.update(collections).set({ ...set, updated_at: dbTimestamp() }).where(eq(collections.id, id)).run();
    });
  },

  async delete(id: number, mode: CollectionDeleteMode): Promise<void> {
    if (mode === COLLECTION_DELETE_MODES.move) {
      await write(async db => {
        await moveMembersToStandalone(db, [id]);
        await db.delete(collections).where(eq(collections.id, id)).run();
      });
      return;
    }

    await writeDeletingPhotos(async db => {
      const listIds = (
        await db.select({ id: lists.id }).from(lists).where(eq(lists.collection_id, id)).all()
      ).map(r => r.id);
      const photos = await picturesOfLists(db, listIds);
      if (listIds.length > 0) {
        await db.delete(lists).where(inArray(lists.id, listIds)).run();
      }
      await db.delete(collections).where(eq(collections.id, id)).run();
      return photos;
    });
  },

  async deleteMany(ids: number[], mode: CollectionDeleteMode = COLLECTION_DELETE_MODES.cascade): Promise<void> {
    if (ids.length === 0) return;
    if (mode === COLLECTION_DELETE_MODES.move) {
      await write(async tx => {
        await moveMembersToStandalone(tx, ids);
        await tx.delete(collections).where(inArray(collections.id, ids)).run();
      });
      return;
    }

    await writeDeletingPhotos(async db => {
      const listIds = (
        await db.select({ id: lists.id }).from(lists).where(inArray(lists.collection_id, ids)).all()
      ).map(r => r.id);
      const photos = await picturesOfLists(db, listIds);
      if (listIds.length > 0) {
        await db.delete(lists).where(inArray(lists.id, listIds)).run();
      }
      await db.delete(collections).where(inArray(collections.id, ids)).run();
      return photos;
    });
  },

  async withCounts(): Promise<CollectionWithCounts[]> {
    return read(async db =>
      await db
        .select({
          id: collections.id,
          name: collections.name,
          color: collections.color,
          icon: collections.icon,
          created_at: collections.created_at,
          updated_at: collections.updated_at,
          position: collections.position,
          pinned: collections.pinned,
          ...countsSelection,
        })
        .from(collections)
        .leftJoin(lists, eq(lists.collection_id, collections.id))
        .leftJoin(items, eq(items.list_id, lists.id))
        .groupBy(collections.id)
        .orderBy(desc(collections.pinned), collections.position, collections.id)
        .all());
  },

  async existsByName(name: string, excludeId?: number): Promise<boolean> {
    return read(async db => {
      const conditions: SQL[] = [caseInsensitiveEquals(collections.name, name)];
      if (excludeId !== undefined) conditions.push(ne(collections.id, excludeId));
      return (await countRows(db, collections, conditions)) > 0;
    });
  },
};
