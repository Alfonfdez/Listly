import { StyleSheet, useWindowDimensions, type ScrollView } from 'react-native';
import Animated, { useAnimatedRef } from 'react-native-reanimated';
import Sortable, { type SortableGridDragEndParams } from 'react-native-sortables';
import type { CollectionWithCounts } from '../database/types';
import { useLabels } from '../hooks/useLabels';
import { useFrozenKey } from '../hooks/useFrozenKey';
import { useListsSectionTiles } from '../hooks/useListsSectionTiles';
import type { ListsDragHandlers } from '../hooks/useListsDrag';
import {
  columnCount,
  resolveListsSectionState,
} from '../utils/listsSection';
import {
  LIST_LAYOUTS,
  type ListViewMode,
  type ListLayout,
} from '../constants/types';
import { ICONS } from '../constants/icons';
import RemoveFromCollectionTarget from './RemoveFromCollectionTarget';
import ListsEmptyState from './ListsEmptyState';
import ListsGridSection from './ListsGridSection';
import {
  GRID_GAP,
  LIST_ROW_GAP,
  LIST_BOTTOM_FAB_PADDING,
} from './componentStyles';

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

  const {
    inCollectionDetail,
    showCollectionsSection,
    showCollectionsTitle,
    showListsSection,
    showListsTitle,
    hasContent,
    canReorderLists,
    canReorderCollections,
    sortEnabled,
  } = resolveListsSectionState({
    mode,
    collectionsCount: displayCollections.length,
    listsCount: displayLists.length,
    selectMode,
    searching,
  });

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

  const { renderItem, renderCollection } = useListsSectionTiles({
    mode,
    isGrid,
    isCollectionsGrid,
    selectMode,
    selectedIds,
    selectedCollectionIds,
    onToggleItem,
    onToggleCollection,
    collections,
    displayLists,
    displayCollections,
    lockedListIds,
    isDragging,
    draggingId,
    hoverCollectionId,
    canReorderLists,
    canReorderCollections,
    handleListMove,
    moveCollectionBy,
    handleZoneEnter,
    handleZoneLeave,
    handleZoneDrop,
  });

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
          <ListsGridSection
            showTitle={showCollectionsTitle}
            titleIcon={ICONS.collection}
            titleLabel={labels.collection_section_title}
            showGrid={showCollectionsSection}
            gridKey={(isCollectionsGrid ? `collections-${columns}` : 'collections-list') + `-${collectionsKey}`}
            data={displayCollections}
            renderItem={renderCollection}
            columns={isCollectionsGrid ? columns : 1}
            sortEnabled={canReorderCollections}
            columnGap={isCollectionsGrid ? GRID_GAP : 0}
            rowGap={isCollectionsGrid ? GRID_GAP : LIST_ROW_GAP}
            scrollRef={scrollRef}
            onDragEnd={handleCollectionsDragEnd}
            onDragStart={handleCollectionsDragStart}
          />
          <ListsGridSection
            showTitle={showListsTitle}
            titleIcon={ICONS.list}
            titleLabel={labels.home_section_lists}
            showGrid={showListsSection}
            gridKey={(isGrid ? `grid-${columns}` : LIST_LAYOUTS.list) + `-${listsKey}`}
            data={displayLists}
            renderItem={renderItem}
            columns={isGrid ? columns : 1}
            sortEnabled={sortEnabled}
            columnGap={isGrid ? GRID_GAP : 0}
            rowGap={isGrid ? GRID_GAP : LIST_ROW_GAP}
            scrollRef={scrollRef}
            onDragEnd={handleDragEnd}
            onDragStart={handleListsDragStart}
            onActiveItemDropped={handleActiveItemDropped}
          />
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
