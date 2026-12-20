import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Text } from 'react-native';
import { render, renderHook } from '@testing-library/react-native';
import { useCollectionTileRenderer } from '../../src/hooks/useCollectionTileRenderer';
import type { CollectionSectionTileProps } from '../../src/components/CollectionSectionTile';
import { ROUTES } from '../../src/constants/types';
import type { CollectionWithCounts } from '../../src/database/types';

const { navigate, captured } = vi.hoisted(() => ({
  navigate: vi.fn(),
  captured: { tile: null as Record<string, unknown> | null },
}));

vi.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate }),
}));

vi.mock('../../src/components/CollectionSectionTile', () => ({
  CollectionSectionTile: (props: Record<string, unknown>) => {
    captured.tile = props;
    return <Text testID="collection-tile">{(props.item as CollectionWithCounts).name}</Text>;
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
  total: 3,
  completed: 1,
};

const COLLECTION2: CollectionWithCounts = { ...COLLECTION, id: 11, name: 'Garden', position: 1 };

function baseOptions(
  overrides: Partial<Parameters<typeof useCollectionTileRenderer>[0]> = {},
): Parameters<typeof useCollectionTileRenderer>[0] {
  return {
    isCollectionsGrid: true,
    selectMode: false,
    selectedCollectionIds: new Set(),
    onToggleCollection: vi.fn(),
    displayCollections: [COLLECTION, COLLECTION2],
    hoverCollectionId: null,
    canReorderCollections: true,
    moveCollectionBy: vi.fn(),
    handleZoneEnter: vi.fn(),
    handleZoneLeave: vi.fn(),
    handleZoneDrop: vi.fn(),
    ...overrides,
  };
}

function renderRenderer(options: Parameters<typeof useCollectionTileRenderer>[0]) {
  return renderHook(
    (props: Parameters<typeof useCollectionTileRenderer>[0]) => useCollectionTileRenderer(props),
    { initialProps: options },
  );
}

describe('useCollectionTileRenderer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    captured.tile = null;
  });

  it('routes collection presses through navigation or selection', async () => {
    const options = baseOptions();
    const { result, rerender } = await renderRenderer(options);

    await render(<>{result.current.renderCollection({ item: COLLECTION } as never)}</>);
    (captured.tile as unknown as CollectionSectionTileProps).onPress(COLLECTION);
    expect(navigate).toHaveBeenLastCalledWith(ROUTES.CollectionDetail, {
      collectionId: COLLECTION.id,
    });

    navigate.mockClear();
    const selecting = baseOptions({ selectMode: true });
    await rerender(selecting);
    await render(<>{result.current.renderCollection({ item: COLLECTION } as never)}</>);
    (captured.tile as unknown as CollectionSectionTileProps).onPress(COLLECTION);

    expect(selecting.onToggleCollection).toHaveBeenCalledWith(COLLECTION.id);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('maps collection tile props and hover drop target', async () => {
    const options = baseOptions({
      selectMode: true,
      selectedCollectionIds: new Set([COLLECTION.id]),
      isCollectionsGrid: false,
      hoverCollectionId: COLLECTION2.id,
    });
    const { result } = await renderRenderer(options);

    await render(<>{result.current.renderCollection({ item: COLLECTION } as never)}</>);
    const first = captured.tile as unknown as CollectionSectionTileProps;
    expect(first).toMatchObject({
      item: COLLECTION,
      selectMode: true,
      selected: true,
      grid: false,
      dropTarget: false,
      onPress: expect.any(Function),
    });

    await render(<>{result.current.renderCollection({ item: COLLECTION2 } as never)}</>);
    const second = captured.tile as unknown as CollectionSectionTileProps;
    expect(second).toMatchObject({
      item: COLLECTION2,
      selectMode: true,
      selected: false,
      grid: false,
      dropTarget: true,
    });
  });

  it('builds index move actions and disables them when reordering is off', async () => {
    const options = baseOptions();
    const { result, rerender } = await renderRenderer(options);

    await render(<>{result.current.renderCollection({ item: COLLECTION } as never)}</>);
    const firstActions = (captured.tile as unknown as CollectionSectionTileProps).moveActions;
    expect(firstActions?.up).toBeUndefined();
    firstActions?.down?.();
    expect(options.moveCollectionBy).toHaveBeenCalledWith(COLLECTION.id, 1);

    await render(<>{result.current.renderCollection({ item: COLLECTION2 } as never)}</>);
    const lastActions = (captured.tile as unknown as CollectionSectionTileProps).moveActions;
    expect(lastActions?.down).toBeUndefined();
    lastActions?.up?.();
    expect(options.moveCollectionBy).toHaveBeenCalledWith(COLLECTION2.id, -1);

    await rerender({ ...options, canReorderCollections: false });
    await render(<>{result.current.renderCollection({ item: COLLECTION } as never)}</>);
    expect((captured.tile as unknown as CollectionSectionTileProps).moveActions).toBeUndefined();
  });

  it('forwards zone callbacks unchanged to the collection tile', async () => {
    const options = baseOptions();
    const { result } = await renderRenderer(options);

    await render(<>{result.current.renderCollection({ item: COLLECTION } as never)}</>);
    const tile = captured.tile as unknown as CollectionSectionTileProps;
    expect(tile.onZoneEnter).toBe(options.handleZoneEnter);
    expect(tile.onZoneLeave).toBe(options.handleZoneLeave);
    expect(tile.onZoneDrop).toBe(options.handleZoneDrop);
  });

  it('updates outputs and callbacks when options change on rerender', async () => {
    const first = baseOptions();
    const { result, rerender } = await renderRenderer(first);
    await render(<>{result.current.renderCollection({ item: COLLECTION } as never)}</>);
    expect(captured.tile).toMatchObject({ selected: false, dropTarget: false, grid: true });

    const next = baseOptions({
      selectMode: true,
      selectedCollectionIds: new Set([COLLECTION.id]),
      hoverCollectionId: COLLECTION.id,
      isCollectionsGrid: false,
      onToggleCollection: vi.fn(),
      handleZoneEnter: vi.fn(),
    });
    await rerender(next);
    await render(<>{result.current.renderCollection({ item: COLLECTION } as never)}</>);
    const updated = captured.tile as unknown as CollectionSectionTileProps;
    expect(updated).toMatchObject({ selected: true, dropTarget: true, grid: false, selectMode: true });
    expect(updated.onZoneEnter).toBe(next.handleZoneEnter);
    expect(updated.onZoneEnter).not.toBe(first.handleZoneEnter);
    updated.onPress(COLLECTION);
    expect(first.onToggleCollection).not.toHaveBeenCalled();
    expect(next.onToggleCollection).toHaveBeenCalledWith(COLLECTION.id);
  });
});
