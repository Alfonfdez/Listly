import { describe, expect, it } from 'vitest';
import { filterCollectionsByQuery } from '../../src/utils/collectionSearch';
import type { CollectionWithCounts } from '../../src/database/types';

function collection(id: number, name: string): CollectionWithCounts {
  return {
    id,
    name,
    color: '#A78BFA',
    icon: 'folder-outline',
    created_at: 'x',
    position: id,
    pinned: 0,
    total: 0,
    completed: 0,
  };
}

const COLLECTIONS = [
  collection(1, 'Develop'),
  collection(2, 'Viajes'),
  collection(3, 'Kitchen'),
];

describe('filterCollectionsByQuery', () => {
  it('returns the original array for an empty query', () => {
    expect(filterCollectionsByQuery(COLLECTIONS, '')).toBe(COLLECTIONS);
  });

  it('returns the original array for a whitespace-only query', () => {
    expect(filterCollectionsByQuery(COLLECTIONS, '   ')).toBe(COLLECTIONS);
  });

  it('matches collection names case-insensitively', () => {
    expect(filterCollectionsByQuery(COLLECTIONS, 'VI').map(c => c.id)).toEqual([2]);
    expect(filterCollectionsByQuery(COLLECTIONS, 'kit').map(c => c.id)).toEqual([3]);
  });

  it('trims the query before matching', () => {
    expect(filterCollectionsByQuery(COLLECTIONS, '  via  ').map(c => c.id)).toEqual([2]);
  });

  it('returns an empty array for a non-match without mutating input', () => {
    const original = [...COLLECTIONS];
    expect(filterCollectionsByQuery(COLLECTIONS, 'nope')).toEqual([]);
    expect(COLLECTIONS).toEqual(original);
  });
});
