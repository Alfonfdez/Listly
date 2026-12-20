import type { ListsSectionsContentProps } from '../components/ListsSectionsContent';
import type { CollectionWithCounts, ListWithCounts } from '../database/types';
import { GRID_GAP, LIST_ROW_GAP } from '../components/componentStyles';
import { LIST_LAYOUTS } from '../constants/types';

type CollectionsSection = ListsSectionsContentProps['collectionsSection'];
type ListsSection = ListsSectionsContentProps['listsSection'];
type RemoveTarget = ListsSectionsContentProps['removeTarget'];

interface CollectionsSectionOptions {
  showTitle: boolean;
  showGrid: boolean;
  isCollectionsGrid: boolean;
  columns: number;
  collectionsKey: string;
  displayCollections: CollectionWithCounts[];
  renderItem: CollectionsSection['renderItem'];
  sortEnabled: boolean;
  onDragEnd: CollectionsSection['onDragEnd'];
  onDragStart: CollectionsSection['onDragStart'];
}

/** Props for the collections grid/list section of ListsSectionsContent. */
export function buildCollectionsSectionProps({
  showTitle,
  showGrid,
  isCollectionsGrid,
  columns,
  collectionsKey,
  displayCollections,
  renderItem,
  sortEnabled,
  onDragEnd,
  onDragStart,
}: CollectionsSectionOptions): CollectionsSection {
  return {
    showTitle,
    showGrid,
    gridKey: (isCollectionsGrid ? `collections-${columns}` : 'collections-list') + `-${collectionsKey}`,
    data: displayCollections,
    renderItem,
    columns: isCollectionsGrid ? columns : 1,
    sortEnabled,
    columnGap: isCollectionsGrid ? GRID_GAP : 0,
    rowGap: isCollectionsGrid ? GRID_GAP : LIST_ROW_GAP,
    onDragEnd,
    onDragStart,
  };
}

interface ListsSectionOptions {
  showTitle: boolean;
  showGrid: boolean;
  isGrid: boolean;
  columns: number;
  listsKey: string;
  displayLists: ListWithCounts[];
  renderItem: ListsSection['renderItem'];
  sortEnabled: boolean;
  onDragEnd: ListsSection['onDragEnd'];
  onDragStart: ListsSection['onDragStart'];
  onActiveItemDropped: ListsSection['onActiveItemDropped'];
}

/** Props for the lists grid/list section of ListsSectionsContent. */
export function buildListsSectionProps({
  showTitle,
  showGrid,
  isGrid,
  columns,
  listsKey,
  displayLists,
  renderItem,
  sortEnabled,
  onDragEnd,
  onDragStart,
  onActiveItemDropped,
}: ListsSectionOptions): ListsSection {
  return {
    showTitle,
    showGrid,
    gridKey: (isGrid ? `grid-${columns}` : LIST_LAYOUTS.list) + `-${listsKey}`,
    data: displayLists,
    renderItem,
    columns: isGrid ? columns : 1,
    sortEnabled,
    columnGap: isGrid ? GRID_GAP : 0,
    rowGap: isGrid ? GRID_GAP : LIST_ROW_GAP,
    onDragEnd,
    onDragStart,
    onActiveItemDropped,
  };
}

interface RemoveTargetOptions {
  active: boolean;
  hover: boolean;
  onItemEnter: () => void;
  onItemLeave: () => void;
  onItemDrop: () => void;
}

/** Props for the remove-from-collection drop target. */
export function buildRemoveTargetProps({
  active,
  hover,
  onItemEnter,
  onItemLeave,
  onItemDrop,
}: RemoveTargetOptions): RemoveTarget {
  return {
    active,
    hover,
    onItemEnter,
    onItemLeave,
    onItemDrop,
  };
}
