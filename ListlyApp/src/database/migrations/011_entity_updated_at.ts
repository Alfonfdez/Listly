import type { DatabaseHandle } from '../types';
import { addColumnIfMissing } from './columns';

/**
 * Last-modified timestamp for list and collection metadata (feature 038).
 *
 * Nullable on purpose: `NULL` means the record has not been edited since it was
 * created, so the UI only shows "Updated" once a real metadata change happened.
 */
export async function addEntityUpdatedAt(db: DatabaseHandle): Promise<void> {
  await addColumnIfMissing(db, 'lists', 'updated_at', 'TEXT');
  await addColumnIfMissing(db, 'collections', 'updated_at', 'TEXT');
}
