import { describe, expect, it } from 'vitest';
import { resolveListsSelectable } from '../../src/utils/listsSelectable';
import { LIST_VIEW_MODES } from '../../src/constants/types';
import type { CollectionWithCounts, ListWithCounts } from '../../src/database/types';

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

function collection(id: number): CollectionWithCounts {
  return {
    id,
    name: `Collection ${id}`,
    color: '#A78BFA',
    icon: 'folder-outline',
    created_at: 'x',
    position: id,
    pinned: 0,
    total: 0,
    completed: 0,
  };
}

const LISTS = [list(1), list(2)];
const COLLECTIONS = [collection(10)];
const EMPTY: ReadonlySet<number> = new Set<number>();

function resolve(overrides: Partial<Parameters<typeof resolveListsSelectable>[0]> = {}) {
  return resolveListsSelectable({
    mode: LIST_VIEW_MODES.home,
    filteredLists: LISTS,
    displayCollections: COLLECTIONS,
    selectedIds: EMPTY,
    selectedCollectionIds: EMPTY,
    ...overrides,
  });
}

describe('resolveListsSelectable', () => {
  it('includes list and collection IDs in home mode', () => {
    expect(resolve()).toMatchObject({
      selectableListIds: [1, 2],
      selectableCollectionIds: [10],
      selectableCount: 3,
    });
  });

  it('excludes list IDs in collections mode but keeps collection IDs', () => {
    expect(resolve({ mode: LIST_VIEW_MODES.collections })).toMatchObject({
      selectableListIds: [],
      selectableCollectionIds: [10],
      selectableCount: 1,
    });
  });

  it('keeps list IDs and excludes collection IDs in lists and collection detail modes', () => {
    expect(resolve({ mode: LIST_VIEW_MODES.lists })).toMatchObject({
      selectableListIds: [1, 2],
      selectableCollectionIds: [],
      selectableCount: 2,
    });
    expect(resolve({ mode: LIST_VIEW_MODES.collection })).toMatchObject({
      selectableListIds: [1, 2],
      selectableCollectionIds: [],
    });
  });

  it('never marks an empty selectable set as all selected', () => {
    expect(resolve({
      mode: LIST_VIEW_MODES.collections,
      displayCollections: [],
    }).allSelected).toBe(false);
  });

  it('requires every selectable list and collection ID to be selected', () => {
    expect(resolve({
      selectedIds: new Set([1, 2]),
      selectedCollectionIds: new Set([10]),
    }).allSelected).toBe(true);
    expect(resolve({
      selectedIds: new Set([1]),
      selectedCollectionIds: new Set([10]),
    }).allSelected).toBe(false);
    expect(resolve({
      selectedIds: new Set([1, 2]),
      selectedCollectionIds: new Set(),
    }).allSelected).toBe(false);
  });
});
