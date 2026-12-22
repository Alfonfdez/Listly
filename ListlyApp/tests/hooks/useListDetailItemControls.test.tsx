import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Text } from 'react-native';
import { render, renderHook } from '@testing-library/react-native';
import { useListDetailItemControls } from '../../src/hooks/useListDetailItemControls';
import { AMOUNT_FORMATS } from '../../src/constants/types';
import { CURRENCY_NONE } from '../../src/constants/currencies';
import type { NavigationProp } from '../../src/constants/types';
import type { Item, ListWithCounts } from '../../src/database/types';
import type { AmountFormatOptions } from '../../src/utils/numeric';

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

const BREAD: Item = { ...ITEM, id: 2, name: 'Bread', position: 1 };

const LIST: ListWithCounts = {
  id: 1,
  name: 'Groceries',
  color: '#22D3EE',
  icon: 'cart-outline',
  kind: 'standard',
  collection_id: null,
  pinned: 0,
  completed: 1,
  total: 2,
  created_at: '2026-01-01',
  updated_at: '2026-01-01',
  position: 0,
};

const LIST_FORMAT: Required<AmountFormatOptions> = {
  currency: CURRENCY_NONE,
  amountFormat: AMOUNT_FORMATS.comma,
};

const mocks = vi.hoisted(() => {
  const search = {
    searchActive: false,
    query: '',
    setQuery: vi.fn(),
    openSearch: vi.fn(),
    closeSearch: vi.fn(),
  };
  const select = {
    selectMode: false,
    selectedIds: new Set<number>(),
    toggleItem: vi.fn(),
    toggleSelectMode: vi.fn(),
    toggleSelectAll: vi.fn(),
    exitSelectMode: vi.fn(),
    openDeleteConfirm: vi.fn(),
    deleteConfirmVisible: false,
    closeDeleteConfirm: vi.fn(),
    confirmDelete: vi.fn(),
    reconcileSelection: vi.fn(),
  };
  const dragResult = { display: [] as Item[], onDragEnd: vi.fn() };
  const scroll = {
    registerRow: vi.fn(),
    requestReveal: vi.fn(),
    onScroll: vi.fn(),
    onLayout: vi.fn(),
    onContentSizeChange: vi.fn(),
  };
  const sort = {
    sortDirection: 'asc' as const,
    openSortModal: vi.fn(),
    sortActive: false,
    displayItems: [] as Item[],
    sortLabel: 'Sort items: Manual',
    sortModalVisible: false,
    sortOptions: [],
    sortValue: 'manual',
    selectSort: vi.fn(),
    closeSortModal: vi.fn(),
  };
  const clipboard = {
    copiedAction: null as string | null,
    copiedToName: null as string | null,
    copyList: vi.fn(),
    copyPickerVisible: false,
    copyToList: vi.fn(),
    closeCopyPicker: vi.fn(),
    openCopyPicker: vi.fn(),
  };
  const editing = {
    editing: null,
    editingExclusiveNames: new Set<string>(),
    setEditing: vi.fn(),
    saveEdit: vi.fn(),
    deleteItem: vi.fn(),
  };
  const batch = {
    clearCompletedVisible: false,
    openClearCompleted: vi.fn(),
    closeClearCompleted: vi.fn(),
    completeAll: vi.fn(),
    uncompleteAll: vi.fn(),
    clearCompleted: vi.fn(),
  };
  const progress = {
    done: 1,
    total: 2,
    pct: 50,
    countPercentText: '50,00',
    valueProgress: undefined,
  };
  return {
    search,
    select,
    dragResult,
    dragOrder: vi.fn(),
    scroll,
    itemScroll: vi.fn(),
    sort,
    itemSort: vi.fn(),
    clipboard,
    clipboardCopy: vi.fn(),
    editing,
    itemEditing: vi.fn(),
    batch,
    batchItemActions: vi.fn(),
    progress,
    listDetailProgress: vi.fn(),
    selectSearchHeader: vi.fn(),
    mergeNotice: false,
    mergeNoticeHook: vi.fn(),
    itemRow: null as Record<string, unknown> | null,
  };
});

vi.mock('../../src/components/ListDetailItemRow', () => ({
  default: (props: Record<string, unknown>) => {
    mocks.itemRow = props;
    return <Text testID="mock-item-row">{(props.item as Item).name}</Text>;
  },
}));

vi.mock('../../src/hooks/useScreenSearch', () => ({
  useScreenSearch: () => mocks.search,
}));

vi.mock('../../src/hooks/useSelectMode', () => ({
  useSelectMode: () => mocks.select,
}));

vi.mock('../../src/hooks/useSelectSearchHeader', () => ({
  useSelectSearchHeader: mocks.selectSearchHeader,
}));

vi.mock('../../src/hooks/useDragOrder', () => ({
  useDragOrder: (...args: unknown[]) => {
    mocks.dragOrder(...args);
    return mocks.dragResult;
  },
}));

vi.mock('../../src/hooks/useItemSort', () => ({
  useItemSort: (...args: unknown[]) => {
    mocks.itemSort(...args);
    return mocks.sort;
  },
}));

