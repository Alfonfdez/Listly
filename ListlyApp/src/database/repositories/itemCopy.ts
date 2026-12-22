import { eq, inArray } from 'drizzle-orm';
import type { DrizzleDb } from '../drizzle/engine';
import { items, vaults } from '../drizzle/schema';
import { duplicateItemPictures } from './photoReferences';
import { dbTimestamp } from '../../utils/formatters';
import { DOMAIN_ERRORS } from '../../constants/domainErrors';
import { nextPosition } from './positions';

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
    throw new Error(DOMAIN_ERRORS.lockedCopy);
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
