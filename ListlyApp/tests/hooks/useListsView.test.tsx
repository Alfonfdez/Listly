import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useListsView } from '../../src/hooks/useListsView';
import type { CollectionWithCounts, ListWithCounts } from '../../src/database/types';

const LIST: ListWithCounts = {
  id: 1,
  name: 'Groceries',
  color: '#22D3EE',
  icon: 'cart-outline',
  collection_id: null,
  created_at: 'x',
  position: 0,
  pinned: 0,
  kind: 'standard',
  total: 2,
  completed: 1,
};

const COLLECTION: CollectionWithCounts = {
  id: 10,
  name: 'Home',
  color: '#A855F7',
  icon: 'home-outline',
  created_at: 'x',
  position: 0,
  pinned: 0,
  total: 2,
  completed: 1,
};

const mocks = vi.hoisted(() => ({
  app: {
    lists: [] as ListWithCounts[],
    collections: [] as CollectionWithCounts[],
    listsByCollectionId: new Map<number, ListWithCounts[]>(),
    baseLists: [] as ListWithCounts[],
    itemNamesByListId: new Map<number, string[]>(),
    lockedListIds: new Set<number>(),
    loading: false,
    refresh: vi.fn(async () => true),
  },
  useListsViewData: vi.fn(),
  useListsDrag: vi.fn(),
  useListsSelection: vi.fn(),
  useListsSelectable: vi.fn(),
  focusCallbacks: [] as (() => void | (() => void))[],
}));

vi.mock('../../src/context/AppContext', () => ({
  useApp: () => mocks.app,
}));

vi.mock('../../src/hooks/useListsViewData', () => ({
  useListsViewData: (...args: unknown[]) => mocks.useListsViewData(...args),
}));

vi.mock('../../src/hooks/useListsDrag', () => ({
  useListsDrag: (...args: unknown[]) => mocks.useListsDrag(...args),
}));

vi.mock('../../src/hooks/useListsSelection', () => ({
  useListsSelection: (...args: unknown[]) => mocks.useListsSelection(...args),
}));

vi.mock('../../src/hooks/useListsSelectable', () => ({
  useListsSelectable: (...args: unknown[]) => mocks.useListsSelectable(...args),
}));

vi.mock('@react-navigation/native', () => ({
  useFocusEffect: (callback: () => void | (() => void)) => {
    mocks.focusCallbacks.push(callback);
  },
}));

function baseOptions(overrides: Partial<Parameters<typeof useListsView>[0]> = {}) {
  return {
    mode: 'home' as const,
    collectionId: undefined,
    query: '',
    searchActive: false,
    selectMode: false,
    selectedIds: new Set<number>(),
    selectedCollectionIds: new Set<number>(),
    onReconcileSelection: vi.fn(),
    onReconcileCollections: vi.fn(),
    ...overrides,
  };
}

let dataResult: Record<string, unknown>;
let dragResult: Record<string, unknown>;
let selectionResult: Record<string, unknown>;
let selectableResult: Record<string, unknown>;