vi.mock('../../src/hooks/useItemScroll', () => ({
  useItemScroll: (...args: unknown[]) => {
    mocks.itemScroll(...args);
    return mocks.scroll;
  },
}));

vi.mock('../../src/hooks/useClipboardCopy', () => ({
  useClipboardCopy: (...args: unknown[]) => {
    mocks.clipboardCopy(...args);
    return mocks.clipboard;
  },
}));

vi.mock('../../src/hooks/useMergeNotice', () => ({
  useMergeNotice: (...args: unknown[]) => {
    mocks.mergeNoticeHook(...args);
    return mocks.mergeNotice;
  },
}));

vi.mock('../../src/hooks/useItemEditing', () => ({
  useItemEditing: (...args: unknown[]) => {
    mocks.itemEditing(...args);
    return mocks.editing;
  },
}));

vi.mock('../../src/hooks/useBatchItemActions', () => ({
  useBatchItemActions: (...args: unknown[]) => {
    mocks.batchItemActions(...args);
    return mocks.batch;
  },
}));

vi.mock('../../src/hooks/useListDetailProgress', () => ({
  useListDetailProgress: (...args: unknown[]) => {
    mocks.listDetailProgress(...args);
    return mocks.progress;
  },
}));

function makeStore() {
  return {
    removeMany: vi.fn(async () => {}),
    update: vi.fn(async () => {}),
    remove: vi.fn(async () => {}),
    reorder: vi.fn(async () => {}),
    toggle: vi.fn(async () => {}),
    setAllChecked: vi.fn(async () => {}),
    deleteCompleted: vi.fn(async () => {}),
  };
}

function makeOptions(
  store: ReturnType<typeof makeStore>,
  overrides: Partial<Parameters<typeof useListDetailItemControls>[0]> = {},
): Parameters<typeof useListDetailItemControls>[0] {
  return {
    list: LIST,
    items: [ITEM, BREAD],
    store: store as never,
    refresh: vi.fn(async () => true),
    navigation: {} as NavigationProp<'ListDetail'>,
    listFormat: LIST_FORMAT,
    locked: false,
    keyboardOpen: false,
    notice: undefined,
    ...overrides,
  };
}

function renderControls(options: Parameters<typeof useListDetailItemControls>[0]) {
  return renderHook(
    (props: Parameters<typeof useListDetailItemControls>[0]) => useListDetailItemControls(props),
    { initialProps: options },
  );
}

