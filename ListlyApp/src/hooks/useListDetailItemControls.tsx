import { useCallback, useMemo } from 'react';
import type { ScrollView } from 'react-native';
import { useAnimatedRef } from 'react-native-reanimated';
import type { SortableGridRenderItem } from 'react-native-sortables';
import { LIST_KINDS, type NavigationProp } from '../constants/types';
import type { Item, ListWithCounts } from '../database/types';
import type { AmountFormatOptions } from '../utils/numeric';
import { uniqueNormalizedNames } from '../utils/validation';
import { filterItemsByQuery, searchHidesItem } from '../utils/search';
import ListDetailItemRow from '../components/ListDetailItemRow';
import { useScreenSearch } from './useScreenSearch';
import { useSelectMode } from './useSelectMode';
import { useSelectSearchHeader } from './useSelectSearchHeader';
import { useDragOrder } from './useDragOrder';
import { useItemSort } from './useItemSort';
import { useItemScroll } from './useItemScroll';
import { useClipboardCopy } from './useClipboardCopy';
import { useMergeNotice } from './useMergeNotice';
import { useItemEditing } from './useItemEditing';
import { useBatchItemActions } from './useBatchItemActions';
import { useListDetailProgress } from './useListDetailProgress';
import type { useItemStore } from './useItemStore';

interface Options {
  list: ListWithCounts | undefined;
  items: Item[];
  store: ReturnType<typeof useItemStore>;
  refresh: () => Promise<boolean>;
  navigation: NavigationProp<'ListDetail'>;
  listFormat: Required<AmountFormatOptions>;
  locked: boolean;
  keyboardOpen: boolean;
  notice?: string;
}

/** Search, selection, ordering, scroll, editing and progress wiring for list detail items. */
export function useListDetailItemControls({
  list,
  items,
  store,
  refresh,
  navigation,
  listFormat,
  keyboardOpen,
  notice,
}: Options) {
  const { removeMany, update, remove, reorder, toggle, setAllChecked, deleteCompleted } = store;

  const { searchActive, query, setQuery, openSearch, closeSearch } = useScreenSearch();
  const select = useSelectMode({
    deleteMany: removeMany,
    afterDelete: refresh,
  });
  const {
    selectMode,
    selectedIds,
    toggleItem,
    toggleSelectMode,
    toggleSelectAll,
    exitSelectMode,
    openDeleteConfirm,
  } = select;

  useSelectSearchHeader({
    navigation,
    searchActive,
    onSearchClose: closeSearch,
    onSearchToggle: openSearch,
    selectMode,
    visible: items.length > 0,
    showSelect: items.length > 0,
    showSearch: items.length > 0,
    onToggleSelect: toggleSelectMode,
  });

  const existingNames = useMemo(() => uniqueNormalizedNames(items.map(i => i.name)), [items]);
  const filteredItems = useMemo(() => filterItemsByQuery(items, query), [items, query]);

  const { display: dragItems, onDragEnd: handleDragEnd } = useDragOrder(
    filteredItems,
    useCallback((ids: number[]) => {
      void reorder(ids);
    }, [reorder]),
  );

  const sort = useItemSort({ filteredItems, dragItems });
  const {
    sortDirection,
    openSortModal,
    sortActive,
    displayItems,
    sortLabel,
  } = sort;

  const selectableItemIds = useMemo(() => displayItems.map(item => item.id), [displayItems]);
  const itemsScrollRef = useAnimatedRef<ScrollView>();

  const {
    registerRow,
    requestReveal,
    onScroll: handleItemsScroll,
    onLayout: handleItemsLayout,
    onContentSizeChange: handleItemsContentSize,
  } = useItemScroll({ scrollRef: itemsScrollRef, keyboardOpen });
  const clipboard = useClipboardCopy({ list, items, refresh });
  const { copiedAction, copiedToName, copyList } = clipboard;

  const mergeNoticeVisible = useMergeNotice(notice);

  const editing = useItemEditing({
    items,
    update,
    remove,
  });
  const { setEditing } = editing;

  const batch = useBatchItemActions({
    setAllChecked,
    deleteCompleted,
  });
  const { openClearCompleted, completeAll, uncompleteAll } = batch;

  const numeric = list?.kind === LIST_KINDS.numeric;
  const { done, total, pct, countPercentText, valueProgress } = useListDetailProgress(items, numeric, listFormat);

  const handleAdded = useCallback((item: Item | null) => {
    if (!item) return;
    // A search that hides the item you just wrote is worse than losing the
    // filter: clear it so the new row can actually be shown.
    if (query.trim() !== '' && searchHidesItem(query, item)) {
      closeSearch();
    }
    requestReveal(item.id);
  }, [query, closeSearch, requestReveal]);

  const renderItem = useCallback<SortableGridRenderItem<Item>>(
    ({ item }) => (
      <ListDetailItemRow
        item={item}
        selectMode={selectMode}
        selected={selectedIds.has(item.id)}
        numeric={numeric}
        amountFormat={listFormat}
        registerRow={registerRow}
        onToggleItem={toggleItem}
        onToggle={toggle}
        onEditItem={setEditing}
      />
    ),
    [selectMode, selectedIds, toggleItem, toggle, setEditing, numeric, listFormat, registerRow],
  );

  const noResults = searchActive && items.length > 0 && filteredItems.length === 0;

  return {
    searchActive,
    query,
    setQuery,
    openSearch,
    closeSearch,
    select,
    selectMode,
    selectedIds,
    toggleItem,
    toggleSelectMode,
    toggleSelectAll,
    exitSelectMode,
    openDeleteConfirm,
    existingNames,
    filteredItems,
    handleDragEnd,
    sort,
    sortLabel,
    sortActive,
    sortDirection,
    openSortModal,
    displayItems,
    selectableItemIds,
    registerRow,
    requestReveal,
    itemsScrollRef,
    handleItemsScroll,
    handleItemsLayout,
    handleItemsContentSize,
    clipboard,
    copiedAction,
    copiedToName,
    copyList,
    mergeNoticeVisible,
    editing,
    setEditing,
    batch,
    openClearCompleted,
    completeAll,
    uncompleteAll,
    numeric,
    done,
    total,
    pct,
    countPercentText,
    valueProgress,
    handleAdded,
    renderItem,
    noResults,
  };
}
