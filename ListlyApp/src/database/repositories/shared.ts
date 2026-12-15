import { and, eq, inArray, sql, type AnyColumn, type SQL } from 'drizzle-orm';
import type { z } from 'zod';
import { write } from '../access';
import type { DrizzleDb } from '../drizzle/engine';
import { collections, items, lists, vaults } from '../drizzle/schema';
import { parseRowOrNull } from '../validate';
import { duplicateItemPictures } from './photoReferences';
import { dbTimestamp } from '../../utils/formatters';
import { toFlag } from '../../utils/flags';

export const countsSelection = {
  total: sql<number>`COUNT(${items.id})`,
  completed: sql<number>`COALESCE(SUM(CASE WHEN ${items.checked} = 1 THEN 1 ELSE 0 END), 0)`,
};

function nextPositionSql(positionColumn: AnyColumn): SQL<number> {
  return sql<number>`COALESCE(MAX(${positionColumn}), -1) + 1`;
}

type RepoTable = typeof lists | typeof collections | typeof items;

/**
 * Validates the row an `INSERT … RETURNING` wrote. A missing or invalid row here
 * is a write bug, so it throws instead of skipping like the read path does.
 */
export function requireCreatedRow<T>(schema: z.ZodType<T>, table: string, rows: unknown[]): T {
  const row = parseRowOrNull(schema, table, rows[0]);
  if (!row) throw new Error(`Insert into ${table} did not return a valid row`);
  return row;
}

/** `LOWER(column) = LOWER(value)`: the shared uniqueness check of the repos. */
export function caseInsensitiveEquals(column: AnyColumn, value: string): SQL {
  return sql`LOWER(${column}) = LOWER(${value})`;
}

/** Rows in one collection, or the standalone ones when `collectionId` is null. */
export function inCollection(column: AnyColumn, collectionId: number | null): SQL {
  return collectionId === null ? sql`${column} IS NULL` : eq(column, collectionId);
}

export async function countRows(db: DrizzleDb, table: RepoTable, conditions: SQL[]): Promise<number> {
  const rows = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(table)
    .where(and(...conditions))
    .all();
  return rows[0]?.count ?? 0;
}

export async function nextPosition(
  db: DrizzleDb,
  table: RepoTable,
  positionColumn: AnyColumn,
  where?: SQL,
): Promise<number> {
  const row = await db.select({ m: nextPositionSql(positionColumn) }).from(table).where(where).get();
  return row?.m ?? 0;
}

export async function reorderPositions(
  orderedIds: number[],
  updateOne: (db: DrizzleDb, id: number, index: number) => Promise<unknown>,
): Promise<void> {
  await write(async db => {
    for (let i = 0; i < orderedIds.length; i++) {
      await updateOne(db, orderedIds[i], i);
    }
  });
}

/**
 * Positions 0..n **per container** for a dropped order. The Lists tab mixes
 * base lists and collection members in one grid; writing a global 0..n would
 * interleave each container's positions. Containers not in the map are treated
 * as standalone (null).
 */
export function positionsPerContainer(
  orderedIds: number[],
  containerOf: ReadonlyMap<number, number | null>,
): Map<number, number> {
  const counters = new Map<number | null, number>();
  const positions = new Map<number, number>();
  for (const id of orderedIds) {
    const container = containerOf.get(id) ?? null;
    const next = counters.get(container) ?? 0;
    positions.set(id, next);
    counters.set(container, next + 1);
  }
  return positions;
}

// Drag reorder with an optional pin change for the dragged item (spec 021
// "A2": a cross-boundary drop toggles the pin). Positions follow the dropped
// order and the pin is set to match where the item landed, so
// `desc(pinned), position` renders exactly that order. One transaction keeps
// position + pin consistent. Shared by listRepo/collectionRepo.
export async function reorderWithPin(
  orderedIds: number[],
  draggedId: number,
  pin: boolean | null,
  setPinned: (db: DrizzleDb, id: number, pinned: 0 | 1) => Promise<unknown>,
  setPosition: (db: DrizzleDb, id: number, index: number) => Promise<unknown>,
): Promise<void> {
  await write(async db => {
    if (pin !== null) await setPinned(db, draggedId, toFlag(pin));
    for (let i = 0; i < orderedIds.length; i++) {
      await setPosition(db, orderedIds[i], i);
    }
  });
}

export interface ItemInsertInput {
  /** Explicit id for restoring rows (positive ids only); omitted for new rows. */
  id?: number;
  listId: number;
  name: string;
  /** SQLite flag column (0 or 1); raw Drizzle row selections type it as number. */
  checked?: number;
  note?: string | null;
  pictures?: string | null;
  position: number;
  amountMinor?: number | null;
  quantity?: number;
  /** Omit to let SQLite apply its default timestamp. */
  createdAt?: string;
  /** Omit to let SQLite apply its default timestamp. */
  updatedAt?: string;
}

/** Single mapping for Drizzle item inserts; keeps new columns in one place. */
export function itemInsertValues(data: ItemInsertInput): typeof items.$inferInsert {
  return {
    ...(data.id !== undefined ? { id: data.id } : {}),
    list_id: data.listId,
    name: data.name,
    checked: data.checked ?? 0,
    note: data.note ?? null,
    position: data.position,
    ...(data.createdAt !== undefined ? { created_at: data.createdAt } : {}),
    ...(data.updatedAt !== undefined ? { updated_at: data.updatedAt } : {}),
    pictures: data.pictures ?? null,
    amount_minor: data.amountMinor ?? null,
    quantity: data.quantity ?? 0,
  };
}

export async function copyItemsInto(
  db: DrizzleDb,
  sourceListId: number,
  targetListId: number,
): Promise<void> {
  // Defence in depth: the UI hides locked lists from the pickers, and the
  // repository refuses them too, so plaintext can never enter a vault.
  const locked = await db
    .select({ listId: vaults.list_id })
    .from(vaults)
    .where(inArray(vaults.list_id, [sourceListId, targetListId]))
    .all();
  if (locked.length > 0) {
    throw new Error('Cannot copy items from or into a locked list');
  }
  const sourceRows = await db
    .select()
    .from(items)
    .where(eq(items.list_id, sourceListId))
    .orderBy(items.position)
    .all();
  const targetRows = await db
    .select({ name: items.name })
    .from(items)
    .where(eq(items.list_id, targetListId))
    .all();
  const knownNames = new Set(targetRows.map(row => row.name.trim().toLowerCase()));
  let position = await nextPosition(db, items, items.position, eq(items.list_id, targetListId));
  const stamp = dbTimestamp();
  for (const row of sourceRows) {
    const name = row.name.trim().toLowerCase();
    if (knownNames.has(name)) continue;
    knownNames.add(name);
    const copiedPictures = await duplicateItemPictures(row.pictures);
    await db
      .insert(items)
      .values(itemInsertValues({
        listId: targetListId,
        name: row.name,
        checked: row.checked,
        note: row.note,
        pictures: copiedPictures,
        position,
        amountMinor: row.amount_minor,
        quantity: row.quantity,
        createdAt: stamp,
        updatedAt: stamp,
      }))
      .run();
    position += 1;
  }
}
