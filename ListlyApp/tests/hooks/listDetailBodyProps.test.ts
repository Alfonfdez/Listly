import { describe, expect, it, vi } from 'vitest';
import type { ScrollView } from 'react-native';
import type { AnimatedRef } from 'react-native-reanimated';
import { buildListDetailBodyProps } from '../../src/hooks/listDetailBodyProps';
import { ICONS } from '../../src/constants/icons';
import { ITEM_LIST_EDGE_GAP } from '../../src/constants/layout';
import { SORT_DIRECTIONS } from '../../src/utils/itemSort';
import { CURRENCY_NONE } from '../../src/constants/currencies';
import { AMOUNT_FORMATS } from '../../src/constants/types';
import type { AmountFormatOptions } from '../../src/utils/numeric';
import { en } from '../../src/i18n/en';
import type { Item } from '../../src/database/types';

const ITEM: Item = {
  id: 1,
  list_id: 1,
  name: 'Milk',
  checked: 0,
  note: null,
  position: 0,
  created_at: '2026-01-01',
  updated_at: '2026-01-01',
  pictures: null,
  amount_minor: null,
  quantity: 0,
};

function baseOptions() {
  const setQuery = vi.fn();
  const closeSearch = vi.fn();
  const openSortModal = vi.fn();
  const completeAll = vi.fn(async () => {});
  const uncompleteAll = vi.fn(async () => {});
  const openClearCompleted = vi.fn();
  const toggleSelectAll = vi.fn();
  const renderItem = () => null;
  const onDragEnd = vi.fn();
  const scrollRef = {} as AnimatedRef<ScrollView>;
  const onContentSizeChange = vi.fn();
  const onScroll = vi.fn();
  const onLayout = vi.fn();
  const onAdded = vi.fn();
  const onSubmitOverride = vi.fn(async () => null);
  const onOpenDeleteConfirm = vi.fn();
  const onExitSelectMode = vi.fn();
  const selectedIds = new Set([1, 2]);
  const existingNames = new Set(['Milk']);
  const listFormat: Required<AmountFormatOptions> = {
    currency: CURRENCY_NONE,
    amountFormat: AMOUNT_FORMATS.comma,
  };
  const options = {
    keyboardOpen: false,
    keyboardHeight: 0,
    searchActive: false,
    selectMode: false,
    query: '',
    setQuery,
    closeSearch,
    header: 'Header',
    itemCount: 3,
    noResults: false,
    sortLabel: 'Sort items: Manual',
    sortActive: false,
    sortDirection: SORT_DIRECTIONS.asc,
    done: 1,
    total: 3,
    openSortModal,
    completeAll,
    uncompleteAll,
    openClearCompleted,
    selectableItemIds: [1, 2],
    selectedIds,
    toggleSelectAll,
    displayItems: [ITEM],
    renderItem,
    onDragEnd,
    listIcon: ICONS.list,
    scrollRef,
    onContentSizeChange,
    onScroll,
    onLayout,
    listId: 7,
    existingNames,
    numeric: true,
    locked: false,
    listFormat,
    onAdded,
    onSubmitOverride,
    onOpenDeleteConfirm,
    onExitSelectMode,
    labels: en,
  };
  return {
    options,
    setQuery,
    closeSearch,
    openSortModal,
    completeAll,
    uncompleteAll,
    openClearCompleted,
    toggleSelectAll,
    renderItem,
    onDragEnd,
    scrollRef,
    onContentSizeChange,
    onScroll,
    onLayout,
    onAdded,
    onSubmitOverride,
    onOpenDeleteConfirm,
    onExitSelectMode,
    selectedIds,
    existingNames,
    listFormat,
    header: options.header,
  };
}

