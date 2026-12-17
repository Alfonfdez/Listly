import { useCallback, useMemo, useState } from 'react';
import { collectionRepo, listRepo } from '../database';
import type { CollectionWithCounts, ListWithCounts } from '../database/types';
import { ERROR_SCOPE, logError, type ErrorScope } from '../utils/errors';
import { isSelectAllClear, resolveListsDeleteIntent } from '../utils/listsSelection';
import { toggleInSet } from '../utils/set';
import { COLLECTION_DELETE_MODES, type CollectionDeleteMode } from '../constants/types';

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
  const [collectionDeleteVisible, setCollectionDeleteVisible] = useState(false);
  const [combinedDeleteVisible, setCombinedDeleteVisible] = useState(false);

  const resetSelectionExtras = useCallback(() => {
    setSelectedCollectionIds(new Set());
    setCollectionDeleteVisible(false);
    setCombinedDeleteVisible(false);
  }, []);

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
    if (intent === 'list') openDeleteConfirm();
    else if (intent === 'collection') setCollectionDeleteVisible(true);
    else setCombinedDeleteVisible(true);
  }, [selectedCollectionIds.size, selectedCollectionsHaveLists, openDeleteConfirm]);

  const toggleCollection = useCallback((id: number) => {
    setSelectedCollectionIds(prev => toggleInSet(prev, id));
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

  const closeCollectionDelete = useCallback(() => setCollectionDeleteVisible(false), []);
  const closeCombinedDelete = useCallback(() => setCombinedDeleteVisible(false), []);

  const runCollectionDelete = useCallback(
    async (deleteMode: CollectionDeleteMode, closeModal: () => void, scope: ErrorScope) => {
      const ids = [...selectedCollectionIds];
      const listIds = [...selectedIds];
      closeModal();
      try {
        await collectionRepo.deleteMany(ids, deleteMode);
        if (listIds.length > 0) {
          await listRepo.deleteMany(listIds);
        }
        setSelectedCollectionIds(new Set());
        await refresh();
        exitSelectMode();
      } catch (error) {
        logError(scope, error);
        setSelectedCollectionIds(new Set());
        exitSelectMode();
      }
    },
    [selectedCollectionIds, selectedIds, refresh, exitSelectMode],
  );

  const confirmCollectionDelete = useCallback(
    (mode: CollectionDeleteMode) =>
      runCollectionDelete(mode, closeCollectionDelete, ERROR_SCOPE.deleteSelectedCollections),
    [runCollectionDelete, closeCollectionDelete],
  );

  const confirmCombinedDelete = useCallback(
    () => runCollectionDelete(COLLECTION_DELETE_MODES.cascade, closeCombinedDelete, ERROR_SCOPE.deleteSelection),
    [runCollectionDelete, closeCombinedDelete],
  );

  return {
    selectedCollectionIds,
    collectionDeleteVisible,
    combinedDeleteVisible,
    selectedCollections,
    selectedCount: selectedIds.size + selectedCollectionIds.size,
    toggleCollection,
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
