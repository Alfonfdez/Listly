import { sql, type AnyColumn, type SQL } from 'drizzle-orm';
import { write } from '../access';
import type { DrizzleDb } from '../drizzle/engine';
import { collections, items, lists } from '../drizzle/schema';
import { toFlag } from '../../utils/flags';

export type RepoTable = typeof lists | typeof collections | typeof items;

function nextPositionSql(positionColumn: AnyColumn): SQL<number> {
  return sql<number>`COALESCE(MAX(${positionColumn}), -1) + 1`;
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