describe('useListDetailItemControls', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.search.searchActive = false;
    mocks.search.query = '';
    mocks.select.selectMode = false;
    mocks.select.selectedIds = new Set<number>();
    mocks.dragResult.display = [];
    mocks.dragResult.onDragEnd = vi.fn();
    mocks.sort.displayItems = [];
    mocks.clipboard.copiedAction = null;
    mocks.clipboard.copiedToName = null;
    mocks.mergeNotice = false;
    mocks.itemRow = null;
  });

  it('wires search/select state and select-search header flags', async () => {
    mocks.search.searchActive = true;
    mocks.search.query = 'milk';
    mocks.select.selectMode = true;
    mocks.select.selectedIds = new Set([1]);
    const store = makeStore();
    const options = makeOptions(store);
    const { result, rerender } = await renderControls(options);

    expect(result.current.searchActive).toBe(true);
    expect(result.current.query).toBe('milk');
    expect(result.current.setQuery).toBe(mocks.search.setQuery);
    expect(result.current.openSearch).toBe(mocks.search.openSearch);
    expect(result.current.closeSearch).toBe(mocks.search.closeSearch);
    expect(result.current.select).toBe(mocks.select);
    expect(result.current.selectMode).toBe(true);
    expect(result.current.selectedIds).toBe(mocks.select.selectedIds);
    expect(mocks.selectSearchHeader).toHaveBeenCalledWith({
      navigation: options.navigation,
      searchActive: true,
      onSearchClose: mocks.search.closeSearch,
      onSearchToggle: mocks.search.openSearch,
      selectMode: true,
      visible: true,
      showSelect: true,
      showSearch: true,
      onToggleSelect: mocks.select.toggleSelectMode,
    });

    options.items = [];
    await rerender(options);
    expect(mocks.selectSearchHeader).toHaveBeenLastCalledWith(
      expect.objectContaining({ visible: false, showSelect: false, showSearch: false }),
    );
  });

  it('normalizes existing names, filters items and wires drag/sort ids', async () => {
    mocks.search.query = 'mil';
    mocks.sort.displayItems = [ITEM];
    mocks.dragResult.display = [ITEM, BREAD];
    const store = makeStore();
    const options = makeOptions(store);
    const { result } = await renderControls(options);

    expect([...result.current.existingNames].sort()).toEqual(['bread', 'milk']);
    expect(result.current.filteredItems).toEqual([ITEM]);
    const dragCallback = mocks.dragOrder.mock.calls[0][1] as (ids: number[]) => void;
    dragCallback([2, 1]);
    expect(store.reorder).toHaveBeenCalledWith([2, 1]);
    expect(result.current.handleDragEnd).toBe(mocks.dragResult.onDragEnd);
    expect(mocks.itemSort).toHaveBeenCalledWith({
      filteredItems: [ITEM],
      dragItems: [ITEM, BREAD],
    });
    expect(result.current.displayItems).toBe(mocks.sort.displayItems);
    expect(result.current.selectableItemIds).toEqual([1]);
  });

  it('wires scroll, clipboard, merge notice, editing, batch and progress state', async () => {
    mocks.mergeNotice = true;
    mocks.clipboard.copiedAction = 'names';
    mocks.clipboard.copiedToName = 'Recipes';
    const store = makeStore();
    const options = makeOptions(store, {
      list: { ...LIST, kind: 'numeric' },
      keyboardOpen: true,
      notice: 'merged',
    });
    const { result } = await renderControls(options);

    expect(mocks.itemScroll).toHaveBeenCalledWith({
      scrollRef: result.current.itemsScrollRef,
      keyboardOpen: true,
    });
    expect(result.current.handleItemsScroll).toBe(mocks.scroll.onScroll);
    expect(result.current.handleItemsLayout).toBe(mocks.scroll.onLayout);
    expect(result.current.handleItemsContentSize).toBe(mocks.scroll.onContentSizeChange);
    expect(mocks.clipboardCopy).toHaveBeenCalledWith({
      list: options.list,
      items: options.items,
      refresh: options.refresh,
    });
    expect(result.current.clipboard).toBe(mocks.clipboard);
    expect(result.current.copiedAction).toBe('names');
    expect(result.current.copiedToName).toBe('Recipes');
    expect(result.current.copyList).toBe(mocks.clipboard.copyList);
    expect(mocks.mergeNoticeHook).toHaveBeenCalledWith('merged');
    expect(result.current.mergeNoticeVisible).toBe(true);
    expect(mocks.itemEditing).toHaveBeenCalledWith({
      items: options.items,
      update: store.update,
      remove: store.remove,
    });
    expect(result.current.editing).toBe(mocks.editing);
    expect(mocks.batchItemActions).toHaveBeenCalledWith({
      setAllChecked: store.setAllChecked,
      deleteCompleted: store.deleteCompleted,
    });
    expect(result.current.batch).toBe(mocks.batch);
    expect(result.current.completeAll).toBe(mocks.batch.completeAll);
    expect(result.current.uncompleteAll).toBe(mocks.batch.uncompleteAll);
    expect(result.current.openClearCompleted).toBe(mocks.batch.openClearCompleted);
    expect(result.current.numeric).toBe(true);
    expect(mocks.listDetailProgress).toHaveBeenCalledWith(options.items, true, LIST_FORMAT);
    expect(result.current.done).toBe(mocks.progress.done);
    expect(result.current.total).toBe(mocks.progress.total);
    expect(result.current.pct).toBe(mocks.progress.pct);
    expect(result.current.countPercentText).toBe(mocks.progress.countPercentText);
    expect(result.current.valueProgress).toBe(mocks.progress.valueProgress);
  });

  it('handleAdded ignores nulls, closes hidden searches and reveals added rows', async () => {
    mocks.search.query = 'mil';
    const store = makeStore();
    const options = makeOptions(store);
    const { result } = await renderControls(options);

    result.current.handleAdded(null);
    expect(mocks.scroll.requestReveal).not.toHaveBeenCalled();
    expect(mocks.search.closeSearch).not.toHaveBeenCalled();

    result.current.handleAdded(BREAD);
    expect(mocks.search.closeSearch).toHaveBeenCalledTimes(1);
    expect(mocks.scroll.requestReveal).toHaveBeenCalledWith(BREAD.id);

    mocks.search.closeSearch.mockClear();
    result.current.handleAdded(ITEM);
    expect(mocks.search.closeSearch).not.toHaveBeenCalled();
    expect(mocks.scroll.requestReveal).toHaveBeenCalledWith(ITEM.id);
  });

  it('builds item row renderer forwarding and derives the no-results state', async () => {
    mocks.search.searchActive = true;
    mocks.search.query = 'zzz';
    mocks.select.selectMode = true;
    mocks.select.selectedIds = new Set([1]);
    const store = makeStore();
    const options = makeOptions(store, { list: { ...LIST, kind: 'numeric' } });
    const { result, rerender } = await renderControls(options);

    expect(result.current.noResults).toBe(true);
    const element = result.current.renderItem({ item: ITEM } as never);
    const view = await render(<>{element}</>);
    expect(view.getByText('Milk')).toBeTruthy();
    expect(mocks.itemRow).toMatchObject({
      item: ITEM,
      selectMode: true,
      selected: true,
      numeric: true,
      amountFormat: LIST_FORMAT,
      registerRow: mocks.scroll.registerRow,
      onToggleItem: mocks.select.toggleItem,
      onToggle: store.toggle,
      onEditItem: mocks.editing.setEditing,
    });

    mocks.search.query = '';
    await rerender(options);
    expect(result.current.noResults).toBe(false);

    mocks.search.searchActive = false;
    mocks.search.query = 'zzz';
    await rerender(options);
    expect(result.current.noResults).toBe(false);
  });
});
