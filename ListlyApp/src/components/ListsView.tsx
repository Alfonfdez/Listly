import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View, useWindowDimensions, type ScrollView } from 'react-native';
import Animated, { useAnimatedRef } from 'react-native-reanimated';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Sortable, { type SortableGridRenderItem } from 'react-native-sortables';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import type { CollectionWithCounts, ListWithCounts } from '../database/types';
import { useLabels } from '../hooks/useLabels';
import { useListsViewData } from '../hooks/useListsViewData';
import { useListsSelection } from '../hooks/useListsSelection';
import { useListsDrag } from '../hooks/useListsDrag';
import { useFrozenKey } from '../hooks/useFrozenKey';
import { shouldShowPinHint } from '../utils/pinDrop';
import { LIST_VIEW_MODES, LIST_LAYOUTS, AUTO_SCROLL_ACTIVATION_OFFSET, AUTO_SCROLL_MAX_VELOCITY, type NavigationProp, type ListViewMode, type ListLayout } from '../constants/types';
import { ICONS } from '../constants/icons';
import SearchBar from './SearchBar';
import EmptyState from './EmptyState';
import EntityTile from './EntityTile';
import Fab from './Fab';
import AddChooserModal from './AddChooserModal';
import SelectionActionBar from './SelectionActionBar';
import ConfirmModal from './ConfirmModal';
import SectionTitle from './SectionTitle';
import RemoveFromCollectionTarget from './RemoveFromCollectionTarget';
import { GRID_GAP, WIDE_BREAKPOINT, MEDIUM_BREAKPOINT, ZONE_MIN_ACTIVATION_DISTANCE, LIST_BOTTOM_FAB_PADDING } from './componentStyles';

export type { ListViewMode };
export type ListsViewVariant = ListLayout;

