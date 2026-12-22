import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Text } from 'react-native';
import type { ScrollView } from 'react-native';
import type { AnimatedRef } from 'react-native-reanimated';
import { render } from '@testing-library/react-native';
import ItemListGrid from '../../src/components/ItemListGrid';
import { resetStub } from '../helpers/configStub';
import {
  AUTO_SCROLL_ACTIVATION_OFFSET,
  AUTO_SCROLL_MAX_VELOCITY,
} from '../../src/constants/types';
import { ITEM_ROW_GAP } from '../../src/constants/layout';
import type { Item } from '../../src/database/types';
import {
  fireGridDragEnd,
  lastGrid,
} from '../mocks/react-native-sortables';

const ITEMS: Item[] = [
  {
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
  },
  {
    id: 2,
    list_id: 1,
    name: 'Bread',
    checked: 0,
    note: null,
    position: 1,
    created_at: '2026-01-01',
    updated_at: '2026-01-01',
    pictures: null,
    amount_minor: null,
    quantity: 0,
  },
];

function RowView({ item }: { item: Item }) {
  return <Text>{item.name}</Text>;
}

function baseProps(overrides: Partial<Parameters<typeof ItemListGrid>[0]> = {}) {
  return {
    displayItems: ITEMS,
    renderItem: ({ item }: { item: Item }) => <RowView item={item} />,
    sortEnabled: true,
    onDragEnd: vi.fn(),
    scrollRef: {} as AnimatedRef<ScrollView>,
    ...overrides,
  };
}

describe('ItemListGrid', () => {
  beforeEach(() => resetStub());

  it('renders rows for displayItems and extracts string keys from item ids', async () => {
    const view = await render(<ItemListGrid {...baseProps()} />);
    const grid = lastGrid();

    expect(view.getByText('Milk')).toBeTruthy();
    expect(view.getByText('Bread')).toBeTruthy();
    expect(grid?.keyExtractor?.(ITEMS[0])).toBe('1');
    expect(grid?.keyExtractor?.(ITEMS[1])).toBe('2');
  });

  it('forwards renderer, one column, sort state, row gap and disables enter/exit animations', async () => {
    const props = baseProps();
    await render(<ItemListGrid {...props} sortEnabled={false} />);
    const grid = lastGrid();

    expect(grid?.data).toBe(ITEMS);
    expect(grid?.renderItem).toBe(props.renderItem);
    expect(grid?.columns).toBe(1);
    expect(grid?.sortEnabled).toBe(false);
    expect(grid?.rowGap).toBe(ITEM_ROW_GAP);
    expect(grid?.itemEntering).toBeNull();
    expect(grid?.itemExiting).toBeNull();
  });

  it('forwards the scroll ref and vertical auto-scroll tuning', async () => {
    const props = baseProps();
    await render(<ItemListGrid {...props} />);
    const grid = lastGrid();

    expect(grid?.scrollableRef).toBe(props.scrollRef);
    expect(grid?.autoScrollDirection).toBe('vertical');
    expect(grid?.autoScrollActivationOffset).toBe(AUTO_SCROLL_ACTIVATION_OFFSET);
    expect(grid?.autoScrollMaxVelocity).toBe(AUTO_SCROLL_MAX_VELOCITY);
  });

  it('forwards onDragEnd through the sortable grid', async () => {
    const props = baseProps();
    await render(<ItemListGrid {...props} />);

    fireGridDragEnd({ data: ITEMS });
    expect(props.onDragEnd).toHaveBeenCalledTimes(1);
    expect(props.onDragEnd).toHaveBeenCalledWith({ data: ITEMS });
  });

  it('updates data, renderer, sort state and drag callback on rerender', async () => {
    const firstEnd = vi.fn();
    const secondEnd = vi.fn();
    const firstProps = baseProps({ onDragEnd: firstEnd });
    const view = await render(<ItemListGrid {...firstProps} />);

    const NEW_ITEMS: Item[] = [{ ...ITEMS[0], id: 3, name: 'Eggs' }];
    const newRenderItem = ({ item }: { item: Item }) => <RowView item={item} />;
    await view.rerender(
      <ItemListGrid
        {...firstProps}
        displayItems={NEW_ITEMS}
        renderItem={newRenderItem}
        sortEnabled={false}
        onDragEnd={secondEnd}
      />,
    );
    const grid = lastGrid();
    expect(view.queryByText('Milk')).toBeNull();
    expect(view.getByText('Eggs')).toBeTruthy();
    expect(grid?.data).toBe(NEW_ITEMS);
    expect(grid?.renderItem).toBe(newRenderItem);
    expect(grid?.sortEnabled).toBe(false);

    fireGridDragEnd({ data: NEW_ITEMS });
    expect(firstEnd).not.toHaveBeenCalled();
    expect(secondEnd).toHaveBeenCalledWith({ data: NEW_ITEMS });
  });
});
