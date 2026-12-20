import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { LIST_VIEW_MODES, type ListViewMode } from '../constants/types';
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

  const { filteredLists, displayCollections, handleCollectionsDragEnd, moveCollectionBy } =
    useListsViewData({
      mode,
      collectionId,
      query,
      lists,
      collections,
      listsByCollectionId,
      baseLists,
      itemNamesByListId,
      refresh,
    });

  const drag = useListsDrag({
    refresh,
    inCollectionDetail: mode === LIST_VIEW_MODES.collection,
    filteredLists,
  });
  const { resetDragState } = drag;

  // Safety net: never leave the remove target / hovered zone visible after the
  // screen loses focus (a drag gesture interrupted by navigation).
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

  return {
    loading,
    collections,
    lockedListIds,
    displayCollections,
    drag,
    moveCollectionBy,
    handleCollectionsDragEnd,
    allSelectedPinned,
    handlePinPress,
    searching,
    selectableListIds,
    selectableCollectionIds,
    selectableCount,
    allSelected,
  };
}
