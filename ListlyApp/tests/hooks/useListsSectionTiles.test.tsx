import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Text } from 'react-native';
import { render, renderHook } from '@testing-library/react-native';
import { useListsSectionTiles } from '../../src/hooks/useListsSectionTiles';
import type { ListSectionTileProps } from '../../src/components/ListSectionTile';
import type { CollectionSectionTileProps } from '../../src/components/CollectionSectionTile';
import { ROUTES } from '../../src/constants/types';
import type { CollectionWithCounts, ListWithCounts } from '../../src/database/types';

const { navigate, captured } = vi.hoisted(() => ({
  navigate: vi.fn(),
  captured: {
    listTile: null as Record<string, unknown> | null,
    collectionTile: null as Record<string, unknown> | null,
  },
}));

vi.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate }),
}));

vi.mock('../../src/components/ListSectionTile', () => ({
  ListSectionTile: (props: Record<string, unknown>) => {
    captured.listTile = props;
    return <Text testID="list-tile">{(props.item as ListWithCounts).name}</Text>;
  },
}));

vi.mock('../../src/components/CollectionSectionTile', () => ({
  CollectionSectionTile: (props: Record<string, unknown>) => {
    captured.collectionTile = props;
    return <Text testID="collection-tile">{(props.item as CollectionWithCounts).name}</Text>;
  },
}));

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
  total: 5,
  completed: 2,
};

const LIST2: ListWithCounts = { ...LIST, id: 2, name: 'Work', position: 1 };

const PINNED: ListWithCounts = { ...LIST, id: 3, name: 'Pinned', pinned: 1, position: 2 };

const COLLECTION: CollectionWithCounts = {
  id: 10,
  name: 'Home',
  color: '#A855F7',
  icon: 'home-outline',
  created_at: '2026-01-01',
  position: 0,
  pinned: 0,
  total: 3,
  completed: 1,
};

const COLLECTION2: CollectionWithCounts = { ...COLLECTION, id: 11, name: 'Garden', position: 1 };

function baseOptions(
  overrides: Partial<Parameters<typeof useListsSectionTiles>[0]> = {},
): Parameters<typeof useListsSectionTiles>[0] {
  return {
    mode: 'home',
    isGrid: true,
    isCollectionsGrid: true,
    selectMode: false,
    selectedIds: new Set(),
    selectedCollectionIds: new Set(),
    onToggleItem: vi.fn(),
    onToggleCollection: vi.fn(),
    collections: [COLLECTION, COLLECTION2],
    displayLists: [LIST, LIST2],
    displayCollections: [COLLECTION, COLLECTION2],
    lockedListIds: new Set(),
    isDragging: false,
    draggingId: null,
    hoverCollectionId: null,
    canReorderLists: true,
    canReorderCollections: true,
    handleListMove: vi.fn(),
    moveCollectionBy: vi.fn(),
    handleZoneEnter: vi.fn(),
    handleZoneLeave: vi.fn(),
    handleZoneDrop: vi.fn(),
    ...overrides,
  };
}

function renderControls(options: Parameters<typeof useListsSectionTiles>[0]) {
  return renderHook(
    (props: Parameters<typeof useListsSectionTiles>[0]) => useListsSectionTiles(props),
    { initialProps: options },
  );
}

