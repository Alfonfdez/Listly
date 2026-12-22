import { describe, expect, it } from 'vitest';
import { resolveListsViewScope } from '../../src/utils/listsViewScope';
import { LIST_VIEW_MODES } from '../../src/constants/types';
import type { ListWithCounts } from '../../src/database/types';

function list(id: number): ListWithCounts {
  return {
    id,
    name: `List ${id}`,
    color: '#22D3EE',
    icon: 'list-outline',
    collection_id: null,
    created_at: 'x',
    position: id,
    pinned: 0,
    kind: 'standard',
    total: 0,
    completed: 0,
  };
}

const LISTS = [list(1), list(2)];
const BASE_LISTS = [list(3)];
const BY_COLLECTION = new Map<number, ListWithCounts[]>([[10, [list(4), list(5)]]]);

function scope(overrides: Partial<Parameters<typeof resolveListsViewScope>[0]> = {}) {
  return resolveListsViewScope({
    mode: LIST_VIEW_MODES.home,
    collectionId: undefined,
    listsByCollectionId: BY_COLLECTION,
    baseLists: BASE_LISTS,
    lists: LISTS,
    ...overrides,
  });
}

describe('resolveListsViewScope', () => {
  it('returns the collection lists when collection mode has a collectionId', () => {
    expect(scope({
      mode: LIST_VIEW_MODES.collection,
      collectionId: 10,
    }).map(l => l.id)).toEqual([4, 5]);
  });

  it('returns an empty array for a missing collection in collection mode', () => {
    expect(scope({
      mode: LIST_VIEW_MODES.collection,
      collectionId: 99,
    })).toEqual([]);
  });

  it('falls through to the full lists array when collection mode has no collectionId', () => {
    expect(scope({
      mode: LIST_VIEW_MODES.collection,
      collectionId: undefined,
    }).map(l => l.id)).toEqual([1, 2]);
  });

  it('returns baseLists in home mode', () => {
    expect(scope({ mode: LIST_VIEW_MODES.home }).map(l => l.id)).toEqual([3]);
  });

  it('returns empty in collections mode and full lists in lists mode', () => {
    expect(scope({ mode: LIST_VIEW_MODES.collections })).toEqual([]);
    expect(scope({ mode: LIST_VIEW_MODES.lists }).map(l => l.id)).toEqual([1, 2]);
  });
});
