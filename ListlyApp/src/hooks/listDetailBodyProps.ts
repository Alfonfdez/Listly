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
import {
  buildBottomBarProps,
  buildItemListProps,
  buildSearchBarProps,
  buildSelectAllProps,
  buildStickyHeaderProps,
} from './listDetailBodySections';

type BatchProps = ListDetailBodyProps['stickyHeader']['batch'];
type AddItemProps = ListDetailBodyProps['bottomBar']['addItem'];

interface Options {
  keyboardOpen: boolean;
  keyboardHeight: number;
  searchActive: boolean;
  selectMode: boolean;
  query: string;
  setQuery: (query: string) => void;
  closeSearch: () => void;
  header: ReactNode;
  itemCount: number;
  noResults: boolean;
  sortLabel: string;
  sortActive: boolean;
  sortDirection: BatchProps['sortDirection'];
  done: number;
  total: number;
  openSortModal: () => void;
  completeAll: () => void | Promise<void>;
  uncompleteAll: () => void | Promise<void>;
  openClearCompleted: () => void;
  selectableItemIds: readonly number[];
  selectedIds: ReadonlySet<number>;
  toggleSelectAll: (ids: readonly number[]) => void;
  displayItems: Item[];
  renderItem: SortableGridRenderItem<Item>;
  onDragEnd: SortableGridDragEndCallback<Item>;
  listIcon: IconName;
  scrollRef: AnimatedRef<ScrollView>;
  onContentSizeChange: ListDetailBodyProps['itemList']['onContentSizeChange'];
  onScroll: ListDetailBodyProps['itemList']['onScroll'];
  onLayout: ListDetailBodyProps['itemList']['onLayout'];
  listId: number;
  existingNames: ReadonlySet<string>;
  numeric: boolean;
  locked: boolean;
  listFormat: Required<AmountFormatOptions>;
  onAdded: AddItemProps['onAdded'];
  onSubmitOverride: AddItemProps['onSubmitOverride'];
  onOpenDeleteConfirm: () => void;
  onExitSelectMode: () => void;
  labels: Translations;
}

/** Builds the grouped ListDetailBody props from the list-detail screen state. */
export function buildListDetailBodyProps({
  keyboardOpen,
  keyboardHeight,
  searchActive,
  selectMode,
  query,
  setQuery,
  closeSearch,
  header,
  itemCount,
  noResults,
  sortLabel,
  sortActive,
  sortDirection,
  done,
  total,
  openSortModal,
  completeAll,
  uncompleteAll,
  openClearCompleted,
  selectableItemIds,
  selectedIds,
  toggleSelectAll,
  displayItems,
  renderItem,
  onDragEnd,
  listIcon,
  scrollRef,
  onContentSizeChange,
  onScroll,
  onLayout,
  listId,
  existingNames,
  numeric,
  locked,
  listFormat,
  onAdded,
  onSubmitOverride,
  onOpenDeleteConfirm,
  onExitSelectMode,
  labels,
}: Options): ListDetailBodyProps {
  return {
    keyboardOpen,
    keyboardHeight,
    searchBar: buildSearchBarProps({
      searchActive,
      selectMode,
      query,
      setQuery,
      closeSearch,
    }),
    stickyHeader: buildStickyHeaderProps({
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
    }),
    selectAll: buildSelectAllProps({
      selectMode,
      selectableItemIds,
      selectedIds,
      toggleSelectAll,
    }),
    itemList: buildItemListProps({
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
    }),
    bottomBar: buildBottomBarProps({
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
    }),
  };
}
