import { describe, expect, it } from 'vitest';
import { isSelectAllClear, resolveListsDeleteIntent } from '../../src/utils/listsSelection';

const EMPTY: ReadonlySet<number> = new Set<number>();

function ids(...values: number[]): ReadonlySet<number> {
  return new Set(values);
}

describe('listsSelection', () => {
  it('resolves list delete intent when no collections are selected', () => {
    expect(resolveListsDeleteIntent({
      selectedCollectionCount: 0,
      selectedCollectionsHaveLists: true,
    })).toBe('list');
  });

  it('resolves collection delete intent when a selected collection has lists', () => {
    expect(resolveListsDeleteIntent({
      selectedCollectionCount: 1,
      selectedCollectionsHaveLists: true,
    })).toBe('collection');
  });

  it('resolves combined delete intent when selected collections have no lists', () => {
    expect(resolveListsDeleteIntent({
      selectedCollectionCount: 2,
      selectedCollectionsHaveLists: false,
    })).toBe('combined');
  });

  it('reports select-all clear for full list+collection selection and collection-only selection', () => {
    expect(isSelectAllClear({
      selectedIds: ids(1, 2),
      selectedCollectionIds: ids(10),
      listIds: [1, 2],
      collectionIds: [10],
    })).toBe(true);
    expect(isSelectAllClear({
      selectedIds: EMPTY,
      selectedCollectionIds: ids(10),
      listIds: [],
      collectionIds: [10],
    })).toBe(true);
  });

  it('does not report clear when selection is empty, partial or missing a collection id', () => {
    expect(isSelectAllClear({
      selectedIds: EMPTY,
      selectedCollectionIds: EMPTY,
      listIds: [],
      collectionIds: [],
    })).toBe(false);
    expect(isSelectAllClear({
      selectedIds: ids(1),
      selectedCollectionIds: EMPTY,
      listIds: [1, 2],
      collectionIds: [],
    })).toBe(false);
    expect(isSelectAllClear({
      selectedIds: ids(1),
      selectedCollectionIds: EMPTY,
      listIds: [1],
      collectionIds: [10],
    })).toBe(false);
  });
});
