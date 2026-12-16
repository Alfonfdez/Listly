import { useCallback, useEffect } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { useLabels } from '../hooks/useLabels';
import { useScreenSearch } from '../hooks/useScreenSearch';
import { useSelectSearchHeader } from '../hooks/useSelectSearchHeader';
import { usePhotoLibrary } from '../hooks/usePhotoLibrary';
import { usePhotoLibraryView } from '../hooks/usePhotoLibraryView';
import { usePhotoDeleteFlow } from '../hooks/usePhotoDeleteFlow';
import { usePhotoSelection } from '../hooks/usePhotoSelection';
import { usePhotoScreenInteractions } from '../hooks/usePhotoScreenInteractions';
import type { PhotoCard } from '../utils/photoBands';
import { PHOTO_CONFIRM, type NavigationProp } from '../constants/types';
import { PHOTO_CARD_METRICS } from '../constants/layout';
import { ICONS } from '../constants/icons';
import ScreenShell from '../components/ScreenShell';
import LoadingIndicator from '../components/LoadingIndicator';
import SearchBar from '../components/SearchBar';
import SelectAllRow from '../components/SelectAllRow';
import SelectionActionBar from '../components/SelectionActionBar';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import PhotoViewer from '../components/PhotoViewer';
import PhotoSummaryCard from '../components/photos/PhotoSummaryCard';
import MissingPhotosCard from '../components/photos/MissingPhotosCard';
import PhotoCollectionCard from '../components/photos/PhotoCollectionCard';
import PhotoOwnersSheet from '../components/photos/PhotoOwnersSheet';
import { PHOTO_TEST_IDS } from '../components/photos/testIds';

const photoCardKey = (card: PhotoCard) => card.key;
const EMPTY_MIN_HEIGHT = 260;

export default function PhotosScreen() {
  const navigation = useNavigation<NavigationProp<'Photos'>>();
  const labels = useLabels();
  const { collections, clearListItemsCache, refresh } = useApp();
  const { library, loading, error, reload } = usePhotoLibrary();
  const {
    selectMode,
    selectedIds,
    toggleSelectMode,
    toggleItem,
    allSelected,
    toggleSelectAll,
    reconcileSelection,
    exitSelectMode,
  } = usePhotoSelection();

  const { searchActive, query, setQuery, openSearch, closeSearch } = useScreenSearch();
  const {
    missingOnly,
    toggleMissingFilter,
    resetMissingFilter,
    viewer,
    onPhotoPress,
    closeViewer,
    ownersFor,
    showOwners,
    closeOwners,
    openList,
    openCollection,
  } = usePhotoScreenInteractions({ navigation, selectMode, toggleItem });

  const {
    summary,
    photoCount,
    missingCount,
    visibleKeys,
    refsByKey,
    missingUris,
    cards,
    showStandaloneLabel,
  } = usePhotoLibraryView({ library, collections, query, missingOnly });
  const {
    confirm,
    busy,
    openDeleteConfirm,
    openMissingConfirm,
    closeConfirm,
    acceptDelete,
  } = usePhotoDeleteFlow({
    selectedIds,
    refsByKey,
    missingUris,
    resetMissingFilter,
    exitSelectMode,
    clearListItemsCache,
    refresh,
    reload,
  });

  useEffect(() => {
    if (selectMode) reconcileSelection(visibleKeys);
  }, [selectMode, visibleKeys, reconcileSelection]);

  useSelectSearchHeader({
    navigation,
    searchActive,
    onSearchClose: closeSearch,
    onSearchToggle: openSearch,
    selectMode,
    visible: photoCount > 0,
    showSelect: photoCount > 0,
    onToggleSelect: toggleSelectMode,
  });

  const renderCard = useCallback(({ item }: { item: PhotoCard }) => (
    <PhotoCollectionCard
      card={item}
      showStandaloneLabel={showStandaloneLabel}
      selectMode={selectMode}
      selectedIds={selectedIds}
      onOpenList={openList}
      onOpenCollection={openCollection}
      onPhotoPress={onPhotoPress}
      onShowOwners={showOwners}
    />
  ), [showStandaloneLabel, selectMode, selectedIds, openList, openCollection, onPhotoPress, showOwners]);

  if (loading && !library) {
    return (
      <ScreenShell>
        <LoadingIndicator />
      </ScreenShell>
    );
  }

  const header = (
    <View style={styles.header}>
      <PhotoSummaryCard summary={summary} />

      {missingCount > 0 ? (
        <MissingPhotosCard
          missingCount={missingCount}
          missingOnly={missingOnly}
          onToggleFilter={toggleMissingFilter}
          onRemove={openMissingConfirm}
        />
      ) : null}

      {searchActive && !selectMode ? (
        <SearchBar
          placeholder={labels.photos_search_placeholder}
          value={query}
          onChangeText={setQuery}
          onClose={closeSearch}
        />
      ) : null}
    </View>
  );

  return (
    <ScreenShell>
      {selectMode && visibleKeys.length > 0 ? (
        <SelectAllRow
          allSelected={allSelected(visibleKeys)}
          countLabel={labels.photos_count(visibleKeys.length)}
          selectAllLabel={labels.photos_select_all}
          deselectAllLabel={labels.photos_deselect_all}
          onToggle={() => toggleSelectAll(visibleKeys)}
        />
      ) : null}

      <FlatList
        testID={PHOTO_TEST_IDS.list}
        data={cards}
        keyExtractor={photoCardKey}
        ListHeaderComponent={header}
        renderItem={renderCard}
        ListEmptyComponent={
          <View style={styles.empty}>
            {query.trim() !== '' || missingOnly ? (
              <EmptyState icon={ICONS.search} message={labels.home_no_results} />
            ) : (
              <EmptyState
                icon={ICONS.images}
                message={labels.photos_empty}
                hint={error ? undefined : labels.photos_empty_hint}
              />
            )}
          </View>
        }
        contentContainerStyle={styles.listContent}
      />

      {selectMode ? (
        <SelectionActionBar
          selectedCount={selectedIds.size}
          countLabel={labels.select_selected(selectedIds.size)}
          deleteLabel={labels.select_delete}
          cancelLabel={labels.common_cancel}
          onDelete={openDeleteConfirm}
          onCancel={exitSelectMode}
          deleteAccessibilityLabel={labels.select_delete}
        />
      ) : null}

      <ConfirmModal
        visible={confirm !== null}
        title={
          confirm === PHOTO_CONFIRM.delete
            ? labels.photos_delete_title(selectedIds.size)
            : labels.photos_remove_missing_title(missingUris.length)
        }
        message={confirm === PHOTO_CONFIRM.delete ? labels.photos_delete_message : labels.photos_remove_missing_message}
        cancelLabel={labels.common_cancel}
        confirmLabel={confirm === PHOTO_CONFIRM.delete ? labels.select_delete : labels.photos_remove_missing}
        destructive
        busy={busy}
        onCancel={closeConfirm}
        onConfirm={() => void acceptDelete()}
      />

      <PhotoOwnersSheet
        ownersFor={ownersFor}
        onClose={closeOwners}
        onOpenList={openList}
      />

      <PhotoViewer
        photos={viewer?.photos ?? []}
        visible={viewer !== null}
        selectedIndex={viewer?.index ?? 0}
        onClose={closeViewer}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: PHOTO_CARD_METRICS.page.listBottom,
  },
  header: {
    paddingHorizontal: PHOTO_CARD_METRICS.page.gutter,
    paddingTop: PHOTO_CARD_METRICS.page.headerTop,
  },
  empty: {
    flex: 1,
    minHeight: EMPTY_MIN_HEIGHT,
  },
});
