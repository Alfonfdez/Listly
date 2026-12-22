import { describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react-native';
import { useListsSelectable } from '../../src/hooks/useListsSelectable';
import { LIST_VIEW_MODES } from '../../src/constants/types';
import type { CollectionWithCounts, ListWithCounts } from '../../src/database/types';

type Options = Parameters<typeof useListsSelectable>[0];

function list(id: number): ListWithCounts {
  return { id } as unknown as ListWithCounts;
}

function collection(id: number): CollectionWithCounts {
  return { id } as unknown as CollectionWithCounts;
}

function renderSelectable(overrides: Partial<Options> = {}) {
  return renderHook(() => useListsSelectable({
    mode: LIST_VIEW_MODES.home,
    filteredLists: [list(1), list(2)],
    displayCollections: [collection(10), collection(20)],
    selectedIds: new Set(),
    selectedCollectionIds: new Set(),
    ...overrides,
  }));
}

describe('useListsSelectable', () => {
  it('combines list and collection ids in Home mode', async () => {
    const { result } = await renderSelectable();

    expect(result.current.selectableListIds).toEqual([1, 2]);
    expect(result.current.selectableCollectionIds).toEqual([10, 20]);
    expect(result.current.selectableCount).toBe(4);
    expect(result.current.allSelected).toBe(false);
  });

  it('requires every list and collection to be selected in Home mode', async () => {
    const complete = await renderSelectable({
      selectedIds: new Set([1, 2, 99]),
      selectedCollectionIds: new Set([10, 20]),
    });
    expect(complete.result.current.allSelected).toBe(true);

    const partial = await renderSelectable({
      selectedIds: new Set([1, 2]),
      selectedCollectionIds: new Set([10]),
    });
    expect(partial.result.current.allSelected).toBe(false);
  });

  it('exposes only list ids in Lists mode and ignores collection selections', async () => {
    const { result } = await renderSelectable({
      mode: LIST_VIEW_MODES.lists,
      selectedIds: new Set([1, 2]),
      selectedCollectionIds: new Set([10]),
    });

    expect(result.current.selectableListIds).toEqual([1, 2]);
    expect(result.current.selectableCollectionIds).toEqual([]);
    expect(result.current.selectableCount).toBe(2);
    expect(result.current.allSelected).toBe(true);
  });

  it('exposes only collection ids in Collections mode and ignores list selections', async () => {
    const { result } = await renderSelectable({
      mode: LIST_VIEW_MODES.collections,
      selectedIds: new Set([1]),
      selectedCollectionIds: new Set([10, 20]),
    });

    expect(result.current.selectableListIds).toEqual([]);
    expect(result.current.selectableCollectionIds).toEqual([10, 20]);
    expect(result.current.selectableCount).toBe(2);
    expect(result.current.allSelected).toBe(true);
  });

  it('exposes only list ids in collection detail and rejects empty selectable sets', async () => {
    const detail = await renderSelectable({
      mode: LIST_VIEW_MODES.collection,
      selectedIds: new Set([1, 2]),
      selectedCollectionIds: new Set([10]),
    });
    expect(detail.result.current.selectableListIds).toEqual([1, 2]);
    expect(detail.result.current.selectableCollectionIds).toEqual([]);
    expect(detail.result.current.allSelected).toBe(true);

    const empty = await renderSelectable({
      mode: LIST_VIEW_MODES.lists,
      filteredLists: [],
      selectedIds: new Set([1]),
      selectedCollectionIds: new Set([10]),
    });
    expect(empty.result.current.selectableCount).toBe(0);
    expect(empty.result.current.allSelected).toBe(false);
  });
});
