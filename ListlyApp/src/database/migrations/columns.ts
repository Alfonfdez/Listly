import type { DatabaseHandle } from '../types';

/** Tables the migration chain has extended with `ALTER TABLE`. */
export type MigratedTable = 'lists' | 'collections';

/**
 * Adds a column when the table does not have it yet.
 *
 * Table, column and type come from the migration constants, never from user
 * input, so interpolating them is safe. The check keeps the step idempotent:
 * SQLite has no `ADD COLUMN IF NOT EXISTS`.
 */
export async function addColumnIfMissing(
  db: DatabaseHandle,
  table: MigratedTable,
  column: string,
  type: string,
): Promise<void> {
  const columns = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${table});`);
  if (columns.some(entry => entry.name === column)) return;
  await db.execAsync(`ALTER TABLE ${table} ADD COLUMN ${column} ${type};`);
}
