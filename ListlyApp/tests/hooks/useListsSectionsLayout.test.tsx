import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Dimensions } from 'react-native';
import { renderHook } from '@testing-library/react-native';
import { useListsSectionsLayout } from '../../src/hooks/useListsSectionsLayout';
import type { ListsDragHandlers } from '../../src/hooks/useListsDrag';
import type { CollectionWithCounts, ListWithCounts } from '../../src/database/types';
import { GRID_GAP, LIST_ROW_GAP } from '../../src/components/componentStyles';
import { columnCount } from '../../src/utils/listsSection';

const COLUMNS = columnCount(Dimensions.get('window').width);

const { captured, renderItem, renderCollection } = vi.hoisted(() => ({
  captured: { options: null as Record<string, unknown> | null },
  renderItem: vi.fn(),
  renderCollection: vi.fn(),
}));

vi.mock('../../src/hooks/useListsSectionTiles', () => ({
  useListsSectionTiles: (options: Record<string, unknown>) => {
    captured.options = options;
    return { renderItem, renderCollection };
  },
}));

const COLLECTION: CollectionWithCounts = {
  id: 10,
  name: 'Home',
  color: '#A855F7',
  icon: 'home-outline',
  created_at: '2026-01-01',
  position: 0,
  pinned: 0,
  total: 2,
  completed: 1,
};

const COLLECTION2: CollectionWithCounts = { ...COLLECTION, id: 11, name: 'Garden', position: 1 };

const LIST: ListWithCounts = {
  id: 1,
  name: 'Groceries',
  color: '#22D3EE',
  icon: 'cart-outline',
  collection_id: null,
  created_at: '2026-01-01',
  position: 0,
  pinned: 0,
  kind: 'standard',
  total: 2,
  completed: 1,
};

const LIST2: ListWithCounts = { ...LIST, id: 2, name: 'Work', position: 1 };

function makeDrag(overrides: Partial<ListsDragHandlers> = {}): ListsDragHandlers {
  return {
    displayLists: [LIST, LIST2],
    displayCollections: [COLLECTION, COLLECTION2],
    isDragging: false,
    draggingId: null,
    handleDragEnd: vi.fn(),
    handleListsDragStart: vi.fn(),
    handleCollectionsDragStart: vi.fn(),
    handleCollectionsDragEnd: vi.fn(),
    handleListMove: vi.fn(),
    moveCollectionBy: vi.fn(),
    handleActiveItemDropped: vi.fn(),
    resetDragState: vi.fn(),
    ...overrides,
  } as unknown as ListsDragHandlers;
}

function baseOptions(overrides: Partial<Parameters<typeof useListsSectionsLayout>[0]> = {}) {
  return {
    mode: 'home' as const,
    variant: 'grid' as const,
    collectionsVariant: 'grid' as const,
    searching: false,
    selectMode: false,
    selectedIds: new Set<number>(),
    selectedCollectionIds: new Set<number>(),
    onToggleItem: vi.fn(),
    onToggleCollection: vi.fn(),
    collections: [COLLECTION, COLLECTION2],
    lockedListIds: new Set<number>(),
    drag: makeDrag(),
    ...overrides,
  };
}

