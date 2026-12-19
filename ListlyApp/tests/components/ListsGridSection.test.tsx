import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Text } from 'react-native';
import type { ScrollView } from 'react-native';
import type { AnimatedRef } from 'react-native-reanimated';
import { render } from '@testing-library/react-native';
import ListsGridSection from '../../src/components/ListsGridSection';
import { resetStub } from '../helpers/configStub';
import { ICONS } from '../../src/constants/icons';
import {
  fireGridActiveItemDropped,
  fireGridDragEnd,
  fireGridDragStart,
  lastGrid,
} from '../mocks/react-native-sortables';

interface Row {
  id: number;
  name: string;
}

const DATA: Row[] = [
  { id: 1, name: 'Kitchen' },
  { id: 2, name: 'Garden' },
];

function RowView({ item }: { item: Row }) {
  return <Text>{item.name}</Text>;
}

function baseProps(
  overrides: Partial<Parameters<typeof ListsGridSection<Row>>[0]> = {},
): Parameters<typeof ListsGridSection<Row>>[0] {
  return {
    showTitle: true,
    titleIcon: ICONS.collection,
    titleLabel: 'Collections',
    showGrid: true,
    gridKey: 'collections-2',
    data: DATA,
    renderItem: ({ item }) => <RowView item={item} />,
    columns: 2,
    sortEnabled: true,
    columnGap: 8,
    rowGap: 12,
    scrollRef: {} as AnimatedRef<ScrollView>,
    onDragEnd: vi.fn(),
    onDragStart: vi.fn(),
    ...overrides,
  };
}

describe('ListsGridSection', () => {
  beforeEach(() => resetStub());

  it('renders neither title nor grid when both flags are false', async () => {
    const view = await render(
      <ListsGridSection<Row> {...baseProps({ showTitle: false, showGrid: false })} />,
    );

    expect(view.queryByText('Collections')).toBeNull();
    expect(view.queryByText('Kitchen')).toBeNull();
  });

  it('renders the section title without the grid when showGrid is false', async () => {
    const view = await render(
      <ListsGridSection<Row> {...baseProps({ showTitle: true, showGrid: false })} />,
    );

    expect(view.getByText('Collections')).toBeTruthy();
    expect(view.getByText(ICONS.collection)).toBeTruthy();
    expect(view.queryByText('Kitchen')).toBeNull();
  });

  it('forwards gridKey, data, renderItem, columns, sortEnabled and gaps', async () => {
    const props = baseProps();
    const view = await render(<ListsGridSection<Row> {...props} />);

    expect(view.getByText('Kitchen')).toBeTruthy();
    expect(view.getByText('Garden')).toBeTruthy();
    const grid = lastGrid();
    expect(grid?.data).toBe(DATA);
    expect(grid?.renderItem).toBe(props.renderItem);
    expect(grid?.columns).toBe(2);
    expect(grid?.sortEnabled).toBe(true);
    expect(grid?.columnGap).toBe(8);
    expect(grid?.rowGap).toBe(12);
    expect(grid?.scrollableRef).toBe(props.scrollRef);
  });

  it('forwards drag callbacks and optional active-item-dropped', async () => {
    const props = baseProps({
      onDragEnd: vi.fn(),
      onDragStart: vi.fn(),
      onActiveItemDropped: vi.fn(),
    });
    const view = await render(<ListsGridSection<Row> {...props} />);

    fireGridDragStart({ key: 'start' });
    fireGridDragEnd({ data: DATA });
    fireGridActiveItemDropped();
    expect(props.onDragStart).toHaveBeenCalledWith({ key: 'start' });
    expect(props.onDragEnd).toHaveBeenCalledWith({ data: DATA });
    expect(props.onActiveItemDropped).toHaveBeenCalledTimes(1);

    await view.rerender(
      <ListsGridSection<Row>
        {...baseProps({ onDragStart: props.onDragStart, onDragEnd: props.onDragEnd })}
      />,
    );
    expect(lastGrid()?.onActiveItemDropped).toBeUndefined();
  });

  it('updates title, grid data, columns, gaps, sortEnabled and callbacks on rerender', async () => {
    const firstEnd = vi.fn();
    const firstStart = vi.fn();
    const secondEnd = vi.fn();
    const secondStart = vi.fn();
    const props = baseProps({
      showTitle: true,
      titleLabel: 'Collections',
      titleIcon: ICONS.collection,
      data: DATA,
      columns: 1,
      columnGap: 8,
      rowGap: 12,
      sortEnabled: false,
      onDragEnd: firstEnd,
      onDragStart: firstStart,
    });
    const view = await render(<ListsGridSection<Row> {...props} />);

    const NEW_DATA: Row[] = [{ id: 3, name: 'Office' }];
    await view.rerender(
      <ListsGridSection<Row>
        {...props}
        titleLabel="Lists"
        titleIcon={ICONS.list}
        data={NEW_DATA}
        columns={2}
        columnGap={0}
        rowGap={16}
        sortEnabled
        onDragEnd={secondEnd}
        onDragStart={secondStart}
      />,
    );

    expect(view.queryByText('Collections')).toBeNull();
    expect(view.getByText('Lists')).toBeTruthy();
    expect(view.getByText(ICONS.list)).toBeTruthy();
    expect(view.queryByText('Kitchen')).toBeNull();
    expect(view.getByText('Office')).toBeTruthy();
    const grid = lastGrid();
    expect(grid?.data).toBe(NEW_DATA);
    expect(grid?.columns).toBe(2);
    expect(grid?.sortEnabled).toBe(true);
    expect(grid?.columnGap).toBe(0);
    expect(grid?.rowGap).toBe(16);

    fireGridDragStart({ key: 'new-start' });
    fireGridDragEnd({ data: NEW_DATA });
    expect(firstStart).not.toHaveBeenCalled();
    expect(firstEnd).not.toHaveBeenCalled();
    expect(secondStart).toHaveBeenCalledWith({ key: 'new-start' });
    expect(secondEnd).toHaveBeenCalledWith({ data: NEW_DATA });
  });
});
