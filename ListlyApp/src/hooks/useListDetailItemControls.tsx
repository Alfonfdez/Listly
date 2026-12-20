import { useCallback } from 'react';
import type { SortableGridRenderItem } from 'react-native-sortables';
import { LIST_KINDS, type NavigationProp } from '../constants/types';
import type { Item, ListWithCounts } from '../database/types';
import type { AmountFormatOptions } from '../utils/numeric';
import { searchHidesItem } from '../utils/search';
import ListDetailItemRow from '../components/ListDetailItemRow';
import { useClipboardCopy } from './useClipboardCopy';
import { useMergeNotice } from './useMergeNotice';
import { useItemEditing } from './useItemEditing';
import { useBatchItemActions } from './useBatchItemActions';
import { useListDetailItemOrdering } from './useListDetailItemOrdering';
import { useListDetailSearchSelection } from './useListDetailSearchSelection';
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

  const {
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
  } = useListDetailSearchSelection({
    items,
    removeMany,
    refresh,
    navigation,
  });

  const numeric = list?.kind === LIST_KINDS.numeric;
  const ordering = useListDetailItemOrdering({
    filteredItems,
    items,
    reorder,
    keyboardOpen,
    numeric,
    listFormat,
  });
  const { registerRow, requestReveal } = ordering;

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
    ...ordering,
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
    handleAdded,
    renderItem,
    noResults,
  };
}
