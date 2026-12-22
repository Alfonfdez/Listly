import { useCallback, useEffect } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import type { ListViewMode } from '../constants/types';
import { useListsViewData } from './useListsViewData';
import { useListsDrag } from './useListsDrag';
import { useListsSelection } from './useListsSelection';
import { useListsSelectable } from './useListsSelectable';

interface Options {
  mode: ListViewMode;
  collectionId?: number;
  query: string;
  searchActive: boolean;
  selectMode: boolean;
  selectedIds: ReadonlySet<number>;
  selectedCollectionIds: ReadonlySet<number>;
  onReconcileSelection: (visibleIds: readonly number[]) => void;
  onReconcileCollections: (visibleIds: readonly number[]) => void;
}

/** Data, drag, selection and selectable wiring for the lists view screens. */
export function useListsView({
  mode,
  collectionId,
  query,
  searchActive,
  selectMode,
  selectedIds,
  selectedCollectionIds,
  onReconcileSelection,
  onReconcileCollections,
}: Options) {
  const {
    lists,
    collections,
    listsByCollectionId,
    baseLists,
    itemNamesByListId,
    lockedListIds,
    loading,
    refresh,
  } = useApp();

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  const { filteredLists, filteredCollections } = useListsViewData({
    mode,
    collectionId,
    query,
    lists,
    collections,
    listsByCollectionId,
    baseLists,
    itemNamesByListId,
  });

  const drag = useListsDrag({
    refresh,
    filteredLists,
    filteredCollections,
  });
  const { displayCollections, resetDragState } = drag;

  // Safety net: never leave the drag session active after the screen loses
  // focus (a drag gesture interrupted by navigation).
  useFocusEffect(
    useCallback(() => {
      return () => resetDragState();
    }, [resetDragState]),
  );

  const { allSelectedPinned, handlePinPress } = useListsSelection({
    lists,
    collections,
    selectedIds,
    selectedCollectionIds,
    refresh,
  });

  const searching = searchActive && query.trim().length > 0;

  const {
    selectableListIds,
    selectableCollectionIds,
    selectableCount,
    allSelected,
  } = useListsSelectable({
    mode,
    filteredLists,
    displayCollections,
    selectedIds,
    selectedCollectionIds,
  });

  useEffect(() => {
    if (!selectMode) return;
    onReconcileSelection(selectableListIds);
    onReconcileCollections(selectableCollectionIds);
  }, [
    selectMode,
    selectableListIds,
    selectableCollectionIds,
    onReconcileSelection,
    onReconcileCollections,
  ]);

  return {
    loading,
    collections,
    lockedListIds,
    drag,
    allSelectedPinned,
    handlePinPress,
    searching,
    selectableListIds,
    selectableCollectionIds,
    selectableCount,
    allSelected,
  };
}