describe('useListsSectionsLayout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    captured.options = null;
  });

  it('builds home grid section props from drag state', async () => {
    const options = baseOptions();
    const { result } = await renderHook(() => useListsSectionsLayout(options));
    const content = result.current;
    const drag = options.drag;

    expect(content.hasContent).toBe(true);
    expect(content.mode).toBe('home');
    expect(content.searching).toBe(false);
    expect(content.selectMode).toBe(false);
    expect(content.scrollRef).toBeDefined();
    expect(content.onScrollBeginDrag).toBe(drag.resetDragState);

    expect(content.collectionsSection).toMatchObject({
      showTitle: true,
      showGrid: true,
      gridKey: `collections-${COLUMNS}-10-11`,
      data: drag.displayCollections,
      renderItem: renderCollection,
      columns: COLUMNS,
      sortEnabled: true,
      columnGap: GRID_GAP,
      rowGap: GRID_GAP,
      onDragEnd: drag.handleCollectionsDragEnd,
      onDragStart: drag.handleCollectionsDragStart,
      onActiveItemDropped: drag.handleActiveItemDropped,
    });
    expect(content.listsSection).toMatchObject({
      showTitle: true,
      showGrid: true,
      gridKey: `grid-${COLUMNS}-1-2`,
      data: drag.displayLists,
      renderItem,
      columns: COLUMNS,
      sortEnabled: true,
      columnGap: GRID_GAP,
      rowGap: GRID_GAP,
      onDragEnd: drag.handleDragEnd,
      onDragStart: drag.handleListsDragStart,
      onActiveItemDropped: drag.handleActiveItemDropped,
    });

    expect(captured.options).toMatchObject({
      mode: 'home',
      isGrid: true,
      isCollectionsGrid: true,
      selectMode: false,
      selectedIds: options.selectedIds,
      selectedCollectionIds: options.selectedCollectionIds,
      collections: options.collections,
      displayLists: drag.displayLists,
      displayCollections: drag.displayCollections,
      lockedListIds: options.lockedListIds,
      isDragging: false,
      draggingId: null,
      canReorderLists: true,
      canReorderCollections: true,
      handleListMove: drag.handleListMove,
      moveCollectionBy: drag.moveCollectionBy,
    });
  });

  it('uses list-layout keys, single columns, row gaps and non-home title flags', async () => {
    const options = baseOptions({
      mode: 'lists',
      variant: 'list',
      collectionsVariant: 'list',
      collections: [COLLECTION],
      drag: makeDrag({ displayLists: [LIST], displayCollections: [COLLECTION] }),
    });
    const { result } = await renderHook(() => useListsSectionsLayout(options));
    const content = result.current;

    expect(content.collectionsSection).toMatchObject({
      showTitle: false,
      showGrid: false,
      gridKey: 'collections-list-10',
      columns: 1,
      sortEnabled: false,
      columnGap: 0,
      rowGap: LIST_ROW_GAP,
    });
    expect(content.listsSection).toMatchObject({
      showTitle: false,
      showGrid: true,
      gridKey: 'list-1',
      columns: 1,
      sortEnabled: false,
      columnGap: 0,
      rowGap: LIST_ROW_GAP,
    });
    expect(captured.options).toMatchObject({ isGrid: false, isCollectionsGrid: false });
  });

  it('marks collection detail with member lists and no collections section', async () => {
    const options = baseOptions({
      mode: 'collection',
      collections: [COLLECTION],
      drag: makeDrag({ displayCollections: [COLLECTION] }),
    });
    const { result } = await renderHook(() => useListsSectionsLayout(options));
    const content = result.current;

    expect(content.collectionsSection.showTitle).toBe(false);
    expect(content.collectionsSection.showGrid).toBe(false);
    expect(content.listsSection.showTitle).toBe(false);
    expect(content.listsSection.showGrid).toBe(true);
    expect(content.listsSection.sortEnabled).toBe(true);
  });

  it('disables sorting for a single list on Home and Collection detail', async () => {
    const home = await renderHook(() => useListsSectionsLayout(baseOptions({
      drag: makeDrag({ displayLists: [LIST] }),
    })));
    expect(home.result.current.listsSection.sortEnabled).toBe(false);

    const detail = await renderHook(() => useListsSectionsLayout(baseOptions({
      mode: 'collection',
      collections: [COLLECTION],
      drag: makeDrag({ displayLists: [LIST], displayCollections: [COLLECTION] }),
    })));
    expect(detail.result.current.listsSection.sortEnabled).toBe(false);
  });

  it('forwards selection/drag options to tile renderers and disables sorting while selecting or searching', async () => {
    const options = baseOptions({
      selectMode: true,
      searching: true,
      selectedIds: new Set([1]),
      selectedCollectionIds: new Set([10]),
      lockedListIds: new Set([2]),
      drag: makeDrag({
        isDragging: true,
        draggingId: 1,
      }),
    });
    const { result } = await renderHook(() => useListsSectionsLayout(options));

    expect(captured.options).toMatchObject({
      selectMode: true,
      selectedIds: options.selectedIds,
      selectedCollectionIds: options.selectedCollectionIds,
      lockedListIds: options.lockedListIds,
      isDragging: true,
      draggingId: 1,
      canReorderLists: false,
      canReorderCollections: false,
    });
    expect(result.current.collectionsSection.sortEnabled).toBe(false);
    expect(result.current.listsSection.sortEnabled).toBe(false);
    expect(result.current.onScrollBeginDrag).toBe(options.drag.resetDragState);
  });

  it('updates layout keys on rerender and keeps keys frozen while dragging', async () => {
    const firstDrag = makeDrag({ displayLists: [LIST, LIST2] });
    const options = baseOptions({ drag: firstDrag });
    const { result, rerender } = await renderHook(
      (props: Parameters<typeof useListsSectionsLayout>[0]) => useListsSectionsLayout(props),
      { initialProps: options },
    );

    expect(result.current.listsSection.gridKey).toBe(`grid-${COLUMNS}-1-2`);
    expect(result.current.collectionsSection.gridKey).toBe(`collections-${COLUMNS}-10-11`);

    const draggingDrag = makeDrag({
      displayLists: [LIST2, LIST],
      displayCollections: [COLLECTION2, COLLECTION],
      isDragging: true,
    });
    const draggingOptions = baseOptions({
      variant: 'list',
      collectionsVariant: 'list',
      drag: draggingDrag,
    });
    await rerender(draggingOptions);
    expect(result.current.listsSection.data).toEqual([LIST2, LIST]);
    expect(result.current.listsSection.gridKey).toBe('list-1-2');
    expect(result.current.collectionsSection.gridKey).toBe('collections-list-10-11');
    expect(result.current.listsSection.columns).toBe(1);
    expect(result.current.listsSection.columnGap).toBe(0);
    expect(result.current.onScrollBeginDrag).toBe(draggingDrag.resetDragState);

    const settledDrag = makeDrag({
      displayLists: [LIST2, LIST],
      displayCollections: [COLLECTION2, COLLECTION],
      isDragging: false,
    });
    await rerender(baseOptions({
      variant: 'list',
      collectionsVariant: 'list',
      drag: settledDrag,
    }));
    expect(result.current.listsSection.gridKey).toBe('list-2-1');
    expect(result.current.collectionsSection.gridKey).toBe('collections-list-11-10');
  });
});
