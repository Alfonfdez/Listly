import { useNavigation } from '@react-navigation/native';
import { listRepo } from '../database';
import type { Config } from '../database/types';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { useScreenSearch } from '../hooks/useScreenSearch';
import { useSelectMode } from '../hooks/useSelectMode';
import { useSelectSearchHeader } from '../hooks/useSelectSearchHeader';
import { useLabels } from '../hooks/useLabels';
import { useListsSelectionActions } from '../hooks/useListsSelectionActions';
import { LIST_VIEW_MODES, LIST_LAYOUTS, COLLECTION_DELETE_MODES, type ListViewMode } from '../constants/types';
import ListsView from '../components/ListsView';
import ScreenShell from '../components/ScreenShell';
import CollectionDeleteModal from '../components/CollectionDeleteModal';
import ConfirmModal from '../components/ConfirmModal';

type LayoutKey = keyof Pick<
  Config,
  'homeCollectionsLayout' | 'homeListsLayout' | 'collectionsLayout' | 'listsLayout'
>;

export default function ListsScreenBase({
  listsLayoutKey,
  collectionsLayoutKey,
  mode = LIST_VIEW_MODES.lists,
}: {
  listsLayoutKey: LayoutKey;
  collectionsLayoutKey?: LayoutKey;
  mode?: ListViewMode;
}) {
  const navigation = useNavigation();
  const { lists, collections, listsByCollectionId, refresh } = useApp();
  const { config } = useConfig();
  const labels = useLabels();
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
        searchActive={searchActive && !selectMode}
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
      />

      <CollectionDeleteModal
        visible={collectionDeleteVisible}
        collections={selectedCollections}
        standaloneListCount={selectedIds.size}
        onMove={() => void confirmCollectionDelete(COLLECTION_DELETE_MODES.move)}
        onDelete={() => void confirmCollectionDelete(COLLECTION_DELETE_MODES.cascade)}
        onCancel={closeCollectionDelete}
      />

      <ConfirmModal
        visible={combinedDeleteVisible}
        title={labels.collection_delete_combined_title(selectedCollections.length, selectedIds.size)}
        message={selectedIds.size > 0 ? labels.collection_delete_combined_message : labels.collection_delete_empty_many_message}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.select_delete}
        onCancel={closeCombinedDelete}
        onConfirm={() => void confirmCombinedDelete()}
        destructive
      />
    </ScreenShell>
  );
}
