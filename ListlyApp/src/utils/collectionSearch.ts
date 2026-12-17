import type { CollectionWithCounts } from '../database/types';

/** Filters collections by trimmed, case-insensitive name substring. */
export function filterCollectionsByQuery(
  collections: CollectionWithCounts[],
  query: string,
): CollectionWithCounts[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return collections;
  return collections.filter(col => col.name.toLowerCase().includes(needle));
}
