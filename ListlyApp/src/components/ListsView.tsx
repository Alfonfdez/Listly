import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useListsView } from '../hooks/useListsView';
import type { ListViewMode, ListLayout } from '../constants/types';
import ListsViewHeader from './ListsViewHeader';
import ListsSections from './ListsSections';
import ListsActions from './ListsActions';
import LoadingIndicator from './LoadingIndicator';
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
  /** Drops selected lists/collections hidden by search or mode changes. */
  onReconcileSelection: (visibleIds: readonly number[]) => void;
  onReconcileCollections: (visibleIds: readonly number[]) => void;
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
  onReconcileSelection,
  onReconcileCollections,
}: Props) {
  const {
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
  } = useListsView({
    mode,
    collectionId,
    query,
    searchActive,
    selectMode,
    selectedIds,
    selectedCollectionIds,
    onReconcileSelection,
    onReconcileCollections,
  });

  if (loading) {
    return <LoadingIndicator />;
  }

  return (
    <View style={styles.content}>
      <ListsViewHeader
        header={header}
        searchActive={searchActive}
        query={query}
        onQueryChange={onQueryChange}
        onSearchClose={onSearchClose}
        selectMode={selectMode}
        selectableCount={selectableCount}
        allSelected={allSelected}
        selectableListIds={selectableListIds}
        selectableCollectionIds={selectableCollectionIds}
        onToggleSelectAll={onToggleSelectAll}
      />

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
        collections={collections}
        lockedListIds={lockedListIds}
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
});
