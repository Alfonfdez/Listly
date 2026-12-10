import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useConfig } from '../context/ConfigContext';
import { useApp } from '../context/AppContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { useAmountFormat } from '../hooks/useAmountFormat';
import { useSelectSearchHeader } from '../hooks/useSelectSearchHeader';
import { usePhotoLibrary } from '../hooks/usePhotoLibrary';
import { usePhotoSelection } from '../hooks/usePhotoSelection';
import { itemRepo } from '../database';
import { logError, ERROR_SCOPE } from '../utils/errors';
import { formatBytes } from '../utils/formatBytes';
import {
  backupPercent,
  filterPhotoLibrary,
  groupPhotoGroupsByCollection,
  missingPhotoUris,
  photoRefKey,
  visiblePhotoRefs,
  type PhotoCollectionGroup,
  type PhotoEntry,
  type PhotoGroup,
  type PhotoItem,
  type PhotoRef,
} from '../utils/photoLibrary';
import { contrastInk, ensureContrast, withAlpha } from '../utils/color';
import {
  ALPHA_TINT,
  ALPHA_TRACK,
  ALPHA_TRACK_BORDER,
  BUTTON_BORDER_RADIUS,
  CARD_BORDER_RADIUS,
} from '../components/componentStyles';
import { AMOUNT_FORMATS, MAX_BACKUP_BYTES, ROUTES, type NavigationProp } from '../constants/types';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { TYPE_SCALE } from '../constants/typography';
import ScreenShell from '../components/ScreenShell';
import SearchBar from '../components/SearchBar';
import SelectAllRow from '../components/SelectAllRow';
import SelectionActionBar from '../components/SelectionActionBar';
import SelectionCheck from '../components/SelectionCheck';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import EntityIconBadge from '../components/EntityIconBadge';
import ProgressBar from '../components/ProgressBar';
import PhotoViewer from '../components/PhotoViewer';
import ModalShell from '../components/ModalShell';
import ModalHeader from '../components/ModalHeader';

type PhotoCard = {
  key: string;
  collection: PhotoCollectionGroup | null;
  lists: PhotoGroup[];
};

interface ViewerState {
  photos: string[];
  index: number;
}

