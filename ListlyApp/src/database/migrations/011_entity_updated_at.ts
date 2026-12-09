import type { DatabaseHandle } from '../types';

/**
 * Last-modified timestamp for list and collection metadata (feature 038).
 *
 * Nullable on purpose: `NULL` means the record has not been edited since it was
 * created, so the UI only shows "Updated" once a real metadata change happened.
 */
export async function addEntityUpdatedAt(db: DatabaseHandle): Promise<void> {
  for (const table of ['lists', 'collections'] as const) {
    const columns = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${table});`);
    if (!columns.some(column => column.name === 'updated_at')) {
      await db.execAsync(`ALTER TABLE ${table} ADD COLUMN updated_at TEXT;`);
    }
  }
}
