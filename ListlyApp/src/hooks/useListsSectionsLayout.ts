import { useWindowDimensions, type ScrollView } from 'react-native';
import { useAnimatedRef } from 'react-native-reanimated';
import type { SortableGridDragEndParams } from 'react-native-sortables';
import type { CollectionWithCounts } from '../database/types';
import type { ListsSectionsContentProps } from '../components/ListsSectionsContent';
import type { ListsDragHandlers } from './useListsDrag';
import { useFrozenKey } from './useFrozenKey';
import { useListsSectionTiles } from './useListsSectionTiles';
import { columnCount, resolveListsSectionState } from '../utils/listsSection';
import {
  LIST_LAYOUTS,
  type ListViewMode,
  type ListLayout,
} from '../constants/types';
import {
  buildCollectionsSectionProps,
  buildListsSectionProps,
  buildRemoveTargetProps,
} from './listsSectionProps';

interface Options {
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

/** Layout, state resolution and grouped content props for ListsSections. */
export function useListsSectionsLayout({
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
}: Options): ListsSectionsContentProps {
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

  const collectionsSection = buildCollectionsSectionProps({
    showTitle: showCollectionsTitle,
    showGrid: showCollectionsSection,
    isCollectionsGrid,
    columns,
    collectionsKey,
    displayCollections,
    renderItem: renderCollection,
    sortEnabled: canReorderCollections,
    onDragEnd: handleCollectionsDragEnd,
    onDragStart: handleCollectionsDragStart,
  });

  const listsSection = buildListsSectionProps({
    showTitle: showListsTitle,
    showGrid: showListsSection,
    isGrid,
    columns,
    listsKey,
    displayLists,
    renderItem,
    sortEnabled,
    onDragEnd: handleDragEnd,
    onDragStart: handleListsDragStart,
    onActiveItemDropped: handleActiveItemDropped,
  });

  const removeTarget = buildRemoveTargetProps({
    active: removeTargetActive,
    hover: removeHover,
    onItemEnter: handleRemoveZoneEnter,
    onItemLeave: handleRemoveZoneLeave,
    onItemDrop: handleRemoveZoneDrop,
  });

  return {
    hasContent,
    mode,
    searching,
    selectMode,
    scrollRef,
    onScrollBeginDrag: resetDragState,
    collectionsSection,
    listsSection,
    inCollectionDetail,
    removeTarget,
  };
}
