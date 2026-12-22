import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useListsSelectionActions } from '../../src/hooks/useListsSelectionActions';
import type { CollectionWithCounts, ListWithCounts } from '../../src/database/types';
import { COLLECTION_DELETE_MODES } from '../../src/constants/types';

const repoMocks = vi.hoisted(() => ({
  deleteCollections: vi.fn(),
  deleteLists: vi.fn(),
}));

vi.mock('../../src/database', () => ({
  collectionRepo: { deleteMany: repoMocks.deleteCollections },
  listRepo: { deleteMany: repoMocks.deleteLists },
}));

const HOME_COLLECTION: CollectionWithCounts = {
  id: 10,
  name: 'Home',
  color: '#A855F7',
  icon: 'folder-outline',
  created_at: 'x',
  position: 0,
  pinned: 0,
  total: 2,
  completed: 1,
};

const EMPTY_COLLECTION: CollectionWithCounts = {
  id: 20,
  name: 'Empty',
  color: '#34D399',
  icon: 'folder-outline',
  created_at: 'x',
  position: 1,
  pinned: 0,
  total: 0,
  completed: 0,
};

const MEMBER_LIST: ListWithCounts = {
  id: 3,
  name: 'In Collection',
  color: '#FBBF24',
  icon: 'list-outline',
  collection_id: 10,
  created_at: 'x',
  position: 0,
  pinned: 0,
  kind: 'standard',
  total: 2,
  completed: 1,
};

type Options = Parameters<typeof useListsSelectionActions>[0];

function makeOptions(overrides: Partial<Options> = {}): Options {
  return {
    collections: [HOME_COLLECTION, EMPTY_COLLECTION],
    listsByCollectionId: new Map([[HOME_COLLECTION.id, [MEMBER_LIST]]]),
    selectedIds: new Set<number>(),
    toggleSelectMode: vi.fn(),
    setSelection: vi.fn(),
    exitSelectMode: vi.fn(),
    openDeleteConfirm: vi.fn(),
    refresh: vi.fn(async () => true),
    ...overrides,
  };
}

