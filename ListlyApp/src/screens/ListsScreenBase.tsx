import { useCallback, useMemo, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { collectionRepo, listRepo } from '../database';
import { logError, ERROR_SCOPE, type ErrorScope } from '../utils/errors';
import type { Config } from '../database/types';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { useSelectMode } from '../hooks/useSelectMode';
import { useSelectSearchHeader } from '../hooks/useSelectSearchHeader';
import { useLabels } from '../hooks/useLabels';
import { toggleInSet, everyInSet } from '../utils/set';
import { LIST_VIEW_MODES, LIST_LAYOUTS, COLLECTION_DELETE_MODES, type ListViewMode, type CollectionDeleteMode } from '../constants/types';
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
  const [searchActive, setSearchActive] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedCollectionIds, setSelectedCollectionIds] = useState<ReadonlySet<number>>(new Set());
  const [collectionDeleteVisible, setCollectionDeleteVisible] = useState(false);
  const [combinedDeleteVisible, setCombinedDeleteVisible] = useState(false);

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
    if (selectedCollectionIds.size > 0) {
      if (selectedCollectionsHaveLists) {
        setCollectionDeleteVisible(true);
      } else {
        setCombinedDeleteVisible(true);
      }
    } else {
      openDeleteConfirm();
    }
  }, [selectedCollectionIds.size, selectedCollectionsHaveLists, openDeleteConfirm]);

  const toggleCollection = useCallback((id: number) => {
    setSelectedCollectionIds(prev => toggleInSet(prev, id));
  }, []);

  const handleToggleSelectAll = useCallback(
    (listIds: readonly number[], collectionIds: readonly number[]) => {
      const hasSelection = listIds.length > 0 || collectionIds.length > 0;
      const clear = hasSelection
        && everyInSet(selectedIds, listIds)
        && everyInSet(selectedCollectionIds, collectionIds);
      setSelection(clear ? [] : listIds);
      setSelectedCollectionIds(clear ? new Set() : new Set(collectionIds));
    },
    [selectedIds, selectedCollectionIds, setSelection],
  );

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

  const hasData =
    mode === LIST_VIEW_MODES.collections
      ? collections.length > 0
      : lists.length > 0 || (mode === LIST_VIEW_MODES.home && collections.length > 0);

  useSelectSearchHeader({
    navigation,
    searchActive,
    onSearchClose: useCallback(() => { setQuery(''); setSearchActive(false); }, []),
    onSearchToggle: useCallback(() => setSearchActive(true), []),
    selectMode,
    visible: hasData,
    showSelect: hasData,
    onToggleSelect: handleToggleSelectMode,
  });

  const selectedCount = selectedIds.size + selectedCollectionIds.size;

  return (
    <ScreenShell>
      <ListsView
        mode={mode}
        variant={config[listsLayoutKey]}
        collectionsVariant={collectionsLayoutKey ? config[collectionsLayoutKey] : LIST_LAYOUTS.grid}
        searchActive={searchActive && !selectMode}
        query={query}
        onQueryChange={setQuery}
        onSearchClose={() => { setQuery(''); setSearchActive(false); }}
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
        onMove={() => void runCollectionDelete(COLLECTION_DELETE_MODES.move, () => setCollectionDeleteVisible(false), ERROR_SCOPE.deleteSelectedCollections)}
        onDelete={() => void runCollectionDelete(COLLECTION_DELETE_MODES.cascade, () => setCollectionDeleteVisible(false), ERROR_SCOPE.deleteSelectedCollections)}
        onCancel={() => setCollectionDeleteVisible(false)}
      />

      <ConfirmModal
        visible={combinedDeleteVisible}
        title={labels.collection_delete_combined_title(selectedCollections.length, selectedIds.size)}
        message={selectedIds.size > 0 ? labels.collection_delete_combined_message : labels.collection_delete_empty_many_message}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.select_delete}
        onCancel={() => setCombinedDeleteVisible(false)}
        onConfirm={() => void runCollectionDelete(COLLECTION_DELETE_MODES.cascade, () => setCombinedDeleteVisible(false), ERROR_SCOPE.deleteSelection)}
        destructive
      />
    </ScreenShell>
  );
}