describe('buildListDetailBodyProps', () => {
  it('builds searchBar visibility and forwards query callbacks', () => {
    const base = baseOptions();
    const active = buildListDetailBodyProps({ ...base.options, searchActive: true, query: 'milk' });
    expect(active.searchBar).toEqual({
      visible: true,
      query: 'milk',
      onQueryChange: base.setQuery,
      onClose: base.closeSearch,
    });

    const selectMode = buildListDetailBodyProps({
      ...base.options,
      searchActive: true,
      selectMode: true,
    });
    expect(selectMode.searchBar.visible).toBe(false);

    const inactive = buildListDetailBodyProps({ ...base.options, searchActive: false });
    expect(inactive.searchBar.visible).toBe(false);
  });

  it('builds sticky header/batch props and toolbar visibility rules', () => {
    const base = baseOptions();
    const ready = buildListDetailBodyProps(base.options);
    expect(ready.stickyHeader.header).toBe(base.header);
    expect(ready.stickyHeader.showBatchToolbar).toBe(true);
    expect(ready.stickyHeader.batch).toMatchObject({
      sortLabel: 'Sort items: Manual',
      sortActive: false,
      sortDirection: SORT_DIRECTIONS.asc,
      done: 1,
      total: 3,
      onOpenSort: base.openSortModal,
      onClearCompleted: base.openClearCompleted,
    });
    ready.stickyHeader.batch.onCompleteAll();
    ready.stickyHeader.batch.onUncompleteAll();
    expect(base.completeAll).toHaveBeenCalledTimes(1);
    expect(base.uncompleteAll).toHaveBeenCalledTimes(1);

    for (const hidden of [
      { itemCount: 0 },
      { selectMode: true },
      { searchActive: true },
      { keyboardOpen: true },
    ]) {
      const props = buildListDetailBodyProps({ ...base.options, ...hidden });
      expect(props.stickyHeader.showBatchToolbar).toBe(false);
    }
  });

  it('builds select-all and item-list props with sort/padding conditionals', () => {
    const base = baseOptions();
    const regular = buildListDetailBodyProps(base.options);
    expect(regular.selectAll).toEqual({
      visible: false,
      itemIds: [1, 2],
      selectedIds: base.selectedIds,
      onToggleSelectAll: base.toggleSelectAll,
    });
    expect(regular.itemList).toMatchObject({
      displayItems: [ITEM],
      renderItem: base.renderItem,
      sortEnabled: true,
      onDragEnd: base.onDragEnd,
      noResults: false,
      emptyIcon: ICONS.list,
      scrollRef: base.scrollRef,
      onContentSizeChange: base.onContentSizeChange,
      onScroll: base.onScroll,
      onLayout: base.onLayout,
      contentPaddingTop: 0,
      selectMode: false,
    });

    const selecting = buildListDetailBodyProps({ ...base.options, selectMode: true });
    expect(selecting.selectAll.visible).toBe(true);
    expect(selecting.itemList.sortEnabled).toBe(false);
    expect(selecting.itemList.contentPaddingTop).toBe(0);

    const keyboard = buildListDetailBodyProps({ ...base.options, keyboardOpen: true });
    expect(keyboard.itemList.contentPaddingTop).toBe(ITEM_LIST_EDGE_GAP);

    expect(buildListDetailBodyProps({ ...base.options, itemCount: 1 }).itemList.sortEnabled).toBe(
      false,
    );
    expect(buildListDetailBodyProps({ ...base.options, query: 'milk' }).itemList.sortEnabled).toBe(
      false,
    );
    expect(buildListDetailBodyProps({ ...base.options, sortActive: true }).itemList.sortEnabled).toBe(
      false,
    );
  });

  it('builds bottom bar add-item props from list settings', () => {
    const base = baseOptions();
    const unlocked = buildListDetailBodyProps({ ...base.options, selectMode: true });
    expect(unlocked.bottomBar.selectMode).toBe(true);
    expect(unlocked.bottomBar.addItem).toEqual({
      listId: 7,
      existingNames: base.existingNames,
      numeric: true,
      photosAllowed: true,
      amountFormat: base.listFormat,
      onAdded: base.onAdded,
      onSubmitOverride: base.onSubmitOverride,
    });

    const locked = buildListDetailBodyProps({ ...base.options, locked: true });
    expect(locked.bottomBar.addItem.photosAllowed).toBe(false);
  });

  it('maps selection labels, count and callbacks from hooked state', () => {
    const base = baseOptions();
    const first = buildListDetailBodyProps(base.options);
    expect(first.bottomBar.selection).toEqual({
      selectedCount: 2,
      countLabel: en.select_selected(2),
      deleteLabel: en.select_delete,
      cancelLabel: en.common_cancel,
      onDelete: base.onOpenDeleteConfirm,
      onCancel: base.onExitSelectMode,
      deleteAccessibilityLabel: en.select_delete,
      cancelAccessibilityLabel: en.select_exit_mode,
    });

    const customLabels = {
      ...en,
      select_selected: (n: number) => `${n} chosen`,
      select_delete: 'Borrar',
      common_cancel: 'Cancelar',
      select_exit_mode: 'Salir',
    };
    const nextDelete = vi.fn();
    const nextCancel = vi.fn();
    const second = buildListDetailBodyProps({
      ...base.options,
      selectedIds: new Set([1, 2, 3, 4]),
      labels: customLabels,
      onOpenDeleteConfirm: nextDelete,
      onExitSelectMode: nextCancel,
    });
    expect(second.bottomBar.selection).toEqual({
      selectedCount: 4,
      countLabel: '4 chosen',
      deleteLabel: 'Borrar',
      cancelLabel: 'Cancelar',
      onDelete: nextDelete,
      onCancel: nextCancel,
      deleteAccessibilityLabel: 'Borrar',
      cancelAccessibilityLabel: 'Salir',
    });
  });
});
