import { useCallback, useMemo, useState } from 'react';
import type { CollectionWithCounts, ListWithCounts } from '../database/types';
import { isSelectAllClear, LISTS_DELETE_INTENTS, resolveListsDeleteIntent } from '../utils/listsSelection';
import { reconcileSelectedIds } from '../utils/selectionReconcile';
import { toggleInSet } from '../utils/set';
import { useCollectionDeleteFlow } from './useCollectionDeleteFlow';

interface Options {
  collections: CollectionWithCounts[];
  listsByCollectionId: ReadonlyMap<number, ListWithCounts[]>;
  selectedIds: ReadonlySet<number>;
  toggleSelectMode: () => void;
  setSelection: (ids: readonly number[]) => void;
  exitSelectMode: () => void;
  openDeleteConfirm: () => void;
  refresh: () => Promise<boolean>;
}

/** Collection selection plus mixed collection/list deletion flows for the list screens. */
export function useListsSelectionActions({
  collections,
  listsByCollectionId,
  selectedIds,
  toggleSelectMode,
  setSelection,
  exitSelectMode,
  openDeleteConfirm,
  refresh,
}: Options) {
  const [selectedCollectionIds, setSelectedCollectionIds] = useState<ReadonlySet<number>>(new Set());
  const clearSelectedCollections = useCallback(() => setSelectedCollectionIds(new Set()), []);

  const {
    collectionDeleteVisible,
    combinedDeleteVisible,
    openCollectionDelete,
    openCombinedDelete,
    closeCollectionDelete,
    closeCombinedDelete,
    resetDeleteModals,
    confirmCollectionDelete,
    confirmCombinedDelete,
  } = useCollectionDeleteFlow({
    selectedCollectionIds,
    selectedIds,
    clearSelectedCollections,
    exitSelectMode,
    refresh,
  });

  const resetSelectionExtras = useCallback(() => {
    clearSelectedCollections();
    resetDeleteModals();
  }, [clearSelectedCollections, resetDeleteModals]);

  const handleToggleSelectMode = useCallback(() => {
    resetSelectionExtras();
    toggleSelectMode();
  }, [resetSelectionExtras, toggleSelectMode]);

  const handleExitSelectMode = useCallback(() => {
    resetSelectionExtras();
    exitSelectMode();
  }, [resetSelectionExtras, exitSelectMode]);

  const selectedCollections = useMemo(
    () => collections.filter(col => selectedCollectionIds.has(col.id)),
    [collections, selectedCollectionIds],
  );

  const selectedCollectionsHaveLists = useMemo(
    () => selectedCollections.some(col => (listsByCollectionId.get(col.id)?.length ?? 0) > 0),
    [selectedCollections, listsByCollectionId],
  );

  const handleDeletePress = useCallback(() => {
    const intent = resolveListsDeleteIntent({
      selectedCollectionCount: selectedCollectionIds.size,
      selectedCollectionsHaveLists,
    });
    if (intent === LISTS_DELETE_INTENTS.list) openDeleteConfirm();
    else if (intent === LISTS_DELETE_INTENTS.collection) openCollectionDelete();
    else openCombinedDelete();
  }, [selectedCollectionIds.size, selectedCollectionsHaveLists, openDeleteConfirm, openCollectionDelete, openCombinedDelete]);

  const toggleCollection = useCallback((id: number) => {
    setSelectedCollectionIds(prev => toggleInSet(prev, id));
  }, []);

  const reconcileCollections = useCallback((visibleIds: readonly number[]) => {
    setSelectedCollectionIds(previous => reconcileSelectedIds(previous, visibleIds));
  }, []);

  const handleToggleSelectAll = useCallback(
    (listIds: readonly number[], collectionIds: readonly number[]) => {
      const clear = isSelectAllClear({
        selectedIds,
        selectedCollectionIds,
        listIds,
        collectionIds,
      });
      setSelection(clear ? [] : listIds);
      setSelectedCollectionIds(clear ? new Set() : new Set(collectionIds));
    },
    [selectedIds, selectedCollectionIds, setSelection],
  );

  return {
    selectedCollectionIds,
    collectionDeleteVisible,
    combinedDeleteVisible,
    selectedCollections,
    selectedCount: selectedIds.size + selectedCollectionIds.size,
    toggleCollection,
    reconcileCollections,
    handleToggleSelectMode,
    handleExitSelectMode,
    handleDeletePress,
    handleToggleSelectAll,
    confirmCollectionDelete,
    confirmCombinedDelete,
    closeCollectionDelete,
    closeCombinedDelete,
  };
}