export default function PhotosScreen() {
  const navigation = useNavigation<NavigationProp<'Photos'>>();
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();
  const { amountFormat } = useAmountFormat();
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
  const [confirm, setConfirm] = useState<'delete' | 'missing' | null>(null);
  const [busy, setBusy] = useState(false);
  const [ownersFor, setOwnersFor] = useState<{ photo: PhotoEntry; currentItemId: number } | null>(null);

  const amount = amountFormat === AMOUNT_FORMATS.comma ? AMOUNT_FORMATS.comma : AMOUNT_FORMATS.plain;
  const sizeText = useCallback((bytes: number) => formatBytes(bytes, amount), [amount]);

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
  const cards = useMemo<PhotoCard[]>(() => {
    const result: PhotoCard[] = bands.collections.map(band => ({
      key: `collection-${band.id}`,
      collection: band,
      lists: band.lists,
    }));
    if (bands.standalone.length > 0) {
      result.push({ key: 'standalone', collection: null, lists: bands.standalone });
    }
    return result;
  }, [bands]);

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

  const openViewer = (item: PhotoItem, index: number) => {
    if (item.photos[index]?.missing) return;
    setViewer({ photos: item.photos.map(photo => photo.uri), index });
  };

  const onPhotoPress = (item: PhotoItem, photo: PhotoEntry, index: number) => {
    if (photo.missing) return;
    if (selectMode) toggleItem(photoRefKey({ itemId: item.id, uri: photo.uri }));
    else openViewer(item, index);
  };

  const openList = (listId: number) => {
    if (selectMode) return;
    navigation.navigate(ROUTES.ListDetail, { listId });
  };

  const openCollection = (collectionId: number) => {
    if (selectMode) return;
    navigation.navigate(ROUTES.CollectionDetail, { collectionId });
  };

  const acceptDelete = useCallback(async () => {
    if (busy || confirm === null) return;
    const refs = confirm === 'delete'
      ? [...selectedIds].map(key => refsByKey.get(key)).filter((ref): ref is PhotoRef => ref !== undefined)
      : [];
    const uris = confirm === 'missing' ? missingUris : [];
    if (confirm === 'delete' ? refs.length === 0 : uris.length === 0) {
      setConfirm(null);
      return;
    }
    setBusy(true);
    try {
      if (confirm === 'delete') {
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

  const percent = backupPercent(summary?.backupEstimate ?? 0);
  // Keep a tiny visible sliver: a real photo library is far below 1% of 100 MB.
  const fillPercent = photoCount > 0 ? Math.max(1, percent) : 0;
  const barColor = ensureContrast(
    percent >= 95 ? c.red : percent >= 80 ? c.warning : c.primary,
    c.surface,
  );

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
      <View
        testID="photos-summary"
        style={[styles.summary, { backgroundColor: c.surface, borderColor: c.border }]}
      >
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryTitle, { color: c.text, fontSize: fs(TYPE_SCALE.subtitle) }]}>
            {labels.photos_count(photoCount)}
          </Text>
          <Text style={[styles.summarySize, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.body) }]}>
            {sizeText(summary?.bytes ?? 0)}
          </Text>
        </View>

        <View style={styles.bar}>
          <ProgressBar
            trackTestID="photos-backup-track"
            fillTestID="photos-backup-fill"
            percent={fillPercent}
            barColor={barColor}
            trackBackground={withAlpha(c.textSecondary, ALPHA_TRACK)}
            trackBorder={withAlpha(c.textSecondary, ALPHA_TRACK_BORDER)}
          />
        </View>
        <Text style={[styles.caption, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
          {labels.photos_backup_estimate(sizeText(summary?.backupEstimate ?? 0), sizeText(MAX_BACKUP_BYTES))}
        </Text>

        {summary && summary.unlinkedBytes > 0 ? (
          <Text style={[styles.unlinked, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
            {labels.photos_unlinked(sizeText(summary.unlinkedBytes))}
          </Text>
        ) : null}
      </View>

      {missingCount > 0 ? (
        <View
          testID="photos-missing-card"
          style={[
            styles.missingCard,
            {
              backgroundColor: withAlpha(c.warning, ALPHA_TINT),
              borderColor: c.warning,
            },
          ]}
        >
          <View style={styles.missingHeader}>
            <Ionicons name={ICONS.warning} size={ICON_SIZES.lg} color={c.warning} />
            <View style={styles.missingHeadingText}>
              <Text style={[styles.missingTitle, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}>
                {labels.photos_missing_count(missingCount)}
              </Text>
              <Text style={[styles.missingMessage, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
                {labels.photos_missing_message}
              </Text>
            </View>
          </View>
          <View style={styles.missingActions}>
            <TouchableOpacity
              testID="photos-missing-toggle"
              onPress={() => setMissingOnly(previous => !previous)}
              style={[
                styles.missingButton,
                {
                  borderColor: missingOnly ? c.warning : c.border,
                  backgroundColor: missingOnly ? withAlpha(c.warning, ALPHA_TINT) : c.surface,
                },
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: missingOnly }}
              accessibilityLabel={missingOnly ? labels.photos_show_all : labels.photos_show_missing}
            >
              <Text style={[styles.missingButtonText, { color: missingOnly ? c.warning : c.text, fontSize: fs(TYPE_SCALE.caption) }]}>
                {missingOnly ? labels.photos_show_all : labels.photos_show_missing}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              testID="photos-remove-missing"
              onPress={() => setConfirm('missing')}
              style={[
                styles.missingButton,
                {
                  borderColor: c.red,
                  backgroundColor: withAlpha(c.red, ALPHA_TINT),
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel={labels.photos_remove_missing}
            >
              <Text style={[styles.missingButtonText, { color: c.red, fontSize: fs(TYPE_SCALE.caption) }]}>
                {labels.photos_remove_missing}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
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

  const listHeader = (
    <>
      {header}
      {selectMode && visibleKeys.length > 0 ? (
        <SelectAllRow
          allSelected={allSelected(visibleKeys)}
          countLabel={labels.photos_count(visibleKeys.length)}
          selectAllLabel={labels.photos_select_all}
          deselectAllLabel={labels.photos_deselect_all}
          onToggle={() => toggleSelectAll(visibleKeys)}
        />
      ) : null}
    </>
  );

  const renderItemCard = (group: PhotoGroup, item: PhotoItem) => (
    <View
      key={item.id}
      testID={`photos-item-${item.id}`}
      style={[styles.itemCard, { backgroundColor: c.background, borderColor: c.border }]}
    >
      <Pressable
        onPress={() => openList(group.id)}
        disabled={selectMode}
        accessibilityRole="button"
        accessibilityLabel={item.name}
        style={styles.itemHeader}
      >
        <Text
          numberOfLines={1}
          style={[styles.itemName, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}
        >
          {item.name}
        </Text>
        <Text style={[styles.itemMeta, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
          {labels.photos_section_count(
            item.photos.filter(photo => !photo.missing).length,
            sizeText(item.bytes),
          )}
        </Text>
      </Pressable>

      <View style={styles.photoRow}>
        {item.photos.map((photo, index) => {
          const refKey = photoRefKey({ itemId: item.id, uri: photo.uri });
          const selected = selectedIds.has(refKey);
          const others = photo.owners.filter(owner => owner.itemId !== item.id);
          const sharedCaption = others.length === 0
            ? null
            : others.length === 1
              ? labels.photos_also_in(others[0].itemName)
              : labels.photos_also_in_count(others.length);
          return (
            <View key={`${photo.uri}-${index}`} style={styles.photoCell}>
              <Pressable
                testID={`photos-thumb-${item.id}-${index}`}
                onPress={() => onPhotoPress(item, photo, index)}
                disabled={photo.missing}
                style={[
                  styles.photoTile,
                  {
                    borderColor: photo.missing ? c.warning : c.border,
                    backgroundColor: c.surface,
                  },
                ]}
                accessibilityRole="imagebutton"
                accessibilityLabel={
                  photo.missing
                    ? labels.photos_missing_photo
                    : [labels.photos_photo_label(sizeText(photo.bytes)), sharedCaption]
                      .filter(Boolean)
                      .join(', ')
                }
                accessibilityState={selectMode && !photo.missing ? { selected } : undefined}
              >
                {photo.missing ? (
                  <Ionicons name={ICONS.alertCircle} size={ICON_SIZES.lg} color={c.warning} />
                ) : (
                  <Image source={{ uri: photo.uri }} style={styles.photoImage} />
                )}
                {photo.sharedWith > 1 ? (
                  <View style={[styles.sharedBadge, { backgroundColor: c.primary }]}>
                    <Text style={[styles.sharedText, { color: contrastInk(c.primary), fontSize: fs(TYPE_SCALE.micro) }]}>
                      {photo.sharedWith}
                    </Text>
                  </View>
                ) : null}
                {selectMode && !photo.missing ? (
                  <View style={styles.checkOverlay}>
                    <SelectionCheck selected={selected} />
                  </View>
                ) : null}
              </Pressable>
              <Text
                numberOfLines={2}
                style={[styles.photoSize, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.micro) }]}
              >
                {photo.missing ? labels.photos_missing_photo : sizeText(photo.bytes)}
              </Text>
              {sharedCaption ? (
                <TouchableOpacity
                  testID={`photos-owners-${item.id}-${index}`}
                  onPress={() => setOwnersFor({ photo, currentItemId: item.id })}
                  accessibilityRole="button"
                  accessibilityLabel={sharedCaption}
                >
                  <Text
                    numberOfLines={2}
                    style={[styles.photoShared, { color: c.primary, fontSize: fs(TYPE_SCALE.micro) }]}
                  >
                    {sharedCaption}
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>
          );
        })}
      </View>
    </View>
  );

  const renderCard = ({ item: card }: { item: PhotoCard }) => {
    const band = card.collection;
    const lists = card.lists.map(group => (
      <View key={group.id} testID={`photos-list-${group.id}`}>
        <Pressable
          testID={`photos-list-header-${group.id}`}
          onPress={() => openList(group.id)}
          disabled={selectMode}
          accessibilityRole="button"
          accessibilityLabel={group.name}
          style={styles.listRow}
        >
          <EntityIconBadge icon={group.icon} color={group.color} size={24} iconSize={14} />
          <View style={styles.sectionInfo}>
            <Text
              numberOfLines={1}
              style={[styles.sectionName, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]}
            >
              {group.name}
            </Text>
            <Text style={[styles.sectionMeta, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
              {labels.photos_section_count(group.photoCount, sizeText(group.bytes))}
            </Text>
          </View>
        </Pressable>
        {group.items.map(item => renderItemCard(group, item))}
      </View>
    ));

    if (!band) {
      return (
        <View>
          {bands.collections.length > 0 ? (
            <Text style={[styles.standaloneHeader, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
              {labels.photos_no_collection}
            </Text>
          ) : null}
          <View
            testID="photos-card-standalone"
            style={[
              styles.collectionCard,
              bands.collections.length > 0 ? styles.standaloneCard : null,
              { backgroundColor: c.surface, borderColor: c.border },
            ]}
          >
            {lists}
          </View>
        </View>
      );
    }

    return (
      <View
        testID={`photos-collection-card-${band.id}`}
        style={[
          styles.collectionCard,
          { backgroundColor: c.surface, borderColor: c.border, borderLeftColor: band.color },
        ]}
      >
        <Pressable
          testID={`photos-collection-${band.id}`}
          onPress={() => openCollection(band.id)}
          disabled={selectMode}
          accessibilityRole="button"
          accessibilityLabel={band.name}
          style={[styles.collectionHeader, { borderBottomColor: c.border }]}
        >
          <EntityIconBadge icon={band.icon} color={band.color} size={30} iconSize={16} />
          <View style={styles.sectionInfo}>
            <Text
              numberOfLines={1}
              style={[styles.collectionName, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}
            >
              {band.name}
            </Text>
            <Text style={[styles.sectionMeta, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
              {labels.photos_section_count(band.photoCount, sizeText(band.bytes))}
            </Text>
          </View>
          <Ionicons name={ICONS.chevronForward} size={ICON_SIZES.sm} color={c.textSecondary} />
        </Pressable>
        {lists}
      </View>
    );
  };

  return (
    <ScreenShell>
      <FlatList
        testID="photos-list"
        data={cards}
        keyExtractor={card => card.key}
        ListHeaderComponent={listHeader}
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
          onDelete={() => setConfirm('delete')}
          onCancel={exitSelectMode}
          deleteAccessibilityLabel={labels.select_delete}
        />
      ) : null}

      <ConfirmModal
        visible={confirm !== null}
        title={
          confirm === 'delete'
            ? labels.photos_delete_title(selectedIds.size)
            : labels.photos_remove_missing_title(missingUris.length)
        }
        message={confirm === 'delete' ? labels.photos_delete_message : labels.photos_remove_missing_message}
        cancelLabel={labels.common_cancel}
        confirmLabel={confirm === 'delete' ? labels.select_delete : labels.photos_remove_missing}
        destructive
        busy={busy}
        onCancel={() => setConfirm(null)}
        onConfirm={() => void acceptDelete()}
      />

      <ModalShell
        visible={ownersFor !== null}
        onClose={() => setOwnersFor(null)}
        maxHeight="70%"
      >
        <ModalHeader icon={ICONS.images} title={labels.photos_used_in} />
        <ScrollView style={styles.ownerList} contentContainerStyle={styles.ownerListContent}>
          {ownersFor?.photo.owners.map(owner => (
            <TouchableOpacity
              key={`${owner.listId}:${owner.itemId}`}
              onPress={() => {
                setOwnersFor(null);
                openList(owner.listId);
              }}
              style={[
                styles.ownerRow,
                { borderColor: owner.itemId === ownersFor.currentItemId ? c.primary : c.border },
              ]}
              accessibilityRole="button"
              accessibilityLabel={`${owner.listName}, ${owner.itemName}`}
            >
              <View style={styles.ownerText}>
                <Text
                  numberOfLines={1}
                  style={[styles.ownerItem, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]}
                >
                  {owner.itemName}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[styles.ownerListName, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}
                >
                  {owner.listName}
                </Text>
              </View>
              <Ionicons name={ICONS.chevronForward} size={ICON_SIZES.sm} color={c.textSecondary} />
            </TouchableOpacity>
          ))}
        </ScrollView>
        <TouchableOpacity
          onPress={() => setOwnersFor(null)}
          style={[styles.ownerClose, { borderColor: c.border }]}
          accessibilityRole="button"
          accessibilityLabel={labels.common_close}
        >
          <Text style={[styles.ownerCloseText, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]}>
            {labels.common_close}
          </Text>
        </TouchableOpacity>
      </ModalShell>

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
    paddingBottom: 24,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  summary: {
    borderWidth: 1,
    borderRadius: CARD_BORDER_RADIUS,
    padding: 16,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  summaryTitle: {
    fontWeight: '700',
    flexShrink: 1,
  },
  summarySize: {
    fontWeight: '600',
  },
  bar: {
    marginTop: 12,
  },
  caption: {
    marginTop: 6,
  },
  missingCard: {
    borderWidth: 1,
    borderRadius: CARD_BORDER_RADIUS,
    padding: 14,
    marginBottom: 16,
    gap: 10,
  },
  missingHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  missingHeadingText: {
    flex: 1,
    gap: 2,
  },
  missingTitle: {
    fontWeight: '700',
  },
  missingMessage: {
    fontWeight: '500',
  },
  missingActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  missingButton: {
    flexGrow: 1,
    flexBasis: 140,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  missingButtonText: {
    fontWeight: '600',
    textAlign: 'center',
  },
  ownerList: {
    marginTop: 12,
  },
  ownerListContent: {
    gap: 8,
  },
  ownerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  ownerText: {
    flex: 1,
    gap: 1,
  },
  ownerItem: {
    fontWeight: '600',
  },
  ownerListName: {
    fontWeight: '500',
  },
  ownerClose: {
    marginTop: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingVertical: 10,
  },
  ownerCloseText: {
    fontWeight: '600',
  },
  unlinked: {
    marginTop: 8,
  },
  collectionCard: {
    marginHorizontal: 16,
    marginTop: 16,
    borderWidth: 1,
    borderLeftWidth: 4,
    borderRadius: 16,
    paddingBottom: 6,
  },
  standaloneCard: {
    marginTop: 6,
  },
  collectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderBottomWidth: 1,
  },
  collectionName: {
    fontWeight: '700',
    flexShrink: 1,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 4,
  },
  standaloneHeader: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 0,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  sectionInfo: {
    flex: 1,
    gap: 2,
  },
  sectionName: {
    fontWeight: '600',
  },
  sectionMeta: {
    fontWeight: '500',
  },
  itemCard: {
    borderWidth: 1,
    borderRadius: CARD_BORDER_RADIUS,
    padding: 12,
    marginHorizontal: 8,
    marginBottom: 8,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  itemName: {
    flex: 1,
    fontWeight: '600',
  },
  itemMeta: {
    flexShrink: 1,
    textAlign: 'right',
    fontWeight: '500',
  },
  photoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  photoCell: {
    alignItems: 'center',
    gap: 4,
    maxWidth: 96,
  },
  photoTile: {
    width: 56,
    height: 56,
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  checkOverlay: {
    position: 'absolute',
    top: 4,
    right: 4,
  },
  sharedBadge: {
    position: 'absolute',
    right: 3,
    bottom: 3,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  sharedText: {
    fontWeight: '700',
  },
  photoSize: {
    textAlign: 'center',
    fontWeight: '500',
  },
  photoShared: {
    textAlign: 'center',
    fontWeight: '600',
  },
  empty: {
    flex: 1,
    minHeight: 260,
  },
});
