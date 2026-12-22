import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react-native';
import { useListDetailSearchSelection } from '../../src/hooks/useListDetailSearchSelection';
import type { NavigationProp } from '../../src/constants/types';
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

const BREAD: Item = { ...ITEM, id: 2, name: 'Bread', position: 1 };

const mocks = vi.hoisted(() => ({
  search: {
    searchActive: false,
    query: '',
    setQuery: vi.fn(),
    openSearch: vi.fn(),
    closeSearch: vi.fn(),
  },
  select: {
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
  },
  selectModeHook: vi.fn(),
  selectSearchHeader: vi.fn(),
}));

vi.mock('../../src/hooks/useScreenSearch', () => ({
  useScreenSearch: () => mocks.search,
}));

vi.mock('../../src/hooks/useSelectMode', () => ({
  useSelectMode: (...args: unknown[]) => {
    mocks.selectModeHook(...args);
    return mocks.select;
  },
}));

vi.mock('../../src/hooks/useSelectSearchHeader', () => ({
  useSelectSearchHeader: (...args: unknown[]) => mocks.selectSearchHeader(...args),
}));

function makeOptions(overrides: Partial<Parameters<typeof useListDetailSearchSelection>[0]> = {}) {
  return {
    items: [ITEM, BREAD],
    removeMany: vi.fn(async () => {}),
    refresh: vi.fn(async () => true),
    navigation: {} as NavigationProp<'ListDetail'>,
    ...overrides,
  };
}

describe('useListDetailSearchSelection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.search.searchActive = false;
    mocks.search.query = '';
    mocks.select.selectMode = false;
    mocks.select.selectedIds = new Set<number>();
  });

  it('wires search/select state, header flags and returns select fields', async () => {
    mocks.search.searchActive = true;
    mocks.search.query = 'milk';
    mocks.select.selectMode = true;
    mocks.select.selectedIds = new Set([1]);
    const options = makeOptions();
    const { result } = await renderHook(() => useListDetailSearchSelection(options));

    expect(mocks.selectModeHook).toHaveBeenCalledWith({
      deleteMany: options.removeMany,
      afterDelete: options.refresh,
    });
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
    expect(result.current).toMatchObject({
      searchActive: true,
      query: 'milk',
      setQuery: mocks.search.setQuery,
      openSearch: mocks.search.openSearch,
      closeSearch: mocks.search.closeSearch,
      select: mocks.select,
      selectMode: true,
      selectedIds: mocks.select.selectedIds,
      toggleItem: mocks.select.toggleItem,
      toggleSelectMode: mocks.select.toggleSelectMode,
      toggleSelectAll: mocks.select.toggleSelectAll,
      exitSelectMode: mocks.select.exitSelectMode,
      openDeleteConfirm: mocks.select.openDeleteConfirm,
    });
  });

  it('updates select-search header visibility when items become empty', async () => {
    const options = makeOptions();
    const { rerender } = await renderHook(
      (props: Parameters<typeof useListDetailSearchSelection>[0]) =>
        useListDetailSearchSelection(props),
      { initialProps: options },
    );
    expect(mocks.selectSearchHeader).toHaveBeenLastCalledWith(expect.objectContaining({
      visible: true,
      showSelect: true,
      showSearch: true,
    }));

    await rerender(makeOptions({ items: [] }));
    expect(mocks.selectSearchHeader).toHaveBeenLastCalledWith(expect.objectContaining({
      visible: false,
      showSelect: false,
      showSearch: false,
    }));
  });

  it('normalizes existing names and filters items by query', async () => {
    const items = [
      { ...ITEM, name: ' Milk ' },
      { ...BREAD, name: 'milk' },
      { ...ITEM, id: 3, name: 'Bread' },
    ];
    mocks.search.query = 'mil';
    const { result, rerender } = await renderHook(
      (props: Parameters<typeof useListDetailSearchSelection>[0]) =>
        useListDetailSearchSelection(props),
      { initialProps: makeOptions({ items }) },
    );

    expect([...result.current.existingNames].sort()).toEqual(['bread', 'milk']);
    expect(result.current.filteredItems).toEqual([items[0], items[1]]);

    mocks.search.query = 'bre';
    await rerender(makeOptions({ items }));
    expect(result.current.filteredItems).toEqual([items[2]]);
  });

  it('reconciles selection to filtered item ids only while select mode is active', async () => {
    const { rerender } = await renderHook(
      (props: Parameters<typeof useListDetailSearchSelection>[0]) =>
        useListDetailSearchSelection(props),
      { initialProps: makeOptions() },
    );
    expect(mocks.select.reconcileSelection).not.toHaveBeenCalled();

    mocks.select.selectMode = true;
    mocks.search.query = 'milk';
    await rerender(makeOptions());
    expect(mocks.select.reconcileSelection).toHaveBeenLastCalledWith([1]);

    mocks.search.query = 'bread';
    await rerender(makeOptions());
    expect(mocks.select.reconcileSelection).toHaveBeenLastCalledWith([2]);
  });

  it('updates returned search and selection state on rerender', async () => {
    const options = makeOptions();
    const { result, rerender } = await renderHook(
      (props: Parameters<typeof useListDetailSearchSelection>[0]) =>
        useListDetailSearchSelection(props),
      { initialProps: options },
    );
    expect(result.current.searchActive).toBe(false);
    expect(result.current.selectMode).toBe(false);

    mocks.search.searchActive = true;
    mocks.search.query = 'milk';
    mocks.select.selectMode = true;
    mocks.select.selectedIds = new Set([1]);
    await rerender(options);

    expect(result.current.searchActive).toBe(true);
    expect(result.current.query).toBe('milk');
    expect(result.current.selectMode).toBe(true);
    expect(result.current.selectedIds).toBe(mocks.select.selectedIds);
    expect(mocks.selectSearchHeader).toHaveBeenLastCalledWith(expect.objectContaining({
      searchActive: true,
      selectMode: true,
      visible: true,
    }));
  });

  it('forwards updated callbacks and navigation on rerender', async () => {
    const first = makeOptions();
    const { rerender } = await renderHook(
      (props: Parameters<typeof useListDetailSearchSelection>[0]) =>
        useListDetailSearchSelection(props),
      { initialProps: first },
    );

    const next = makeOptions();
    await rerender(next);
    expect(mocks.selectModeHook).toHaveBeenLastCalledWith({
      deleteMany: next.removeMany,
      afterDelete: next.refresh,
    });
    expect(mocks.selectSearchHeader).toHaveBeenLastCalledWith(expect.objectContaining({
      navigation: next.navigation,
    }));
  });
});
