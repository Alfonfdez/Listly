import { useNavigation } from '@react-navigation/native';
import { listRepo } from '../database';
import type { ListsScreenLayoutKey } from '../database/configDefaults';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { useScreenSearch } from '../hooks/useScreenSearch';
import { useSelectMode } from '../hooks/useSelectMode';
import { useSelectSearchHeader } from '../hooks/useSelectSearchHeader';
import { useListsSelectionActions } from '../hooks/useListsSelectionActions';
import { LIST_VIEW_MODES, LIST_LAYOUTS, type ListViewMode } from '../constants/types';
import ListsView from '../components/ListsView';
import ListsSelectionModals from '../components/ListsSelectionModals';
import ScreenShell from '../components/ScreenShell';

export default function ListsScreenBase({
  listsLayoutKey,
  collectionsLayoutKey,
  mode = LIST_VIEW_MODES.lists,
}: {
  listsLayoutKey: ListsScreenLayoutKey;
  collectionsLayoutKey?: ListsScreenLayoutKey;
  mode?: ListViewMode;
}) {
  const navigation = useNavigation();
  const { lists, collections, listsByCollectionId, refresh } = useApp();
  const { config } = useConfig();
  const { searchActive, query, setQuery, openSearch, closeSearch } = useScreenSearch();

  const {
    selectMode,
    selectedIds,
    toggleItem,
    toggleSelectMode,
    setSelection,
    exitSelectMode,
    deleteConfirmVisible,
    openDeleteConfirm,
    closeDeleteConfirm,
    confirmDelete,
    reconcileSelection,
  } = useSelectMode({
    deleteMany: (ids) => listRepo.deleteMany(ids),
    afterDelete: refresh,
  });

  const {
    selectedCollectionIds,
    collectionDeleteVisible,
    combinedDeleteVisible,
    selectedCollections,
    selectedCount,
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
  } = useListsSelectionActions({
    collections,
    listsByCollectionId,
    selectedIds,
    toggleSelectMode,
    setSelection,
    exitSelectMode,
    openDeleteConfirm,
    refresh,
  });

  const hasData =
    mode === LIST_VIEW_MODES.collections
      ? collections.length > 0
      : lists.length > 0 || (mode === LIST_VIEW_MODES.home && collections.length > 0);

  useSelectSearchHeader({
    navigation,
    searchActive,
    onSearchClose: closeSearch,
    onSearchToggle: openSearch,
    selectMode,
    visible: hasData,
    showSelect: hasData,
    onToggleSelect: handleToggleSelectMode,
  });

  return (
    <ScreenShell>
      <ListsView
        mode={mode}
        variant={config[listsLayoutKey]}
        collectionsVariant={collectionsLayoutKey ? config[collectionsLayoutKey] : LIST_LAYOUTS.grid}
        searchActive={searchActive}
        query={query}
        onQueryChange={setQuery}
        onSearchClose={closeSearch}
        selectMode={selectMode}
        selectedIds={selectedIds}
        selectedCollectionIds={selectedCollectionIds}
        onToggleItem={toggleItem}
        onToggleCollection={toggleCollection}
        onOpenDeleteConfirm={handleDeletePress}
        onExitSelectMode={handleExitSelectMode}
        deleteConfirmVisible={deleteConfirmVisible}
        onCancelDeleteConfirm={closeDeleteConfirm}
        onConfirmDelete={confirmDelete}
        selectedCount={selectedCount}
        onToggleSelectAll={handleToggleSelectAll}
        onReconcileSelection={reconcileSelection}
        onReconcileCollections={reconcileCollections}
      />

      <ListsSelectionModals
        selectedCollections={selectedCollections}
        standaloneListCount={selectedIds.size}
        collectionDeleteVisible={collectionDeleteVisible}
        combinedDeleteVisible={combinedDeleteVisible}
        onConfirmCollectionDelete={confirmCollectionDelete}
        onCloseCollectionDelete={closeCollectionDelete}
        onConfirmCombinedDelete={confirmCombinedDelete}
        onCloseCombinedDelete={closeCombinedDelete}
      />
    </ScreenShell>
  );
}
