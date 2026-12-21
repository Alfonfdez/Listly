import type { ReactNode } from 'react';
import type { ScrollView } from 'react-native';
import type { AnimatedRef } from 'react-native-reanimated';
import type {
  SortableGridDragEndCallback,
  SortableGridRenderItem,
} from 'react-native-sortables';
import type { ListDetailBodyProps } from '../components/ListDetailBody';
import type { IconName } from '../constants/types';
import type { Item } from '../database/types';
import type { Translations } from '../i18n/en';
import type { AmountFormatOptions } from '../utils/numeric';
import { ITEM_LIST_EDGE_GAP } from '../constants/layout';

type SearchBar = ListDetailBodyProps['searchBar'];
type StickyHeader = ListDetailBodyProps['stickyHeader'];
type SelectAll = ListDetailBodyProps['selectAll'];
type ItemList = ListDetailBodyProps['itemList'];
type BottomBar = ListDetailBodyProps['bottomBar'];
type BatchProps = StickyHeader['batch'];
type AddItemProps = BottomBar['addItem'];

export interface SearchBarOptions {
  searchActive: boolean;
  selectMode: boolean;
  query: string;
  setQuery: (query: string) => void;
  closeSearch: () => void;
}

export function buildSearchBarProps({
  searchActive,
  selectMode,
  query,
  setQuery,
  closeSearch,
}: SearchBarOptions): SearchBar {
  return {
    visible: searchActive && !selectMode,
    query,
    onQueryChange: setQuery,
    onClose: closeSearch,
  };
}

export interface StickyHeaderOptions {
  header: ReactNode;
  itemCount: number;
  selectMode: boolean;
  searchActive: boolean;
  keyboardOpen: boolean;
  sortLabel: string;
  sortActive: boolean;
  sortDirection: BatchProps['sortDirection'];
  done: number;
  total: number;
  openSortModal: () => void;
  completeAll: () => void | Promise<void>;
  uncompleteAll: () => void | Promise<void>;
  openClearCompleted: () => void;
}

export function buildStickyHeaderProps({
  header,
  itemCount,
  selectMode,
  searchActive,
  keyboardOpen,
  sortLabel,
  sortActive,
  sortDirection,
  done,
  total,
  openSortModal,
  completeAll,
  uncompleteAll,
  openClearCompleted,
}: StickyHeaderOptions): StickyHeader {
  return {
    header,
    showBatchToolbar: itemCount > 0 && !selectMode && !searchActive && !keyboardOpen,
    batch: {
      sortLabel,
      sortActive,
      sortDirection,
      done,
      total,
      onOpenSort: openSortModal,
      onCompleteAll: () => void completeAll(),
      onUncompleteAll: () => void uncompleteAll(),
      onClearCompleted: openClearCompleted,
    },
  };
}

export interface SelectAllOptions {
  selectMode: boolean;
  selectableItemIds: readonly number[];
  selectedIds: ReadonlySet<number>;
  toggleSelectAll: (ids: readonly number[]) => void;
}

export function buildSelectAllProps({
  selectMode,
  selectableItemIds,
  selectedIds,
  toggleSelectAll,
}: SelectAllOptions): SelectAll {
  return {
    visible: selectMode,
    itemIds: selectableItemIds,
    selectedIds,
    onToggleSelectAll: toggleSelectAll,
  };
}

export interface ItemListOptions {
  displayItems: Item[];
  renderItem: SortableGridRenderItem<Item>;
  selectMode: boolean;
  query: string;
  itemCount: number;
  sortActive: boolean;
  onDragEnd: SortableGridDragEndCallback<Item>;
  noResults: boolean;
  listIcon: IconName;
  scrollRef: AnimatedRef<ScrollView>;
  onContentSizeChange: ItemList['onContentSizeChange'];
  onScroll: ItemList['onScroll'];
  onLayout: ItemList['onLayout'];
  keyboardOpen: boolean;
}

export function buildItemListProps({
  displayItems,
  renderItem,
  selectMode,
  query,
  itemCount,
  sortActive,
  onDragEnd,
  noResults,
  listIcon,
  scrollRef,
  onContentSizeChange,
  onScroll,
  onLayout,
  keyboardOpen,
}: ItemListOptions): ItemList {
  return {
    displayItems,
    renderItem,
    sortEnabled: !selectMode && query === '' && itemCount > 1 && !sortActive,
    onDragEnd,
    noResults,
    emptyIcon: listIcon,
    scrollRef,
    onContentSizeChange,
    onScroll,
    onLayout,
    contentPaddingTop: keyboardOpen && !selectMode ? ITEM_LIST_EDGE_GAP : 0,
    selectMode,
  };
}

export interface BottomBarOptions {
  selectMode: boolean;
  listId: number;
  existingNames: ReadonlySet<string>;
  numeric: boolean;
  locked: boolean;
  listFormat: Required<AmountFormatOptions>;
  onAdded: AddItemProps['onAdded'];
  onSubmitOverride: AddItemProps['onSubmitOverride'];
  selectedIds: ReadonlySet<number>;
  labels: Translations;
  onOpenDeleteConfirm: () => void;
  onExitSelectMode: () => void;
}

export function buildBottomBarProps({
  selectMode,
  listId,
  existingNames,
  numeric,
  locked,
  listFormat,
  onAdded,
  onSubmitOverride,
  selectedIds,
  labels,
  onOpenDeleteConfirm,
  onExitSelectMode,
}: BottomBarOptions): BottomBar {
  return {
    selectMode,
    addItem: {
      listId,
      existingNames,
      numeric,
      photosAllowed: !locked,
      amountFormat: listFormat,
      onAdded,
      onSubmitOverride,
    },
    selection: {
      selectedCount: selectedIds.size,
      countLabel: labels.select_selected(selectedIds.size),
      deleteLabel: labels.select_delete,
      cancelLabel: labels.common_cancel,
      onDelete: onOpenDeleteConfirm,
      onCancel: onExitSelectMode,
      deleteAccessibilityLabel: labels.select_delete,
      cancelAccessibilityLabel: labels.select_exit_mode,
    },
  };
}
