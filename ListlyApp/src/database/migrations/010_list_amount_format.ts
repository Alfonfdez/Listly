import type { DatabaseHandle } from '../types';
import { addColumnIfMissing } from './columns';

/**
 * Per-list numeric display overrides (feature 037, PR 2).
 *
 * Both columns are nullable: `NULL` means "inherit the global setting". The
 * explicit `currency = 'none'` value disables the symbol for one list.
 */
export async function addListAmountFormat(db: DatabaseHandle): Promise<void> {
  await addColumnIfMissing(db, 'lists', 'currency', 'TEXT');
  await addColumnIfMissing(db, 'lists', 'amount_format', 'TEXT');
}
