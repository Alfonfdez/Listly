import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react-native';
import { Text } from 'react-native';
import type { ScrollView } from 'react-native';
import type { AnimatedRef } from 'react-native-reanimated';
import ListsSectionGrid from '../../src/components/ListsSectionGrid';
import {
  AUTO_SCROLL_ACTIVATION_OFFSET,
  AUTO_SCROLL_MAX_VELOCITY,
} from '../../src/constants/types';
import { resetStub } from '../helpers/configStub';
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
  { id: 1, name: 'First' },
  { id: 2, name: 'Second' },
];

function baseProps() {
  return {
    gridKey: 'grid-1',
    data: DATA,
    renderItem: ({ item }: { item: Row }) => <RowView item={item} />,
    columns: 2,
    columnGap: 8,
    rowGap: 12,
    sortEnabled: true,
    scrollRef: {} as AnimatedRef<ScrollView>,
    onDragEnd: vi.fn(),
    onDragStart: vi.fn(),
  };
}

function RowView({ item }: { item: Row }) {
  return <Text>{item.name}</Text>;
}

describe('ListsSectionGrid', () => {
  beforeEach(() => {
    resetStub();
  });

  it('forwards data, renderer, keyExtractor, columns, gaps and sortEnabled', async () => {
    const props = baseProps();
    const view = await render(<ListsSectionGrid {...props} />);

    expect(view.getByText('First')).toBeTruthy();
    expect(view.getByText('Second')).toBeTruthy();

    const grid = lastGrid();
    expect(grid?.data).toBe(DATA);
    expect(grid?.renderItem).toBe(props.renderItem);
    expect(grid?.keyExtractor?.(DATA[1])).toBe('2');
    expect(grid?.columns).toBe(2);
    expect(grid?.columnGap).toBe(8);
    expect(grid?.rowGap).toBe(12);
    expect(grid?.sortEnabled).toBe(true);
  });

  it('forwards the scroll ref and vertical auto-scroll settings', async () => {
    const props = baseProps();
    await render(<ListsSectionGrid {...props} />);

    const grid = lastGrid();
    expect(grid?.scrollableRef).toBe(props.scrollRef);
    expect(grid?.autoScrollDirection).toBe('vertical');
    expect(grid?.autoScrollActivationOffset).toBe(AUTO_SCROLL_ACTIVATION_OFFSET);
    expect(grid?.autoScrollMaxVelocity).toBe(AUTO_SCROLL_MAX_VELOCITY);
  });

  it('forwards drag start and drag end callbacks', async () => {
    const props = baseProps();
    await render(<ListsSectionGrid {...props} />);

    fireGridDragStart({ key: 'start' });
    fireGridDragEnd({ data: DATA });

    expect(props.onDragStart).toHaveBeenCalledWith({ key: 'start' });
    expect(props.onDragEnd).toHaveBeenCalledWith({ data: DATA });
  });

  it('forwards the optional active-item-dropped callback', async () => {
    const props = { ...baseProps(), onActiveItemDropped: vi.fn() };
    await render(<ListsSectionGrid {...props} />);

    fireGridActiveItemDropped();
    expect(props.onActiveItemDropped).toHaveBeenCalledTimes(1);
  });

  it('leaves active-item-dropped undefined when not passed', async () => {
    await render(<ListsSectionGrid {...baseProps()} />);

    expect(lastGrid()?.onActiveItemDropped).toBeUndefined();
  });
});