describe('useListsSelectionActions', () => {
  beforeEach(() => {
    repoMocks.deleteCollections.mockReset();
    repoMocks.deleteLists.mockReset();
    repoMocks.deleteCollections.mockResolvedValue(undefined);
    repoMocks.deleteLists.mockResolvedValue(undefined);
  });

  it('toggles collections and seeds or clears list and collection selection together', async () => {
    const setSelection = vi.fn();
    const options = makeOptions({
      selectedIds: new Set([1]),
      setSelection,
    });
    const { result } = await renderHook(() => useListsSelectionActions(options));

    expect(result.current.selectedCount).toBe(1);

    await act(async () => {
      result.current.toggleCollection(HOME_COLLECTION.id);
    });
    expect(result.current.selectedCollectionIds.has(HOME_COLLECTION.id)).toBe(true);
    expect(result.current.selectedCollections).toEqual([HOME_COLLECTION]);
    expect(result.current.selectedCount).toBe(2);

    await act(async () => {
      result.current.toggleCollection(HOME_COLLECTION.id);
    });
    expect(result.current.selectedCollectionIds.size).toBe(0);

    await act(async () => {
      result.current.handleToggleSelectAll([1], [HOME_COLLECTION.id]);
    });
    expect(setSelection).toHaveBeenLastCalledWith([1]);
    expect(result.current.selectedCollectionIds.has(HOME_COLLECTION.id)).toBe(true);

    await act(async () => {
      result.current.handleToggleSelectAll([1], [HOME_COLLECTION.id]);
    });
    expect(setSelection).toHaveBeenLastCalledWith([]);
    expect(result.current.selectedCollectionIds.size).toBe(0);
  });

  it('resets collection selection and delete modals when toggling or exiting select mode', async () => {
    const toggleSelectMode = vi.fn();
    const exitSelectMode = vi.fn();
    const options = makeOptions({ toggleSelectMode, exitSelectMode });
    const { result } = await renderHook(() => useListsSelectionActions(options));

    await act(async () => {
      result.current.toggleCollection(HOME_COLLECTION.id);
    });
    await act(async () => {
      result.current.handleDeletePress();
    });
    expect(result.current.collectionDeleteVisible).toBe(true);

    await act(async () => {
      result.current.handleToggleSelectMode();
    });
    expect(toggleSelectMode).toHaveBeenCalledTimes(1);
    expect(result.current.selectedCollectionIds.size).toBe(0);
    expect(result.current.collectionDeleteVisible).toBe(false);
    expect(result.current.combinedDeleteVisible).toBe(false);

    await act(async () => {
      result.current.toggleCollection(EMPTY_COLLECTION.id);
    });
    await act(async () => {
      result.current.handleDeletePress();
    });
    expect(result.current.combinedDeleteVisible).toBe(true);

    await act(async () => {
      result.current.handleExitSelectMode();
    });
    expect(exitSelectMode).toHaveBeenCalledTimes(1);
    expect(result.current.selectedCollectionIds.size).toBe(0);
    expect(result.current.combinedDeleteVisible).toBe(false);
  });

  it('opens the right delete path for collections with lists, empty collections or lists only', async () => {
    const openDeleteConfirm = vi.fn();
    const options = makeOptions({ openDeleteConfirm });
    const { result } = await renderHook(() => useListsSelectionActions(options));

    await act(async () => {
      result.current.handleDeletePress();
    });
    expect(openDeleteConfirm).toHaveBeenCalledTimes(1);
    expect(result.current.collectionDeleteVisible).toBe(false);
    expect(result.current.combinedDeleteVisible).toBe(false);

    await act(async () => {
      result.current.toggleCollection(HOME_COLLECTION.id);
    });
    await act(async () => {
      result.current.handleDeletePress();
    });
    expect(result.current.collectionDeleteVisible).toBe(true);
    expect(result.current.combinedDeleteVisible).toBe(false);

    await act(async () => {
      result.current.closeCollectionDelete();
      result.current.toggleCollection(HOME_COLLECTION.id);
      result.current.toggleCollection(EMPTY_COLLECTION.id);
    });
    await act(async () => {
      result.current.handleDeletePress();
    });
    expect(result.current.collectionDeleteVisible).toBe(false);
    expect(result.current.combinedDeleteVisible).toBe(true);

    await act(async () => {
      result.current.closeCombinedDelete();
    });
    expect(result.current.combinedDeleteVisible).toBe(false);
  });

  it('confirms collection deletion with selected lists, then refreshes and exits select mode', async () => {
    const refresh = vi.fn(async () => true);
    const exitSelectMode = vi.fn();
    const options = makeOptions({
      selectedIds: new Set([1]),
      refresh,
      exitSelectMode,
    });
    const { result } = await renderHook(() => useListsSelectionActions(options));

    await act(async () => {
      result.current.toggleCollection(HOME_COLLECTION.id);
    });
    await act(async () => {
      result.current.handleDeletePress();
    });
    await act(async () => {
      await result.current.confirmCollectionDelete(COLLECTION_DELETE_MODES.move);
    });

    expect(repoMocks.deleteCollections).toHaveBeenCalledWith([HOME_COLLECTION.id], 'move');
    expect(repoMocks.deleteLists).toHaveBeenCalledWith([1]);
    expect(repoMocks.deleteCollections.mock.invocationCallOrder[0])
      .toBeLessThan(repoMocks.deleteLists.mock.invocationCallOrder[0]);
    expect(repoMocks.deleteLists.mock.invocationCallOrder[0])
      .toBeLessThan(refresh.mock.invocationCallOrder[0]);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(exitSelectMode).toHaveBeenCalledTimes(1);
    expect(result.current.collectionDeleteVisible).toBe(false);
    expect(result.current.selectedCollectionIds.size).toBe(0);
  });

  it('confirms combined deletion with cascade mode without touching lists when none are selected', async () => {
    const refresh = vi.fn(async () => true);
    const exitSelectMode = vi.fn();
    const options = makeOptions({ refresh, exitSelectMode });
    const { result } = await renderHook(() => useListsSelectionActions(options));

    await act(async () => {
      result.current.toggleCollection(EMPTY_COLLECTION.id);
    });
    await act(async () => {
      result.current.handleDeletePress();
    });
    expect(result.current.combinedDeleteVisible).toBe(true);

    await act(async () => {
      await result.current.confirmCombinedDelete();
    });

    expect(repoMocks.deleteCollections).toHaveBeenCalledWith([EMPTY_COLLECTION.id], 'cascade');
    expect(repoMocks.deleteLists).not.toHaveBeenCalled();
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(exitSelectMode).toHaveBeenCalledTimes(1);
    expect(result.current.combinedDeleteVisible).toBe(false);
    expect(result.current.selectedCollectionIds.size).toBe(0);
  });

  it('reconciles selected collections to the visible collection ids', async () => {
    const { result } = await renderHook(() => useListsSelectionActions(makeOptions()));
    await act(async () => {
      result.current.toggleCollection(HOME_COLLECTION.id);
      result.current.toggleCollection(EMPTY_COLLECTION.id);
    });
    expect(result.current.selectedCollectionIds.size).toBe(2);

    await act(async () => {
      result.current.reconcileCollections([HOME_COLLECTION.id]);
    });
    expect([...result.current.selectedCollectionIds]).toEqual([HOME_COLLECTION.id]);
  });

  it('logs deletion failures and still clears collection selection and exits select mode', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    repoMocks.deleteCollections.mockRejectedValueOnce(new Error('db down'));
    const refresh = vi.fn(async () => true);
    const exitSelectMode = vi.fn();
    const options = makeOptions({
      selectedIds: new Set([1]),
      refresh,
      exitSelectMode,
    });
    const { result } = await renderHook(() => useListsSelectionActions(options));

    await act(async () => {
      result.current.toggleCollection(HOME_COLLECTION.id);
    });
    await act(async () => {
      await result.current.confirmCollectionDelete(COLLECTION_DELETE_MODES.cascade);
    });

    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('delete selected collections'));
    expect(repoMocks.deleteLists).not.toHaveBeenCalled();
    expect(refresh).not.toHaveBeenCalled();
    expect(exitSelectMode).toHaveBeenCalledTimes(1);
    expect(result.current.selectedCollectionIds.size).toBe(0);
    errorSpy.mockRestore();
  });
});
