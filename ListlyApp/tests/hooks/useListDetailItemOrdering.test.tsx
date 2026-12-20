import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react-native';
import { useListDetailItemOrdering } from '../../src/hooks/useListDetailItemOrdering';
import { AMOUNT_FORMATS } from '../../src/constants/types';
import { CURRENCY_NONE } from '../../src/constants/currencies';
import type { Item } from '../../src/database/types';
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

const LIST_FORMAT: Required<AmountFormatOptions> = {
  currency: CURRENCY_NONE,
  amountFormat: AMOUNT_FORMATS.comma,
};

const mocks = vi.hoisted(() => ({
  dragResult: { display: [] as Item[], onDragEnd: vi.fn() },
  dragOrder: vi.fn(),
  sort: {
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
  },
  itemSort: vi.fn(),
  scroll: {
    registerRow: vi.fn(),
    requestReveal: vi.fn(),
    onScroll: vi.fn(),
    onLayout: vi.fn(),
    onContentSizeChange: vi.fn(),
  },
  itemScroll: vi.fn(),
  progress: {
    done: 1,
    total: 2,
    pct: 50,
    countPercentText: '50,00',
    valueProgress: 50,
  },
  listDetailProgress: vi.fn(),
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

vi.mock('../../src/hooks/useListDetailProgress', () => ({
  useListDetailProgress: (...args: unknown[]) => {
    mocks.listDetailProgress(...args);
    return mocks.progress;
  },
}));

function makeOptions(overrides: Partial<Parameters<typeof useListDetailItemOrdering>[0]> = {}) {
  return {
    filteredItems: [ITEM, BREAD],
    items: [ITEM, BREAD],
    reorder: vi.fn(async () => {}),
    keyboardOpen: false,
    numeric: false,
    listFormat: LIST_FORMAT,
    ...overrides,
  };
}

describe('useListDetailItemOrdering', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.dragResult.display = [ITEM, BREAD];
    mocks.dragResult.onDragEnd = vi.fn();
    mocks.sort.displayItems = [ITEM, BREAD];
  });

  it('wires drag reorder and sort results', async () => {
    const options = makeOptions();
    const { result } = await renderHook(() => useListDetailItemOrdering(options));

    expect(mocks.dragOrder).toHaveBeenCalledWith(options.filteredItems, expect.any(Function));
    const dragCallback = mocks.dragOrder.mock.calls[0][1] as (ids: number[]) => void;
    dragCallback([2, 1]);
    expect(options.reorder).toHaveBeenCalledWith([2, 1]);

    expect(mocks.itemSort).toHaveBeenCalledWith({
      filteredItems: options.filteredItems,
      dragItems: [ITEM, BREAD],
    });
    expect(result.current.handleDragEnd).toBe(mocks.dragResult.onDragEnd);
    expect(result.current.sort).toBe(mocks.sort);
    expect(result.current.sortLabel).toBe(mocks.sort.sortLabel);
    expect(result.current.sortActive).toBe(false);
    expect(result.current.sortDirection).toBe('asc');
    expect(result.current.openSortModal).toBe(mocks.sort.openSortModal);
  });

  it('derives selectable ids from display items and updates on rerender', async () => {
    const options = makeOptions();
    const { result, rerender } = await renderHook(
      (props: Parameters<typeof useListDetailItemOrdering>[0]) =>
        useListDetailItemOrdering(props),
      { initialProps: options },
    );
    expect(result.current.displayItems).toBe(mocks.sort.displayItems);
    expect(result.current.selectableItemIds).toEqual([1, 2]);

    mocks.sort.displayItems = [BREAD];
    await rerender(options);
    expect(result.current.displayItems).toEqual([BREAD]);
    expect(result.current.selectableItemIds).toEqual([2]);
  });

  it('wires item scroll and returns its handlers', async () => {
    const options = makeOptions({ keyboardOpen: true });
    const { result } = await renderHook(() => useListDetailItemOrdering(options));

    expect(mocks.itemScroll).toHaveBeenCalledWith({
      scrollRef: result.current.itemsScrollRef,
      keyboardOpen: true,
    });
    expect(result.current.registerRow).toBe(mocks.scroll.registerRow);
    expect(result.current.requestReveal).toBe(mocks.scroll.requestReveal);
    expect(result.current.handleItemsScroll).toBe(mocks.scroll.onScroll);
    expect(result.current.handleItemsLayout).toBe(mocks.scroll.onLayout);
    expect(result.current.handleItemsContentSize).toBe(mocks.scroll.onContentSizeChange);
  });

  it('forwards progress inputs and updates them on rerender', async () => {
    const options = makeOptions({ numeric: true });
    const { result, rerender } = await renderHook(
      (props: Parameters<typeof useListDetailItemOrdering>[0]) =>
        useListDetailItemOrdering(props),
      { initialProps: options },
    );
    expect(mocks.listDetailProgress).toHaveBeenCalledWith(options.items, true, LIST_FORMAT);
    expect(result.current).toMatchObject({
      done: 1,
      total: 2,
      pct: 50,
      countPercentText: '50,00',
      valueProgress: 50,
    });

    const nextFormat = { currency: CURRENCY_NONE, amountFormat: AMOUNT_FORMATS.dot } as Required<AmountFormatOptions>;
    mocks.progress.done = 2;
    mocks.progress.total = 2;
    mocks.progress.pct = 100;
    mocks.progress.countPercentText = '100,00';
    mocks.progress.valueProgress = 100;
    await rerender(makeOptions({ numeric: false, listFormat: nextFormat }));
    expect(mocks.listDetailProgress).toHaveBeenLastCalledWith(options.items, false, nextFormat);
    expect(result.current).toMatchObject({
      done: 2,
      total: 2,
      pct: 100,
      countPercentText: '100,00',
      valueProgress: 100,
    });
  });

  it('forwards updated options and callbacks on rerender', async () => {
    const first = makeOptions();
    const { rerender } = await renderHook(
      (props: Parameters<typeof useListDetailItemOrdering>[0]) =>
        useListDetailItemOrdering(props),
      { initialProps: first },
    );

    const next = makeOptions({
      filteredItems: [BREAD],
      items: [BREAD],
      keyboardOpen: true,
      numeric: true,
    });
    await rerender(next);
    expect(mocks.dragOrder).toHaveBeenLastCalledWith(next.filteredItems, expect.any(Function));
    expect(mocks.itemSort).toHaveBeenLastCalledWith({
      filteredItems: next.filteredItems,
      dragItems: mocks.dragResult.display,
    });
    expect(mocks.itemScroll).toHaveBeenLastCalledWith(expect.objectContaining({ keyboardOpen: true }));
    expect(mocks.listDetailProgress).toHaveBeenLastCalledWith(next.items, true, LIST_FORMAT);

    const nextCallback = mocks.dragOrder.mock.calls.at(-1)?.[1] as (ids: number[]) => void;
    nextCallback([2]);
    expect(next.reorder).toHaveBeenCalledWith([2]);
    expect(first.reorder).not.toHaveBeenCalled();
  });
});
