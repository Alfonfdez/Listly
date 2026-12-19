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
    searchBar: {
      visible: searchActive && !selectMode,
      query,
      onQueryChange: setQuery,
      onClose: closeSearch,
    },
    stickyHeader: {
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
    },
    selectAll: {
      visible: selectMode,
      itemIds: selectableItemIds,
      selectedIds,
      onToggleSelectAll: toggleSelectAll,
    },
    itemList: {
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
    },
    bottomBar: {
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
    },
  };
}