function columnCount(width: number): number {
  if (width >= WIDE_BREAKPOINT) return 4;
  if (width >= MEDIUM_BREAKPOINT) return 3;
  return 2;
}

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
}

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
}: Props) {
  const navigation = useNavigation<NavigationProp<'Home'>>();
  const { lists, collections, listsByCollectionId, baseLists, itemsByListId, lockedListIds, loading, refresh } = useApp();
  const { activeColors: c } = useConfig();
  const labels = useLabels();
  const [chooserVisible, setChooserVisible] = useState(false);
  // Animated ref shared by the collections/lists grids so a dragged item can
  // auto-scroll this screen's scroll container near its edges.
  const scrollRef = useAnimatedRef<ScrollView>();

  const { width } = useWindowDimensions();
  const isGrid = variant === LIST_LAYOUTS.grid;
  const isCollectionsGrid = collectionsVariant === LIST_LAYOUTS.grid;
  const columns = columnCount(width);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  const { filteredLists, displayCollections, handleCollectionsDragEnd, moveCollectionBy } = useListsViewData({
    mode,
    collectionId,
    query,
    lists,
    collections,
    listsByCollectionId,
    baseLists,
    itemsByListId,
    refresh,
  });

  const inCollectionDetail = mode === LIST_VIEW_MODES.collection;

  const {
    displayLists,
    handleDragEnd,
    isDragging,
    draggingId,
    hoverCollectionId,
    removeTargetActive,
    removeHover,
    handleListsDragStart,
    handleCollectionsDragStart,
    handleListMove,
    handleActiveItemDropped,
    resetDragState,
    handleZoneEnter,
    handleZoneLeave,
    handleZoneDrop,
    handleRemoveZoneEnter,
    handleRemoveZoneLeave,
    handleRemoveZoneDrop,
  } = useListsDrag({ refresh, inCollectionDetail, filteredLists });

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

  const handleTilePress = useCallback(
    (item: ListWithCounts) => {
      if (selectMode) {
        onToggleItem(item.id);
      } else {
        navigation.navigate('ListDetail', { listId: item.id });
      }
    },
    [selectMode, onToggleItem, navigation],
  );

  const handleCollectionPress = useCallback(
    (collection: CollectionWithCounts) => {
      if (selectMode) {
        onToggleCollection(collection.id);
      } else {
        navigation.navigate('CollectionDetail', { collectionId: collection.id });
      }
    },
    [selectMode, onToggleCollection, navigation],
  );

  // Screen-reader reordering needs the sorted position of each tile to know
  // which actions to expose; the maps avoid an O(n) find per tile render.
  const searching = searchActive && query.trim().length > 0;
  const canReorderLists = !selectMode && !searching && displayLists.length > 1;
  const canReorderCollections = !selectMode && !searching && displayCollections.length > 1;
  const listIndexById = useMemo(
    () => new Map(displayLists.map((list, index) => [list.id, index])),
    [displayLists],
  );
  const collectionIndexById = useMemo(
    () => new Map(displayCollections.map((collection, index) => [collection.id, index])),
    [displayCollections],
  );
  const collectionMoveActions = useCallback(
    (id: number) => {
      const index = collectionIndexById.get(id);
      if (!canReorderCollections || index === undefined) return undefined;
      return {
        up: index > 0 ? () => moveCollectionBy(id, -1) : undefined,
        down: index < displayCollections.length - 1 ? () => moveCollectionBy(id, 1) : undefined,
      };
    },
    [canReorderCollections, collectionIndexById, displayCollections.length, moveCollectionBy],
  );

  const renderItem = useCallback<SortableGridRenderItem<ListWithCounts>>(
    ({ item }) => {
      const listIndex = listIndexById.get(item.id);
      const moveActions = canReorderLists && listIndex !== undefined
        ? {
          up: listIndex > 0 ? () => handleListMove(item.id, -1) : undefined,
          down: listIndex < displayLists.length - 1 ? () => handleListMove(item.id, 1) : undefined,
        }
        : undefined;
      const collection =
        mode === LIST_VIEW_MODES.lists && item.collection_id != null
          ? collections.find(col => col.id === item.collection_id)
          : undefined;
      // While dragging a NON-pinned list, tint the pinned block as a hint that
      // dropping there pins it (spec 021 §5, A2).
      const pinZoneHint = shouldShowPinHint(item, { isDragging, draggingId, items: displayLists });
      return (
        <EntityTile
          entity={{
            id: item.id,
            kind: 'list',
            name: item.name,
            color: item.color,
            icon: item.icon,
            pinned: item.pinned,
            completed: item.completed,
            total: item.total,
            locked: lockedListIds.has(item.id),
            listKind: item.kind,
            collection,
          }}
          layout={isGrid ? 'card' : 'row'}
          selectMode={selectMode}
          selected={selectedIds.has(item.id)}
          onPress={() => handleTilePress(item)}
          reserveCollectionLine={mode === LIST_VIEW_MODES.lists}
          pinZoneHint={pinZoneHint}
          moveActions={moveActions}
        />
      );
    },
    [
      isGrid,
      selectMode,
      selectedIds,
      handleTilePress,
      mode,
      collections,
      lockedListIds,
      isDragging,
      draggingId,
      displayLists,
      canReorderLists,
      listIndexById,
      handleListMove,
    ],
  );

  const renderCollection = useCallback<SortableGridRenderItem<CollectionWithCounts>>(
    ({ item }) => (
      <Sortable.BaseZone
        minActivationDistance={ZONE_MIN_ACTIVATION_DISTANCE}
        onItemEnter={() => handleZoneEnter(item.id)}
        onItemLeave={handleZoneLeave}
        onItemDrop={() => handleZoneDrop(item.id)}
      >
        <EntityTile
          entity={{
            id: item.id,
            kind: 'collection',
            name: item.name,
            color: item.color,
            icon: item.icon,
            pinned: item.pinned,
            completed: item.completed,
            total: item.total,
          }}
          layout={isCollectionsGrid ? 'card' : 'row'}
          selectMode={selectMode}
          selected={selectedCollectionIds.has(item.id)}
          onPress={() => handleCollectionPress(item)}
          dropTarget={hoverCollectionId === item.id}
          moveActions={collectionMoveActions(item.id)}
        />
      </Sortable.BaseZone>
    ),
    [
      isCollectionsGrid,
      selectMode,
      selectedCollectionIds,
      handleCollectionPress,
      handleZoneEnter,
      handleZoneLeave,
      handleZoneDrop,
      hoverCollectionId,
      collectionMoveActions,
    ],
  );

  // Remount the sortable grids whenever the item **sequence** changes so they
  // re-measure cleanly. The key is derived from the ordered ids (not the sorted
  // set), because a pin/unpin reorders items without changing the set — a
  // set-based key left the grid at stale measured positions and pinned cards
  // overlapped the others. Keys are frozen while a drag is active (see helper).
  // The hooks run before any early return (Rules of Hooks).
  const listsKey = useFrozenKey(displayLists.map(item => item.id).join('-'), isDragging);
  const collectionsKey = useFrozenKey(displayCollections.map(item => item.id).join('-'), isDragging);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={c.primary} />
      </View>
    );
  }

  const inHome = mode === LIST_VIEW_MODES.home;
  const inCollections = mode === LIST_VIEW_MODES.collections;
  const showCollectionsSection = (inHome || inCollections) && displayCollections.length > 0;
  const showListsSection = mode !== LIST_VIEW_MODES.collections && displayLists.length > 0;
  const hasContent = showCollectionsSection || showListsSection;

  const renderEmpty = () => {
    if (searching) {
      return <EmptyState icon="search-outline" message={labels.home_no_results} />;
    }
    if (mode === LIST_VIEW_MODES.collection) {
      return (
        <EmptyState
          icon={ICONS.collection}
          message={labels.collection_empty}
          hint={labels.collection_empty_hint}
        />
      );
    }
    if (mode === LIST_VIEW_MODES.collections) {
      return (
        <EmptyState
          icon={ICONS.collection}
          message={labels.collections_empty}
          hint={labels.collections_empty_hint}
        />
      );
    }
    if (mode === LIST_VIEW_MODES.home) {
      return (
        <EmptyState
          icon="home-outline"
          message={labels.home_empty_all}
          hint={labels.home_empty_all_hint}
        />
      );
    }
    return <EmptyState icon={ICONS.list} message={labels.home_empty} hint={labels.home_empty_hint} />;
  };

  const sortEnabled = !selectMode && !searching && displayLists.length > (inHome || inCollectionDetail ? 0 : 1);

  return (
    <>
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

        <Sortable.MultiZoneProvider>
          {hasContent ? (
            <Animated.ScrollView
              ref={scrollRef}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              onScrollBeginDrag={resetDragState}
            >
              {inHome && displayCollections.length > 0 && (
                <SectionTitle icon={ICONS.collection} label={labels.collection_section_title} />
              )}
              {showCollectionsSection && (
                <Sortable.Grid
                  key={(isCollectionsGrid ? `collections-${columns}` : 'collections-list') + `-${collectionsKey}`}
                  data={displayCollections}
                  renderItem={renderCollection}
                  keyExtractor={item => String(item.id)}
                  columns={isCollectionsGrid ? columns : 1}
                  sortEnabled={!selectMode && !searching && displayCollections.length > 1}
                  columnGap={isCollectionsGrid ? GRID_GAP : 0}
                  rowGap={isCollectionsGrid ? GRID_GAP : 10}
                  scrollableRef={scrollRef}
                  autoScrollDirection="vertical"
                  autoScrollActivationOffset={AUTO_SCROLL_ACTIVATION_OFFSET}
                  autoScrollMaxVelocity={AUTO_SCROLL_MAX_VELOCITY}
                  onDragEnd={handleCollectionsDragEnd}
                  onDragStart={handleCollectionsDragStart}
                />
              )}
              {inHome && displayLists.length > 0 && (
                <SectionTitle icon={ICONS.list} label={labels.home_section_lists} />
              )}
              {showListsSection && (
                <Sortable.Grid
                  key={(isGrid ? `grid-${columns}` : LIST_LAYOUTS.list) + `-${listsKey}`}
                  data={displayLists}
                  renderItem={renderItem}
                  keyExtractor={item => String(item.id)}
                  columns={isGrid ? columns : 1}
                  sortEnabled={sortEnabled}
                  columnGap={isGrid ? GRID_GAP : 0}
                  rowGap={isGrid ? GRID_GAP : 10}
                  scrollableRef={scrollRef}
                  autoScrollDirection="vertical"
                  autoScrollActivationOffset={AUTO_SCROLL_ACTIVATION_OFFSET}
                  autoScrollMaxVelocity={AUTO_SCROLL_MAX_VELOCITY}
                  onDragEnd={handleDragEnd}
                  onDragStart={handleListsDragStart}
                  onActiveItemDropped={handleActiveItemDropped}
                />
              )}
            </Animated.ScrollView>
          ) : (
            renderEmpty()
          )}

          {inCollectionDetail && (
            <RemoveFromCollectionTarget
              active={removeTargetActive}
              hover={removeHover}
              onItemEnter={handleRemoveZoneEnter}
              onItemLeave={handleRemoveZoneLeave}
              onItemDrop={handleRemoveZoneDrop}
              label={labels.collection_remove_label}
              hint={labels.collection_remove_hint}
            />
          )}
        </Sortable.MultiZoneProvider>

        {!selectMode ? (
          <Fab
            onPress={() => {
              if (inHome) {
                setChooserVisible(true);
              } else if (mode === LIST_VIEW_MODES.collection) {
                navigation.navigate('CreateList', { collectionId });
              } else if (mode === LIST_VIEW_MODES.collections) {
                navigation.navigate('CreateCollection');
              } else {
                navigation.navigate('CreateList');
              }
            }}
            accessibilityLabel={inCollections ? labels.home_add_collection_fab : labels.home_add}
          />
        ) : (
          <SelectionActionBar
            selectedCount={selectedCount}
            countLabel={labels.select_selected(selectedCount)}
            deleteLabel={labels.select_delete}
            cancelLabel={labels.common_cancel}
            onDelete={onOpenDeleteConfirm}
            onCancel={onExitSelectMode}
            deleteAccessibilityLabel={labels.select_delete}
            cancelAccessibilityLabel={labels.select_exit_mode}
            onPin={handlePinPress}
            pinLabel={allSelectedPinned ? labels.select_unpin : labels.select_pin}
            pinIcon={allSelectedPinned ? 'star-outline' : 'star'}
            pinAccessibilityLabel={allSelectedPinned ? labels.select_unpin : labels.select_pin}
          />
        )}
      </View>

      <AddChooserModal
        visible={chooserVisible}
        onClose={() => setChooserVisible(false)}
        onAddList={() => {
          setChooserVisible(false);
          navigation.navigate('CreateList');
        }}
        onAddCollection={() => {
          setChooserVisible(false);
          navigation.navigate('CreateCollection');
        }}
      />

      <ConfirmModal
        visible={deleteConfirmVisible}
        title={labels.select_delete_lists_confirm(selectedCount)}
        message={labels.select_delete_lists_message}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.select_delete}
        onCancel={onCancelDeleteConfirm}
        onConfirm={onConfirmDelete}
        destructive
      />
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: LIST_BOTTOM_FAB_PADDING,
    gap: 12,
  },
});
