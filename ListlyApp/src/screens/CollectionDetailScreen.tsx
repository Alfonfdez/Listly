import { useMemo } from 'react';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import { useScreenSearch } from '../hooks/useScreenSearch';
import { useSelectMode } from '../hooks/useSelectMode';
import { useSelectSearchHeader } from '../hooks/useSelectSearchHeader';
import { listRepo } from '../database';
import { LIST_VIEW_MODES, LIST_LAYOUTS, ROUTES, type IconName, type NavigationProp, type RootStackParamList } from '../constants/types';
import { LAYOUT_CONFIG_KEYS } from '../database/configDefaults';
import ScreenShell from '../components/ScreenShell';
import NotFoundScreen from '../components/NotFoundScreen';
import DetailHeader from '../components/DetailHeader';
import ListsView from '../components/ListsView';
import ConfirmModal from '../components/ConfirmModal';

const EMPTY_SELECTION: ReadonlySet<number> = new Set();
const NOOP = () => undefined;

export default function CollectionDetailScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'CollectionDetail'>>();
  const navigation = useNavigation<NavigationProp<'CollectionDetail'>>();
  const { collectionId } = route.params;

  const { collections, listsByCollectionId, refresh } = useApp();
  const { config } = useConfig();
  const labels = useLabels();

  const collection = useMemo(() => collections.find(col => col.id === collectionId), [collections, collectionId]);
  const listsInCollection = useMemo(() => listsByCollectionId.get(collectionId) ?? [], [listsByCollectionId, collectionId]);

  const { searchActive, query, setQuery, openSearch, closeSearch } = useScreenSearch();

  const {
    selectMode,
    selectedIds,
    toggleItem,
    toggleSelectMode,
    toggleSelectAll,
    exitSelectMode,
    deleteConfirmVisible: listDeleteVisible,
    openDeleteConfirm,
    closeDeleteConfirm,
    confirmDelete,
    reconcileSelection,
  } = useSelectMode({
    deleteMany: ids => listRepo.deleteMany(ids),
    afterDelete: refresh,
  });

  const hasLists = listsInCollection.length > 0;

  useSelectSearchHeader({
    navigation,
    searchActive,
    onSearchClose: closeSearch,
    onSearchToggle: openSearch,
    selectMode,
    visible: hasLists,
    showSelect: hasLists,
    showSearch: hasLists,
    onToggleSelect: toggleSelectMode,
  });

  if (!collection) {
    return <NotFoundScreen />;
  }

  const done = listsInCollection.reduce((sum, list) => sum + list.completed, 0);
  const total = listsInCollection.reduce((sum, list) => sum + list.total, 0);

  const header = (
    <DetailHeader
      icon={collection.icon as IconName}
      color={collection.color}
      name={collection.name}
      progressLabel={labels.home_progress(done, total)}
      onEdit={() => navigation.navigate(ROUTES.EditCollection, { collectionId })}
      editAccessibilityLabel={labels.collection_edit_label}
    />
  );

  return (
    <ScreenShell>
      <ListsView
        mode={LIST_VIEW_MODES.collection}
        variant={config[LAYOUT_CONFIG_KEYS.collectionDetail]}
        collectionsVariant={LIST_LAYOUTS.grid}
        collectionId={collectionId}
        header={header}
        searchActive={searchActive}
        query={query}
        onQueryChange={setQuery}
        onSearchClose={closeSearch}
        selectMode={selectMode}
        selectedIds={selectedIds}
        selectedCollectionIds={EMPTY_SELECTION}
        onToggleItem={toggleItem}
        onToggleCollection={NOOP}
        onOpenDeleteConfirm={openDeleteConfirm}
        onExitSelectMode={exitSelectMode}
        deleteConfirmVisible={listDeleteVisible}
        onCancelDeleteConfirm={closeDeleteConfirm}
        onConfirmDelete={confirmDelete}
        selectedCount={selectedIds.size}
        onToggleSelectAll={toggleSelectAll}
        onReconcileSelection={reconcileSelection}
        onReconcileCollections={NOOP}
      />

      <ConfirmModal
        visible={listDeleteVisible}
        title={labels.select_delete_lists_confirm(selectedIds.size)}
        message={labels.select_delete_lists_message}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.select_delete}
        onCancel={closeDeleteConfirm}
        onConfirm={confirmDelete}
        destructive
      />
    </ScreenShell>
  );
}
