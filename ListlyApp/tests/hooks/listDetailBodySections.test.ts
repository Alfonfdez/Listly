import { describe, expect, it, vi } from 'vitest';
import type { ScrollView } from 'react-native';
import type { AnimatedRef } from 'react-native-reanimated';
import {
  buildBottomBarProps,
  buildItemListProps,
  buildSearchBarProps,
  buildSelectAllProps,
  buildStickyHeaderProps,
} from '../../src/hooks/listDetailBodySections';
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

const LIST_FORMAT: Required<AmountFormatOptions> = {
  currency: CURRENCY_NONE,
  amountFormat: AMOUNT_FORMATS.comma,
};

describe('listDetailBodySections', () => {
  it('builds search bar visibility and forwards query callbacks', () => {
    const setQuery = vi.fn();
    const closeSearch = vi.fn();
    expect(buildSearchBarProps({
      searchActive: true,
      selectMode: false,
      query: 'milk',
      setQuery,
      closeSearch,
    })).toEqual({
      visible: true,
      query: 'milk',
      onQueryChange: setQuery,
      onClose: closeSearch,
    });

    expect(buildSearchBarProps({
      searchActive: true,
      selectMode: true,
      query: 'milk',
      setQuery,
      closeSearch,
    }).visible).toBe(false);
    expect(buildSearchBarProps({
      searchActive: false,
      selectMode: false,
      query: '',
      setQuery,
      closeSearch,
    }).visible).toBe(false);
  });

  it('builds sticky header/batch props and toolbar visibility rules', () => {
    const completeAll = vi.fn(async () => {});
    const uncompleteAll = vi.fn(async () => {});
    const openSortModal = vi.fn();
    const openClearCompleted = vi.fn();
    const options = {
      header: 'Header',
      itemCount: 3,
      selectMode: false,
      searchActive: false,
      keyboardOpen: false,
      sortLabel: 'Sort items: Manual',
      sortActive: false,
      sortDirection: SORT_DIRECTIONS.asc,
      done: 1,
      total: 3,
      openSortModal,
      completeAll,
      uncompleteAll,
      openClearCompleted,
    };

    const ready = buildStickyHeaderProps(options);
    expect(ready.header).toBe('Header');
    expect(ready.showBatchToolbar).toBe(true);
    expect(ready.batch).toMatchObject({
      sortLabel: 'Sort items: Manual',
      sortActive: false,
      sortDirection: SORT_DIRECTIONS.asc,
      done: 1,
      total: 3,
      onOpenSort: openSortModal,
      onClearCompleted: openClearCompleted,
    });
    ready.batch.onCompleteAll();
    ready.batch.onUncompleteAll();
    expect(completeAll).toHaveBeenCalledTimes(1);
    expect(uncompleteAll).toHaveBeenCalledTimes(1);

    for (const hidden of [
      { itemCount: 0 },
      { selectMode: true },
      { searchActive: true },
      { keyboardOpen: true },
    ]) {
      expect(buildStickyHeaderProps({ ...options, ...hidden }).showBatchToolbar).toBe(false);
    }
  });

  it('builds select-all props', () => {
    const selectedIds = new Set([1, 2]);
    const toggleSelectAll = vi.fn();
    expect(buildSelectAllProps({
      selectMode: true,
      selectableItemIds: [1, 2, 3],
      selectedIds,
      toggleSelectAll,
    })).toEqual({
      visible: true,
      itemIds: [1, 2, 3],
      selectedIds,
      onToggleSelectAll: toggleSelectAll,
    });
    expect(buildSelectAllProps({
      selectMode: false,
      selectableItemIds: [],
      selectedIds: new Set(),
      toggleSelectAll,
    }).visible).toBe(false);
  });

  it('builds item-list props with sort/padding rules and forwarded callbacks', () => {
    const renderItem = vi.fn();
    const onDragEnd = vi.fn();
    const scrollRef = {} as AnimatedRef<ScrollView>;
    const onContentSizeChange = vi.fn();
    const onScroll = vi.fn();
    const onLayout = vi.fn();
    const options = {
      displayItems: [ITEM],
      renderItem: renderItem as never,
      selectMode: false,
      query: '',
      itemCount: 2,
      sortActive: false,
      onDragEnd: onDragEnd as never,
      noResults: false,
      listIcon: ICONS.list,
      scrollRef,
      onContentSizeChange,
      onScroll,
      onLayout,
      keyboardOpen: false,
    };

    const ready = buildItemListProps(options);
    expect(ready).toMatchObject({
      displayItems: [ITEM],
      sortEnabled: true,
      noResults: false,
      emptyIcon: ICONS.list,
      scrollRef,
      contentPaddingTop: 0,
      selectMode: false,
    });
    expect(ready.renderItem).toBe(renderItem);
    expect(ready.onDragEnd).toBe(onDragEnd);
    expect(ready.onContentSizeChange).toBe(onContentSizeChange);
    expect(ready.onScroll).toBe(onScroll);
    expect(ready.onLayout).toBe(onLayout);

    expect(buildItemListProps({ ...options, selectMode: true }).sortEnabled).toBe(false);
    expect(buildItemListProps({ ...options, query: 'milk' }).sortEnabled).toBe(false);
    expect(buildItemListProps({ ...options, itemCount: 1 }).sortEnabled).toBe(false);
    expect(buildItemListProps({ ...options, sortActive: true }).sortEnabled).toBe(false);
    expect(buildItemListProps({ ...options, keyboardOpen: true }).contentPaddingTop).toBe(
      ITEM_LIST_EDGE_GAP,
    );
    expect(buildItemListProps({ ...options, keyboardOpen: true, selectMode: true }).contentPaddingTop).toBe(0);
  });

  it('builds bottom bar add-item and selection props', () => {
    const selectedIds = new Set([1, 2]);
    const onAdded = vi.fn();
    const onSubmitOverride = vi.fn(async () => null);
    const onOpenDeleteConfirm = vi.fn();
    const onExitSelectMode = vi.fn();
    const existingNames = new Set(['Milk']);
    const base = {
      selectMode: false,
      listId: 7,
      existingNames,
      numeric: true,
      locked: false,
      listFormat: LIST_FORMAT,
      onAdded,
      onSubmitOverride,
      selectedIds,
      labels: en,
      onOpenDeleteConfirm,
      onExitSelectMode,
    };

    const unlocked = buildBottomBarProps(base);
    expect(unlocked.selectMode).toBe(false);
    expect(unlocked.addItem).toEqual({
      listId: 7,
      existingNames,
      numeric: true,
      photosAllowed: true,
      amountFormat: LIST_FORMAT,
      onAdded,
      onSubmitOverride,
    });
    expect(unlocked.selection).toEqual({
      selectedCount: 2,
      countLabel: en.select_selected(2),
      deleteLabel: en.select_delete,
      cancelLabel: en.common_cancel,
      onDelete: onOpenDeleteConfirm,
      onCancel: onExitSelectMode,
      deleteAccessibilityLabel: en.select_delete,
      cancelAccessibilityLabel: en.select_exit_mode,
    });

    expect(buildBottomBarProps({ ...base, locked: true }).addItem.photosAllowed).toBe(false);
    expect(buildBottomBarProps({ ...base, selectMode: true }).selectMode).toBe(true);
  });
});
