import { useCallback, useRef, useState } from 'react';
import { collectionRepo, listRepo } from '../database';
import { ERROR_SCOPE, logError, type ErrorScope } from '../utils/errors';
import { COLLECTION_DELETE_MODES, type CollectionDeleteMode } from '../constants/types';

interface Options {
  selectedCollectionIds: ReadonlySet<number>;
  selectedIds: ReadonlySet<number>;
  clearSelectedCollections: () => void;
  exitSelectMode: () => void;
  refresh: () => Promise<boolean>;
}

/** Collection and combined collection/list delete modals and persistence flow. */
export function useCollectionDeleteFlow({
  selectedCollectionIds,
  selectedIds,
  clearSelectedCollections,
  exitSelectMode,
  refresh,
}: Options) {
  const [collectionDeleteVisible, setCollectionDeleteVisible] = useState(false);
  const [combinedDeleteVisible, setCombinedDeleteVisible] = useState(false);
  // Blocks a second option press landing in the same tick before the modal closes.
  const deletingRef = useRef(false);

  const openCollectionDelete = useCallback(() => setCollectionDeleteVisible(true), []);
  const openCombinedDelete = useCallback(() => setCombinedDeleteVisible(true), []);
  const closeCollectionDelete = useCallback(() => setCollectionDeleteVisible(false), []);
  const closeCombinedDelete = useCallback(() => setCombinedDeleteVisible(false), []);
  const resetDeleteModals = useCallback(() => {
    setCollectionDeleteVisible(false);
    setCombinedDeleteVisible(false);
  }, []);

  const runCollectionDelete = useCallback(
    async (deleteMode: CollectionDeleteMode, closeModal: () => void, scope: ErrorScope) => {
      if (deletingRef.current) return;
      deletingRef.current = true;
      const ids = [...selectedCollectionIds];
      const listIds = [...selectedIds];
      closeModal();
      let collectionsDeleted = false;
      try {
        await collectionRepo.deleteMany(ids, deleteMode);
        collectionsDeleted = true;
        if (listIds.length > 0) {
          await listRepo.deleteMany(listIds);
        }
        clearSelectedCollections();
        await refresh();
        exitSelectMode();
      } catch (error) {
        logError(scope, error);
        if (collectionsDeleted) await refresh();
        clearSelectedCollections();
        exitSelectMode();
      } finally {
        deletingRef.current = false;
      }
    },
    [selectedCollectionIds, selectedIds, clearSelectedCollections, refresh, exitSelectMode],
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
    collectionDeleteVisible,
    combinedDeleteVisible,
    openCollectionDelete,
    openCombinedDelete,
    closeCollectionDelete,
    closeCombinedDelete,
    resetDeleteModals,
    confirmCollectionDelete,
    confirmCombinedDelete,
  };
}
