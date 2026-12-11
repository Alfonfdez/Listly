import { useCallback, useMemo, type ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import { useListsViewData } from '../hooks/useListsViewData';
import { useListsSelection } from '../hooks/useListsSelection';
import { useListsDrag } from '../hooks/useListsDrag';
import { everyInSet } from '../utils/set';
import { LIST_VIEW_MODES, type ListViewMode, type ListLayout } from '../constants/types';
import SearchBar from './SearchBar';
import SelectAllRow from './SelectAllRow';
import ListsSections from './ListsSections';
import ListsActions from './ListsActions';
import { SCREEN_PADDING } from './componentStyles';

export type { ListViewMode };
export type ListsViewVariant = ListLayout;

interface Props {
  mode: ListViewMode;
  variant: ListsViewVariant;
  collectionsVariant: ListsViewVariant;
  collectionId?: number;
  header?: ReactNode;
  searchActive: boolean;
  query: string;
  onQueryChange: (text: string) => void;
  onSearchClose: () => void;
  selectMode: boolean;
  selectedIds: ReadonlySet<number>;
  selectedCollectionIds: ReadonlySet<number>;
  onToggleItem: (id: number) => void;
  onToggleCollection: (id: number) => void;
  onOpenDeleteConfirm: () => void;
  onExitSelectMode: () => void;
  deleteConfirmVisible: boolean;
  onCancelDeleteConfirm: () => void;
  onConfirmDelete: () => void;
  selectedCount: number;
  /** Selects/clears every visible entity of the screen (lists + collections). */
  onToggleSelectAll: (listIds: readonly number[], collectionIds: readonly number[]) => void;
}

/**
 * Home/Collections/Lists/Collection detail body: loads the data, wires the
 * drag + selection hooks, and composes the grids (`ListsSections`) with the
 * add/selection actions (`ListsActions`).
 */
export default function ListsView({
  mode,
  variant,
  collectionsVariant,
  collectionId,
  header,
  searchActive,
  query,
  onQueryChange,
  onSearchClose,
  selectMode,
  selectedIds,
  selectedCollectionIds,
  onToggleItem,
  onToggleCollection,
  onOpenDeleteConfirm,
  onExitSelectMode,
  deleteConfirmVisible,
  onCancelDeleteConfirm,
  onConfirmDelete,
  selectedCount,
  onToggleSelectAll,
}: Props) {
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
  const { activeColors: c } = useConfig();
  const labels = useLabels();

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

  const selectableListIds = useMemo(
    () => (mode === LIST_VIEW_MODES.collections ? [] : filteredLists.map(list => list.id)),
    [mode, filteredLists],
  );
  const selectableCollectionIds = useMemo(
    () => (mode === LIST_VIEW_MODES.home || mode === LIST_VIEW_MODES.collections
      ? displayCollections.map(collection => collection.id)
      : []),
    [mode, displayCollections],
  );
  const selectableCount = selectableListIds.length + selectableCollectionIds.length;
  const allSelected = selectableCount > 0
    && everyInSet(selectedIds, selectableListIds)
    && everyInSet(selectedCollectionIds, selectableCollectionIds);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={c.primary} />
      </View>
    );
  }

  return (
    <View style={styles.content}>
      {header}
      {searchActive ? (
        <SearchBar
          placeholder={labels.home_search_placeholder}
          value={query}
          onChangeText={onQueryChange}
          onClose={onSearchClose}
          autoFocus
        />
      ) : null}

      {selectMode && selectableCount > 0 ? (
        <View style={styles.selectAllWrap}>
          <SelectAllRow
            allSelected={allSelected}
            countLabel={labels.select_count(selectableCount)}
            selectAllLabel={labels.select_all}
            deselectAllLabel={labels.deselect_all}
            onToggle={() => onToggleSelectAll(selectableListIds, selectableCollectionIds)}
          />
        </View>
      ) : null}

      <ListsSections
        mode={mode}
        variant={variant}
        collectionsVariant={collectionsVariant}
        searching={searching}
        selectMode={selectMode}
        selectedIds={selectedIds}
        selectedCollectionIds={selectedCollectionIds}
        onToggleItem={onToggleItem}
        onToggleCollection={onToggleCollection}
        displayCollections={displayCollections}
        collections={collections}
        lockedListIds={lockedListIds}
        moveCollectionBy={moveCollectionBy}
        handleCollectionsDragEnd={handleCollectionsDragEnd}
        drag={drag}
      />

      <ListsActions
        mode={mode}
        collectionId={collectionId}
        selectMode={selectMode}
        selectedCount={selectedCount}
        allSelectedPinned={allSelectedPinned}
        onPinPress={handlePinPress}
        onOpenDeleteConfirm={onOpenDeleteConfirm}
        onExitSelectMode={onExitSelectMode}
        deleteConfirmVisible={deleteConfirmVisible}
        onCancelDeleteConfirm={onCancelDeleteConfirm}
        onConfirmDelete={onConfirmDelete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: SCREEN_PADDING,
  },
  selectAllWrap: {
    marginHorizontal: -SCREEN_PADDING,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
