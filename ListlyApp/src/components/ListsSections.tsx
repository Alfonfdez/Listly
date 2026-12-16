import { useCallback, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, type ScrollView } from 'react-native';
import Animated, { useAnimatedRef } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import Sortable, {
  type SortableGridDragEndParams,
  type SortableGridRenderItem,
} from 'react-native-sortables';
import type { CollectionWithCounts, ListWithCounts } from '../database/types';
import { useLabels } from '../hooks/useLabels';
import { useFrozenKey } from '../hooks/useFrozenKey';
import type { ListsDragHandlers } from '../hooks/useListsDrag';
import { shouldShowPinHint } from '../utils/pinDrop';
import { moveActionsForIndex } from '../utils/listsSection';
import {
  LIST_VIEW_MODES,
  LIST_LAYOUTS,
  ROUTES,
  AUTO_SCROLL_ACTIVATION_OFFSET,
  AUTO_SCROLL_MAX_VELOCITY,
  type NavigationProp,
  type ListViewMode,
  type ListLayout,
} from '../constants/types';
import { ICONS } from '../constants/icons';
import SectionTitle from './SectionTitle';
import RemoveFromCollectionTarget from './RemoveFromCollectionTarget';
import ListsEmptyState from './ListsEmptyState';
import { CollectionSectionTile, ListSectionTile } from './ListsSectionTiles';
import {
  GRID_GAP,
  LIST_ROW_GAP,
  WIDE_BREAKPOINT,
  MEDIUM_BREAKPOINT,
  LIST_BOTTOM_FAB_PADDING,
} from './componentStyles';

function columnCount(width: number): number {
  if (width >= WIDE_BREAKPOINT) return 4;
  if (width >= MEDIUM_BREAKPOINT) return 3;
  return 2;
}

interface Props {
  mode: ListViewMode;
  variant: ListLayout;
  collectionsVariant: ListLayout;
  searching: boolean;
  selectMode: boolean;
  selectedIds: ReadonlySet<number>;
  selectedCollectionIds: ReadonlySet<number>;
  onToggleItem: (id: number) => void;
  onToggleCollection: (id: number) => void;
  displayCollections: CollectionWithCounts[];
  collections: CollectionWithCounts[];
  lockedListIds: ReadonlySet<number>;
  moveCollectionBy: (id: number, delta: -1 | 1) => void;
  handleCollectionsDragEnd: (params: SortableGridDragEndParams<CollectionWithCounts>) => void;
  drag: ListsDragHandlers;
}

/**
 * The sortable collections/lists grids, their section titles, the empty state
 * and the remove-from-collection drop target. Persistence stays in the hooks;
 * this component only turns data + drag state into tiles.
 */