describe('useListsSectionTiles', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    captured.listTile = null;
    captured.collectionTile = null;
  });

  it('routes list and collection presses through selection or navigation', async () => {
    const options = baseOptions();
    const { result, rerender } = await renderControls(options);
    await render(<>{result.current.renderItem({ item: LIST } as never)}</>);
    const listProps = captured.listTile as unknown as ListSectionTileProps;
    listProps.onPress(LIST);
    expect(navigate).toHaveBeenLastCalledWith(ROUTES.ListDetail, { listId: LIST.id });

    await render(<>{result.current.renderCollection({ item: COLLECTION } as never)}</>);
    const collectionProps = captured.collectionTile as unknown as CollectionSectionTileProps;
    collectionProps.onPress(COLLECTION);
    expect(navigate).toHaveBeenLastCalledWith(ROUTES.CollectionDetail, {
      collectionId: COLLECTION.id,
    });

    navigate.mockClear();
    const selecting = baseOptions({ selectMode: true });
    await rerender(selecting);
    await render(<>{result.current.renderItem({ item: LIST } as never)}</>);
    (captured.listTile as unknown as ListSectionTileProps).onPress(LIST);
    await render(<>{result.current.renderCollection({ item: COLLECTION } as never)}</>);
    (captured.collectionTile as unknown as CollectionSectionTileProps).onPress(COLLECTION);

    expect(selecting.onToggleItem).toHaveBeenCalledWith(LIST.id);
    expect(selecting.onToggleCollection).toHaveBeenCalledWith(COLLECTION.id);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('maps list tile props and resolves the collection only in lists mode', async () => {
    const listed = { ...LIST, collection_id: COLLECTION.id };
    const options = baseOptions({
      mode: 'lists',
      isGrid: false,
      selectMode: true,
      selectedIds: new Set([listed.id]),
      lockedListIds: new Set([listed.id]),
      displayLists: [listed],
      canReorderLists: false,
    });
    const { result, rerender } = await renderControls(options);
    await render(<>{result.current.renderItem({ item: listed } as never)}</>);
    const listProps = captured.listTile as unknown as ListSectionTileProps;

    expect(listProps).toMatchObject({
      item: listed,
      mode: 'lists',
      selectMode: true,
      selected: true,
      grid: false,
      locked: true,
      collection: COLLECTION,
      pinZoneHint: false,
      onPress: expect.any(Function),
    });
    expect(listProps.moveActions).toBeUndefined();

    await rerender({ ...options, mode: 'home' });
    await render(<>{result.current.renderItem({ item: listed } as never)}</>);
    expect((captured.listTile as unknown as ListSectionTileProps).collection).toBeUndefined();
  });

  it('builds index move actions and computes pin-zone hints while dragging', async () => {
    const options = baseOptions({ displayLists: [LIST, LIST2] });
    const { result, rerender } = await renderControls(options);
    await render(<>{result.current.renderItem({ item: LIST } as never)}</>);
    const firstActions = (captured.listTile as unknown as ListSectionTileProps).moveActions;
    expect(firstActions?.up).toBeUndefined();
    firstActions?.down?.();
    expect(options.handleListMove).toHaveBeenCalledWith(LIST.id, 1);

    await render(<>{result.current.renderItem({ item: LIST2 } as never)}</>);
    const lastActions = (captured.listTile as unknown as ListSectionTileProps).moveActions;
    expect(lastActions?.down).toBeUndefined();
    lastActions?.up?.();
    expect(options.handleListMove).toHaveBeenCalledWith(LIST2.id, -1);

    await rerender({ ...options, canReorderLists: false });
    await render(<>{result.current.renderItem({ item: LIST } as never)}</>);
    expect((captured.listTile as unknown as ListSectionTileProps).moveActions).toBeUndefined();

    const dragOptions = baseOptions({
      displayLists: [PINNED, LIST],
      isDragging: true,
      draggingId: LIST.id,
    });
    await rerender(dragOptions);
    await render(<>{result.current.renderItem({ item: PINNED } as never)}</>);
    expect((captured.listTile as unknown as ListSectionTileProps).pinZoneHint).toBe(true);
    await render(<>{result.current.renderItem({ item: LIST } as never)}</>);
    expect((captured.listTile as unknown as ListSectionTileProps).pinZoneHint).toBe(false);
  });

  it('maps collection tile props, move actions and zone callbacks', async () => {
    const options = baseOptions({
      selectedCollectionIds: new Set([COLLECTION.id]),
      isCollectionsGrid: false,
      hoverCollectionId: COLLECTION2.id,
      displayCollections: [COLLECTION, COLLECTION2],
    });
    const { result } = await renderControls(options);

    await render(<>{result.current.renderCollection({ item: COLLECTION } as never)}</>);
    const first = captured.collectionTile as unknown as CollectionSectionTileProps;
    expect(first).toMatchObject({
      item: COLLECTION,
      selectMode: false,
      selected: true,
      grid: false,
      dropTarget: false,
      onPress: expect.any(Function),
      onZoneEnter: options.handleZoneEnter,
      onZoneLeave: options.handleZoneLeave,
      onZoneDrop: options.handleZoneDrop,
    });
    first.moveActions?.down?.();
    expect(options.moveCollectionBy).toHaveBeenCalledWith(COLLECTION.id, 1);

    await render(<>{result.current.renderCollection({ item: COLLECTION2 } as never)}</>);
    const second = captured.collectionTile as unknown as CollectionSectionTileProps;
    expect(second.dropTarget).toBe(true);
    expect(second.moveActions?.down).toBeUndefined();
    second.moveActions?.up?.();
    expect(options.moveCollectionBy).toHaveBeenCalledWith(COLLECTION2.id, -1);
  });

  it('updates renderer outputs and callbacks when options change on rerender', async () => {
    const first = baseOptions();
    const { result, rerender } = await renderControls(first);
    await render(<>{result.current.renderItem({ item: LIST } as never)}</>);
    expect(captured.listTile).toMatchObject({ selected: false, grid: true, mode: 'home' });

    const next = baseOptions({
      mode: 'lists',
      isGrid: false,
      selectMode: true,
      selectedIds: new Set([LIST.id]),
      onToggleItem: vi.fn(),
      handleListMove: vi.fn(),
      hoverCollectionId: COLLECTION.id,
      selectedCollectionIds: new Set([COLLECTION.id]),
    });
    await rerender(next);
    await render(<>{result.current.renderItem({ item: LIST } as never)}</>);
    const updatedList = captured.listTile as unknown as ListSectionTileProps;
    expect(updatedList).toMatchObject({
      mode: 'lists',
      grid: false,
      selectMode: true,
      selected: true,
    });
    updatedList.onPress(LIST);
    expect(first.onToggleItem).not.toHaveBeenCalled();
    expect(next.onToggleItem).toHaveBeenCalledWith(LIST.id);

    await render(<>{result.current.renderCollection({ item: COLLECTION } as never)}</>);
    expect(captured.collectionTile).toMatchObject({ selected: true, dropTarget: true });
  });
});
