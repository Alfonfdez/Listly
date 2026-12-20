import { describe, expect, it, vi } from 'vitest';
import {
  buildCollectionsSectionProps,
  buildListsSectionProps,
  buildRemoveTargetProps,
} from '../../src/hooks/listsSectionProps';
import { GRID_GAP, LIST_ROW_GAP } from '../../src/components/componentStyles';
import type { CollectionWithCounts, ListWithCounts } from '../../src/database/types';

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

describe('listsSectionProps', () => {
  it('builds the collections grid section with grid keys, columns, gaps and callbacks', () => {
    const renderItem = vi.fn();
    const onDragEnd = vi.fn();
    const onDragStart = vi.fn();
    const props = buildCollectionsSectionProps({
      showTitle: true,
      showGrid: true,
      isCollectionsGrid: true,
      columns: 2,
      collectionsKey: 'home',
      displayCollections: [COLLECTION],
      renderItem: renderItem as never,
      sortEnabled: true,
      onDragEnd: onDragEnd as never,
      onDragStart: onDragStart as never,
    });

    expect(props).toMatchObject({
      showTitle: true,
      showGrid: true,
      gridKey: 'collections-2-home',
      data: [COLLECTION],
      columns: 2,
      sortEnabled: true,
      columnGap: GRID_GAP,
      rowGap: GRID_GAP,
    });
    expect(props.renderItem).toBe(renderItem);
    expect(props.onDragEnd).toBe(onDragEnd);
    expect(props.onDragStart).toBe(onDragStart);
  });

  it('builds the collections list section with single column and row gap', () => {
    const props = buildCollectionsSectionProps({
      showTitle: false,
      showGrid: true,
      isCollectionsGrid: false,
      columns: 3,
      collectionsKey: 'home',
      displayCollections: [COLLECTION],
      renderItem: vi.fn() as never,
      sortEnabled: false,
      onDragEnd: vi.fn() as never,
      onDragStart: vi.fn() as never,
    });

    expect(props).toMatchObject({
      showTitle: false,
      showGrid: true,
      gridKey: 'collections-list-home',
      columns: 1,
      sortEnabled: false,
      columnGap: 0,
      rowGap: LIST_ROW_GAP,
    });
  });

  it('builds the lists grid section with grid keys, columns, gaps and callbacks', () => {
    const renderItem = vi.fn();
    const onDragEnd = vi.fn();
    const onDragStart = vi.fn();
    const onActiveItemDropped = vi.fn();
    const props = buildListsSectionProps({
      showTitle: true,
      showGrid: true,
      isGrid: true,
      columns: 2,
      listsKey: 'seq',
      displayLists: [LIST],
      renderItem: renderItem as never,
      sortEnabled: true,
      onDragEnd: onDragEnd as never,
      onDragStart: onDragStart as never,
      onActiveItemDropped,
    });

    expect(props).toMatchObject({
      showTitle: true,
      showGrid: true,
      gridKey: 'grid-2-seq',
      data: [LIST],
      columns: 2,
      sortEnabled: true,
      columnGap: GRID_GAP,
      rowGap: GRID_GAP,
    });
    expect(props.renderItem).toBe(renderItem);
    expect(props.onDragEnd).toBe(onDragEnd);
    expect(props.onDragStart).toBe(onDragStart);
    expect(props.onActiveItemDropped).toBe(onActiveItemDropped);
  });

  it('builds the lists list section with single column and row gap', () => {
    const props = buildListsSectionProps({
      showTitle: false,
      showGrid: true,
      isGrid: false,
      columns: 3,
      listsKey: 'seq',
      displayLists: [LIST],
      renderItem: vi.fn() as never,
      sortEnabled: false,
      onDragEnd: vi.fn() as never,
      onDragStart: vi.fn() as never,
      onActiveItemDropped: vi.fn(),
    });

    expect(props).toMatchObject({
      showTitle: false,
      showGrid: true,
      gridKey: 'list-seq',
      columns: 1,
      sortEnabled: false,
      columnGap: 0,
      rowGap: LIST_ROW_GAP,
    });
  });

  it('forwards remove-target state and zone callbacks', () => {
    const onItemEnter = vi.fn();
    const onItemLeave = vi.fn();
    const onItemDrop = vi.fn();
    const props = buildRemoveTargetProps({
      active: true,
      hover: false,
      onItemEnter,
      onItemLeave,
      onItemDrop,
    });

    expect(props).toEqual({
      active: true,
      hover: false,
      onItemEnter,
      onItemLeave,
      onItemDrop,
    });
  });
});
