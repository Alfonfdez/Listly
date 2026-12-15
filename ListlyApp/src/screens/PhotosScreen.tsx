import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useConfig } from '../context/ConfigContext';
import { useApp } from '../context/AppContext';
import { useLabels } from '../hooks/useLabels';
import { useSelectSearchHeader } from '../hooks/useSelectSearchHeader';
import { usePhotoLibrary } from '../hooks/usePhotoLibrary';
import { usePhotoSelection } from '../hooks/usePhotoSelection';
import { itemRepo } from '../database';
import { logError, ERROR_SCOPE } from '../utils/errors';
import {
  filterPhotoLibrary,
  groupPhotoGroupsByCollection,
  missingPhotoUris,
  photoCards,
  photoRefKey,
  visiblePhotoRefs,
  type PhotoCard,
  type PhotoEntry,
  type PhotoItem,
  type PhotoRef,
} from '../utils/photoLibrary';
import { PHOTO_CONFIRM, ROUTES, type NavigationProp, type PhotoConfirm } from '../constants/types';
import { PHOTO_CARD_METRICS } from '../constants/layout';
import { ICONS } from '../constants/icons';
import ScreenShell from '../components/ScreenShell';
import SearchBar from '../components/SearchBar';
import SelectAllRow from '../components/SelectAllRow';
import SelectionActionBar from '../components/SelectionActionBar';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import PhotoViewer from '../components/PhotoViewer';
import PhotoSummaryCard from '../components/photos/PhotoSummaryCard';
import MissingPhotosCard from '../components/photos/MissingPhotosCard';
import PhotoCollectionCard from '../components/photos/PhotoCollectionCard';
import PhotoOwnersSheet, { type PhotoOwnersTarget } from '../components/photos/PhotoOwnersSheet';
import { PHOTO_TEST_IDS } from '../components/photos/testIds';

interface ViewerState {
  photos: string[];
  index: number;
}

const photoCardKey = (card: PhotoCard) => card.key;
const EMPTY_MIN_HEIGHT = 260;

export default function PhotosScreen() {
  const navigation = useNavigation<NavigationProp<'Photos'>>();
  const { activeColors: c } = useConfig();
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

  const [searchActive, setSearchActive] = useState(false);
  const [query, setQuery] = useState('');
  const [missingOnly, setMissingOnly] = useState(false);
  const [viewer, setViewer] = useState<ViewerState | null>(null);
  const [confirm, setConfirm] = useState<PhotoConfirm | null>(null);
  const [busy, setBusy] = useState(false);
  const [ownersFor, setOwnersFor] = useState<PhotoOwnersTarget | null>(null);

  const groups = useMemo(() => library?.groups ?? [], [library]);
  const summary = library?.summary;
  const photoCount = summary?.photoCount ?? 0;
  const missingCount = summary?.missingCount ?? 0;
  const collectionNameById = useMemo(
    () => new Map(collections.map(collection => [collection.id, collection.name])),
    [collections],
  );
  const visibleGroups = useMemo(
    () => filterPhotoLibrary(groups, query, missingOnly, collectionNameById),
    [groups, query, missingOnly, collectionNameById],
  );
  const bands = useMemo(
    () => groupPhotoGroupsByCollection(visibleGroups, collections),
    [visibleGroups, collections],
  );
  const visibleRefs = useMemo(() => visiblePhotoRefs(visibleGroups), [visibleGroups]);
  const visibleKeys = useMemo(() => visibleRefs.map(photoRefKey), [visibleRefs]);
  const refsByKey = useMemo(() => new Map(visibleRefs.map(ref => [photoRefKey(ref), ref])), [visibleRefs]);
  const missingUris = useMemo(() => missingPhotoUris(groups), [groups]);
  const cards = useMemo(() => photoCards(bands), [bands]);
  const showStandaloneLabel = useMemo(
    () => cards.some(card => card.collection !== null),
    [cards],
  );

  useEffect(() => {
    if (selectMode) reconcileSelection(visibleKeys);
  }, [selectMode, visibleKeys, reconcileSelection]);

  const closeSearch = useCallback(() => {
    setQuery('');
    setSearchActive(false);
  }, []);

  useSelectSearchHeader({
    navigation,
    searchActive,
    onSearchClose: closeSearch,
    onSearchToggle: useCallback(() => setSearchActive(true), []),
    selectMode,
    visible: photoCount > 0,
    showSelect: photoCount > 0,
    onToggleSelect: toggleSelectMode,
  });

  const openViewer = useCallback((item: PhotoItem, index: number) => {
    if (item.photos[index]?.missing) return;
    setViewer({ photos: item.photos.map(photo => photo.uri), index });
  }, []);

  const onPhotoPress = useCallback((item: PhotoItem, photo: PhotoEntry, index: number) => {
    if (photo.missing) return;
    if (selectMode) toggleItem(photoRefKey({ itemId: item.id, uri: photo.uri }));
    else openViewer(item, index);
  }, [selectMode, toggleItem, openViewer]);

  const openList = useCallback((listId: number) => {
    if (selectMode) return;
    navigation.navigate(ROUTES.ListDetail, { listId });
  }, [selectMode, navigation]);

  const openCollection = useCallback((collectionId: number) => {
    if (selectMode) return;
    navigation.navigate(ROUTES.CollectionDetail, { collectionId });
  }, [selectMode, navigation]);

  const showOwners = useCallback((photo: PhotoEntry, currentItemId: number) => {
    setOwnersFor({ photo, currentItemId });
  }, []);

  const toggleMissingFilter = useCallback(() => {
    setMissingOnly(previous => !previous);
  }, []);

  const removeMissing = useCallback(() => {
    setConfirm(PHOTO_CONFIRM.missing);
  }, []);

  const acceptDelete = useCallback(async () => {
    if (busy || confirm === null) return;
    const refs = confirm === PHOTO_CONFIRM.delete
      ? [...selectedIds].map(key => refsByKey.get(key)).filter((ref): ref is PhotoRef => ref !== undefined)
      : [];
    const uris = confirm === PHOTO_CONFIRM.missing ? missingUris : [];
    if (confirm === PHOTO_CONFIRM.delete ? refs.length === 0 : uris.length === 0) {
      setConfirm(null);
      return;
    }
    setBusy(true);
    try {
      if (confirm === PHOTO_CONFIRM.delete) {
        await itemRepo.removePhotoRefs(refs);
      } else {
        await itemRepo.removePhotos(uris);
      }
      setConfirm(null);
      setMissingOnly(false);
      exitSelectMode();
      clearListItemsCache();
      await refresh();
      await reload();
    } catch (error) {
      logError(ERROR_SCOPE.deletePhotos, error);
      setConfirm(null);
    } finally {
      setBusy(false);
    }
  }, [busy, confirm, selectedIds, refsByKey, missingUris, exitSelectMode, clearListItemsCache, refresh, reload]);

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
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={c.primary} />
        </View>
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
          onRemove={removeMissing}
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
          onDelete={() => setConfirm(PHOTO_CONFIRM.delete)}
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
        onCancel={() => setConfirm(null)}
        onConfirm={() => void acceptDelete()}
      />

      <PhotoOwnersSheet
        ownersFor={ownersFor}
        onClose={() => setOwnersFor(null)}
        onOpenList={openList}
      />

      <PhotoViewer
        photos={viewer?.photos ?? []}
        visible={viewer !== null}
        selectedIndex={viewer?.index ?? 0}
        onClose={() => setViewer(null)}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