export default function ListsSections({
  mode,
  variant,
  collectionsVariant,
  searching,
  selectMode,
  selectedIds,
  selectedCollectionIds,
  onToggleItem,
  onToggleCollection,
  displayCollections,
  collections,
  lockedListIds,
  moveCollectionBy,
  handleCollectionsDragEnd,
  drag,
}: Props) {
  const navigation = useNavigation<NavigationProp<'Home'>>();
  const labels = useLabels();
  const scrollRef = useAnimatedRef<ScrollView>();
  const { width } = useWindowDimensions();
  const {
    displayLists,
    isDragging,
    draggingId,
    hoverCollectionId,
    removeTargetActive,
    removeHover,
    handleDragEnd,
    handleListsDragStart,
    handleCollectionsDragStart,
    handleListMove,
    handleActiveItemDropped,
    handleZoneEnter,
    handleZoneLeave,
    handleZoneDrop,
    handleRemoveZoneEnter,
    handleRemoveZoneLeave,
    handleRemoveZoneDrop,
    resetDragState,
  } = drag;

  const isGrid = variant === LIST_LAYOUTS.grid;
  const isCollectionsGrid = collectionsVariant === LIST_LAYOUTS.grid;
  const columns = columnCount(width);

  const inHome = mode === LIST_VIEW_MODES.home;
  const inCollectionDetail = mode === LIST_VIEW_MODES.collection;
  const showCollectionsSection =
    (inHome || mode === LIST_VIEW_MODES.collections) && displayCollections.length > 0;
  const showListsSection = mode !== LIST_VIEW_MODES.collections && displayLists.length > 0;
  const hasContent = showCollectionsSection || showListsSection;

  const canReorderLists = !selectMode && !searching && displayLists.length > 1;
  const canReorderCollections = !selectMode && !searching && displayCollections.length > 1;
  const sortEnabled =
    !selectMode && !searching && displayLists.length > (inHome || inCollectionDetail ? 0 : 1);

  // Remount the sortable grids whenever the item **sequence** changes so they
  // re-measure cleanly. The key is derived from the ordered ids (not the sorted
  // set), because a pin/unpin reorders items without changing the set — a
  // set-based key left the grid at stale measured positions and pinned cards
  // overlapped the others. Keys are frozen while a drag is active.
  const listsKey = useFrozenKey(displayLists.map(item => item.id).join('-'), isDragging);
  const collectionsKey = useFrozenKey(
    displayCollections.map(item => item.id).join('-'),
    isDragging,
  );

  const handleTilePress = useCallback(
    (item: ListWithCounts) => {
      if (selectMode) {
        onToggleItem(item.id);
      } else {
        navigation.navigate(ROUTES.ListDetail, { listId: item.id });
      }
    },
    [selectMode, onToggleItem, navigation],
  );

  const handleCollectionPress = useCallback(
    (collection: CollectionWithCounts) => {
      if (selectMode) {
        onToggleCollection(collection.id);
      } else {
        navigation.navigate(ROUTES.CollectionDetail, { collectionId: collection.id });
      }
    },
    [selectMode, onToggleCollection, navigation],
  );

  // Screen-reader reordering needs the sorted position of each tile to know
  // which actions to expose; the maps avoid an O(n) find per tile render.
  const listIndexById = useMemo(
    () => new Map(displayLists.map((list, index) => [list.id, index])),
    [displayLists],
  );
  const collectionIndexById = useMemo(
    () => new Map(displayCollections.map((collection, index) => [collection.id, index])),
    [displayCollections],
  );
  const collectionMoveActions = useCallback(
    (id: number) => moveActionsForIndex(
      collectionIndexById.get(id),
      displayCollections.length,
      canReorderCollections,
      delta => moveCollectionBy(id, delta),
    ),
    [canReorderCollections, collectionIndexById, displayCollections.length, moveCollectionBy],
  );

  const renderItem = useCallback<SortableGridRenderItem<ListWithCounts>>(
    ({ item }) => {
      const collection =
        mode === LIST_VIEW_MODES.lists && item.collection_id != null
          ? collections.find(col => col.id === item.collection_id)
          : undefined;
      // While dragging a NON-pinned list, tint the pinned block as a hint that
      // dropping there pins it (spec 021 §5, A2).
      const pinZoneHint = shouldShowPinHint(item, {
        isDragging,
        draggingId,
        items: displayLists,
      });
      return (
        <ListSectionTile
          item={item}
          mode={mode}
          selectMode={selectMode}
          selected={selectedIds.has(item.id)}
          grid={isGrid}
          locked={lockedListIds.has(item.id)}
          collection={collection}
          pinZoneHint={pinZoneHint}
          moveActions={moveActionsForIndex(
            listIndexById.get(item.id),
            displayLists.length,
            canReorderLists,
            delta => handleListMove(item.id, delta),
          )}
          onPress={handleTilePress}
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
      handleListMove,
      displayLists,
      canReorderLists,
      listIndexById,
    ],
  );

  const renderCollection = useCallback<SortableGridRenderItem<CollectionWithCounts>>(
    ({ item }) => (
      <CollectionSectionTile
        item={item}
        selectMode={selectMode}
        selected={selectedCollectionIds.has(item.id)}
        grid={isCollectionsGrid}
        dropTarget={hoverCollectionId === item.id}
        moveActions={collectionMoveActions(item.id)}
        onPress={handleCollectionPress}
        onZoneEnter={handleZoneEnter}
        onZoneLeave={handleZoneLeave}
        onZoneDrop={handleZoneDrop}
      />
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

  return (
    <Sortable.MultiZoneProvider>
      {hasContent ? (
        <Animated.ScrollView
          ref={scrollRef}
          testID="lists-scroll"
          contentContainerStyle={[styles.scrollContent, selectMode && styles.selectContent]}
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
              sortEnabled={canReorderCollections}
              columnGap={isCollectionsGrid ? GRID_GAP : 0}
              rowGap={isCollectionsGrid ? GRID_GAP : LIST_ROW_GAP}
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
              rowGap={isGrid ? GRID_GAP : LIST_ROW_GAP}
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
        <ListsEmptyState mode={mode} searching={searching} />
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
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingBottom: LIST_BOTTOM_FAB_PADDING,
    gap: GRID_GAP,
  },
  selectContent: {
    // Breathing room under the fixed select-all row.
    paddingTop: GRID_GAP,
  },
});