describe('useListsView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.focusCallbacks = [];
    mocks.app.lists = [LIST];
    mocks.app.collections = [COLLECTION];
    mocks.app.listsByCollectionId = new Map([[10, [LIST]]]);
    mocks.app.baseLists = [LIST];
    mocks.app.itemNamesByListId = new Map([[1, ['Milk']]]);
    mocks.app.lockedListIds = new Set([2]);
    mocks.app.loading = false;
    mocks.app.refresh = vi.fn(async () => true);

    dataResult = {
      filteredLists: [LIST],
      filteredCollections: [COLLECTION],
    };
    dragResult = {
      displayLists: [LIST],
      displayCollections: [COLLECTION],
      handleCollectionsDragEnd: vi.fn(),
      moveCollectionBy: vi.fn(),
      resetDragState: vi.fn(),
    };
    selectionResult = { allSelectedPinned: true, handlePinPress: vi.fn() };
    selectableResult = {
      selectableListIds: [1],
      selectableCollectionIds: [10],
      selectableCount: 2,
      allSelected: false,
    };
    mocks.useListsViewData.mockReturnValue(dataResult);
    mocks.useListsDrag.mockReturnValue(dragResult);
    mocks.useListsSelection.mockReturnValue(selectionResult);
    mocks.useListsSelectable.mockReturnValue(selectableResult);
  });

  it('wires app data, selection sets and refresh through all list-view hooks', async () => {
    const options = baseOptions();
    const { result } = await renderHook(() => useListsView(options));

    expect(mocks.useListsViewData).toHaveBeenCalledWith({
      mode: 'home',
      collectionId: undefined,
      query: '',
      lists: mocks.app.lists,
      collections: mocks.app.collections,
      listsByCollectionId: mocks.app.listsByCollectionId,
      baseLists: mocks.app.baseLists,
      itemNamesByListId: mocks.app.itemNamesByListId,
    });
    expect(mocks.useListsDrag).toHaveBeenCalledWith({
      refresh: mocks.app.refresh,
      filteredLists: dataResult.filteredLists,
      filteredCollections: dataResult.filteredCollections,
    });
    expect(mocks.useListsSelection).toHaveBeenCalledWith({
      lists: mocks.app.lists,
      collections: mocks.app.collections,
      selectedIds: options.selectedIds,
      selectedCollectionIds: options.selectedCollectionIds,
      refresh: mocks.app.refresh,
    });
    expect(mocks.useListsSelectable).toHaveBeenCalledWith({
      mode: 'home',
      filteredLists: dataResult.filteredLists,
      displayCollections: dragResult.displayCollections,
      selectedIds: options.selectedIds,
      selectedCollectionIds: options.selectedCollectionIds,
    });

    expect(result.current).toMatchObject({
      loading: false,
      collections: mocks.app.collections,
      lockedListIds: mocks.app.lockedListIds,
      drag: dragResult,
      allSelectedPinned: true,
      handlePinPress: selectionResult.handlePinPress,
      searching: false,
      selectableListIds: [1],
      selectableCollectionIds: [10],
      selectableCount: 2,
      allSelected: false,
    });
  });

  it('reconciles selection to visible selectable ids only while select mode is active', async () => {
    const onReconcileSelection = vi.fn();
    const onReconcileCollections = vi.fn();
    const { rerender } = await renderHook(
      (props: { selectMode: boolean }) => useListsView(baseOptions({
        selectMode: props.selectMode,
        onReconcileSelection,
        onReconcileCollections,
      })),
      { initialProps: { selectMode: false } },
    );
    expect(onReconcileSelection).not.toHaveBeenCalled();
    expect(onReconcileCollections).not.toHaveBeenCalled();

    await rerender({ selectMode: true });
    expect(onReconcileSelection).toHaveBeenLastCalledWith([1]);
    expect(onReconcileCollections).toHaveBeenLastCalledWith([10]);
  });

  it('derives searching only for a non-empty query while search is active', async () => {
    const { result, rerender } = await renderHook(
      (props: { query: string; searchActive: boolean }) =>
        useListsView(baseOptions({ query: props.query, searchActive: props.searchActive })),
      { initialProps: { query: 'milk', searchActive: false } },
    );
    expect(result.current.searching).toBe(false);

    await rerender({ query: '   ', searchActive: true });
    expect(result.current.searching).toBe(false);

    await rerender({ query: ' milk ', searchActive: true });
    expect(result.current.searching).toBe(true);
  });

  it('passes the filtered scopes for collection detail mode', async () => {
    const { rerender } = await renderHook(
      (props: { mode: 'home' | 'collection'; collectionId?: number }) =>
        useListsView(baseOptions({ mode: props.mode, collectionId: props.collectionId })),
      { initialProps: { mode: 'home' as const, collectionId: undefined } },
    );
    expect(mocks.useListsDrag).toHaveBeenLastCalledWith({
      refresh: mocks.app.refresh,
      filteredLists: dataResult.filteredLists,
      filteredCollections: dataResult.filteredCollections,
    });

    await rerender({ mode: 'collection', collectionId: 10 });
    expect(mocks.useListsDrag).toHaveBeenLastCalledWith({
      refresh: mocks.app.refresh,
      filteredLists: dataResult.filteredLists,
      filteredCollections: dataResult.filteredCollections,
    });
    expect(mocks.useListsViewData).toHaveBeenLastCalledWith(expect.objectContaining({
      mode: 'collection',
      collectionId: 10,
    }));
    expect(mocks.useListsSelectable).toHaveBeenLastCalledWith(expect.objectContaining({
      mode: 'collection',
    }));
  });

  it('refreshes on focus and resets drag state when the screen loses focus', async () => {
    await renderHook(() => useListsView(baseOptions()));

    expect(mocks.focusCallbacks).toHaveLength(2);
    await act(async () => {
      mocks.focusCallbacks[0]!();
    });
    expect(mocks.app.refresh).toHaveBeenCalledTimes(1);

    let cleanup: void | (() => void) = undefined;
    await act(async () => {
      cleanup = mocks.focusCallbacks[1]!();
    });
    expect(typeof cleanup).toBe('function');
    await act(async () => {
      cleanup?.();
    });
    expect(dragResult.resetDragState).toHaveBeenCalledTimes(1);
  });

  it('updates hook options and returned values on rerender', async () => {
    const firstSelected = new Set<number>();
    const { result, rerender } = await renderHook(
      (props: Parameters<typeof useListsView>[0]) => useListsView(props),
      { initialProps: baseOptions({ selectedIds: firstSelected }) },
    );
    expect(result.current.loading).toBe(false);

    const nextSelected = new Set([1]);
    const nextCollections = new Set([10]);
    mocks.app.loading = true;
    const nextData = {
      filteredLists: [LIST],
      filteredCollections: [COLLECTION],
    };
    mocks.useListsViewData.mockReturnValue(nextData);
    const nextDrag = {
      displayLists: [LIST],
      displayCollections: [COLLECTION],
      handleCollectionsDragEnd: vi.fn(),
      moveCollectionBy: vi.fn(),
      resetDragState: vi.fn(),
    };
    mocks.useListsDrag.mockReturnValue(nextDrag);
    const nextSelection = { allSelectedPinned: false, handlePinPress: vi.fn() };
    mocks.useListsSelection.mockReturnValue(nextSelection);
    const nextSelectable = {
      selectableListIds: [1],
      selectableCollectionIds: [10],
      selectableCount: 1,
      allSelected: true,
    };
    mocks.useListsSelectable.mockReturnValue(nextSelectable);

    await rerender(baseOptions({
      mode: 'collection',
      collectionId: 10,
      query: 'q',
      searchActive: true,
      selectMode: true,
      selectedIds: nextSelected,
      selectedCollectionIds: nextCollections,
    }));

    expect(mocks.useListsViewData).toHaveBeenLastCalledWith(expect.objectContaining({
      mode: 'collection',
      collectionId: 10,
      query: 'q',
    }));
    expect(mocks.useListsDrag).toHaveBeenLastCalledWith(expect.objectContaining({
      filteredLists: nextData.filteredLists,
      filteredCollections: nextData.filteredCollections,
    }));
    expect(mocks.useListsSelection).toHaveBeenLastCalledWith(expect.objectContaining({
      selectedIds: nextSelected,
      selectedCollectionIds: nextCollections,
    }));
    expect(mocks.useListsSelectable).toHaveBeenLastCalledWith(expect.objectContaining({
      mode: 'collection',
      selectedIds: nextSelected,
      selectedCollectionIds: nextCollections,
    }));
    expect(result.current.loading).toBe(true);
    expect(result.current.searching).toBe(true);
    expect(result.current.drag).toBe(nextDrag);
    expect(result.current.allSelectedPinned).toBe(false);
    expect(result.current.selectableCount).toBe(1);
    expect(result.current.allSelected).toBe(true);
  });
});
