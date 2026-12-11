import { useCallback, useMemo, useState } from 'react';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import { useSelectMode } from '../hooks/useSelectMode';
import { useSelectSearchHeader } from '../hooks/useSelectSearchHeader';
import { listRepo } from '../database';
import { LIST_VIEW_MODES, LIST_LAYOUTS, ROUTES, type IconName, type NavigationProp, type RootStackParamList } from '../constants/types';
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

  const [searchActive, setSearchActive] = useState(false);
  const [query, setQuery] = useState('');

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
  } = useSelectMode({
    deleteMany: ids => listRepo.deleteMany(ids),
    afterDelete: refresh,
  });

  const hasLists = listsInCollection.length > 0;

  useSelectSearchHeader({
    navigation,
    searchActive,
    onSearchClose: useCallback(() => { setQuery(''); setSearchActive(false); }, []),
    onSearchToggle: useCallback(() => setSearchActive(true), []),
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
        variant={config.collectionDetailLayout}
        collectionsVariant={LIST_LAYOUTS.grid}
        collectionId={collectionId}
        header={header}
        searchActive={searchActive && !selectMode}
        query={query}
        onQueryChange={setQuery}
        onSearchClose={() => { setQuery(''); setSearchActive(false); }}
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
