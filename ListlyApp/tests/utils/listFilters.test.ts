import { describe, expect, it } from 'vitest';
import { otherUnlockedLists } from '../../src/utils/listFilters';
import type { ListWithCounts } from '../../src/database/types';

function list(id: number, name: string): ListWithCounts {
  return {
    id,
    name,
    color: '#22D3EE',
    icon: 'cart-outline',
    collection_id: null,
    created_at: 'x',
    position: id,
    pinned: 0,
    kind: 'standard',
    total: 0,
    completed: 0,
  };
}

const LISTS = [list(1, 'One'), list(2, 'Two'), list(3, 'Locked')];

describe('otherUnlockedLists', () => {
  it('drops the current list and every locked list', () => {
    expect(otherUnlockedLists(LISTS, 1, new Set([3])).map(l => l.name)).toEqual(['Two']);
  });

  it('returns an empty array when only the current and locked lists exist', () => {
    expect(otherUnlockedLists(LISTS, 1, new Set([1, 2, 3]))).toEqual([]);
  });

  it('keeps every other list when nothing is locked', () => {
    expect(otherUnlockedLists(LISTS, 2, new Set()).map(l => l.id)).toEqual([1, 3]);
  });
});
