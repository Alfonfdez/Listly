import { useWindowDimensions, type ScrollView } from 'react-native';
import { useAnimatedRef } from 'react-native-reanimated';
import type { SortableGridDragEndParams } from 'react-native-sortables';
import type { CollectionWithCounts } from '../database/types';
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
import ListsSectionsContent from './ListsSectionsContent';
import {
  GRID_GAP,
  LIST_ROW_GAP,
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

  const collectionsSection = {
    showTitle: showCollectionsTitle,
    showGrid: showCollectionsSection,
    gridKey: (isCollectionsGrid ? `collections-${columns}` : 'collections-list') + `-${collectionsKey}`,
    data: displayCollections,
    renderItem: renderCollection,
    columns: isCollectionsGrid ? columns : 1,
    sortEnabled: canReorderCollections,
    columnGap: isCollectionsGrid ? GRID_GAP : 0,
    rowGap: isCollectionsGrid ? GRID_GAP : LIST_ROW_GAP,
    onDragEnd: handleCollectionsDragEnd,
    onDragStart: handleCollectionsDragStart,
  };

  const listsSection = {
    showTitle: showListsTitle,
    showGrid: showListsSection,
    gridKey: (isGrid ? `grid-${columns}` : LIST_LAYOUTS.list) + `-${listsKey}`,
    data: displayLists,
    renderItem,
    columns: isGrid ? columns : 1,
    sortEnabled,
    columnGap: isGrid ? GRID_GAP : 0,
    rowGap: isGrid ? GRID_GAP : LIST_ROW_GAP,
    onDragEnd: handleDragEnd,
    onDragStart: handleListsDragStart,
    onActiveItemDropped: handleActiveItemDropped,
  };

  const removeTarget = {
    active: removeTargetActive,
    hover: removeHover,
    onItemEnter: handleRemoveZoneEnter,
    onItemLeave: handleRemoveZoneLeave,
    onItemDrop: handleRemoveZoneDrop,
  };

  return (
    <ListsSectionsContent
      hasContent={hasContent}
      mode={mode}
      searching={searching}
      selectMode={selectMode}
      scrollRef={scrollRef}
      onScrollBeginDrag={resetDragState}
      collectionsSection={collectionsSection}
      listsSection={listsSection}
      inCollectionDetail={inCollectionDetail}
      removeTarget={removeTarget}
    />
  );
}
