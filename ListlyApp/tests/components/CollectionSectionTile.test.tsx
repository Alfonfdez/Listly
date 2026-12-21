import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react-native';
import {
  CollectionSectionTile,
  type CollectionSectionTileProps,
} from '../../src/components/CollectionSectionTile';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ICONS } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';
import { contrastInk } from '../../src/utils/color';
import type { CollectionWithCounts } from '../../src/database/types';

const COLLECTION: CollectionWithCounts = {
  id: 10,
  name: 'Home',
  color: '#A855F7',
  icon: 'home-outline',
  pinned: 0,
  completed: 1,
  total: 3,
  created_at: '2026-01-01',
  updated_at: '2026-01-01',
  position: 0,
};

function baseProps(
  overrides: Partial<CollectionSectionTileProps> = {},
): CollectionSectionTileProps {
  return {
    item: COLLECTION,
    selectMode: false,
    selected: false,
    grid: true,
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('CollectionSectionTile', () => {
  beforeEach(() => {
    resetStub();
  });

  it('maps the collection item into an entity tile with name, icon, progress and type badge', async () => {
    const onPress = vi.fn();
    const view = await render(<CollectionSectionTile {...baseProps({ onPress })} />);

    expect(view.getByText('Home')).toBeTruthy();
    expect(view.getByText('home-outline')).toBeTruthy();
    expect(view.getByText('1/3')).toBeTruthy();
    expect(view.getByText(ICONS.collection)).toBeTruthy();
    expect(view.queryByTestId('tile-meta')).toBeNull();

    fireEvent.press(view.getByLabelText('Home'));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledWith(COLLECTION);
  });

  it('switches between card and row layouts', async () => {
    const card = await render(<CollectionSectionTile {...baseProps({ grid: true })} />);
    expect(card.queryByTestId('tile-meta')).toBeNull();
    expect(card.getByText('Home')).toBeTruthy();
    expect(card.getByText('1/3')).toBeTruthy();

    const row = await render(<CollectionSectionTile {...baseProps({ grid: false })} />);
    expect(row.getByTestId('tile-meta')).toBeTruthy();
    expect(row.getByText('Home')).toBeTruthy();
    expect(row.getByText('1/3')).toBeTruthy();
  });

  it('applies selection styling and move actions', async () => {
    const up = vi.fn();
    const down = vi.fn();
    const selected = await render(
      <CollectionSectionTile
        {...baseProps({ selectMode: true, selected: true, moveActions: { up, down } })}
      />,
    );
    const selectedTile = selected.getByRole('checkbox');

    expect(selectedTile.props.accessibilityState).toEqual({ checked: true });
    expect(flattenStyle(selectedTile.props.style).borderColor).toBe(darkColors.primary);
    expect(selectedTile.props.accessibilityActions).toEqual([
      { name: 'moveUp', label: 'Move up' },
      { name: 'moveDown', label: 'Move down' },
    ]);
    selectedTile.props.onAccessibilityAction({ nativeEvent: { actionName: 'moveUp' } });
    expect(up).toHaveBeenCalledTimes(1);
  });

  it('updates name, color, layout and selection state on rerender', async () => {
    const props = baseProps();
    const view = await render(<CollectionSectionTile {...props} />);
    expect(view.getByText('Home')).toBeTruthy();

    await view.rerender(
      <CollectionSectionTile
        {...props}
        item={{ ...COLLECTION, name: 'Office', color: '#22C55E' }}
        grid={false}
        selectMode
        selected
      />,
    );
    const tile = view.getByRole('checkbox');
    expect(view.queryByText('Home')).toBeNull();
    expect(view.getByText('Office')).toBeTruthy();
    expect(view.getByText('home-outline').props.color).toBe(contrastInk('#22C55E'));
    expect(view.getByTestId('tile-meta')).toBeTruthy();
    expect(tile.props.accessibilityState).toEqual({ checked: true });
    expect(tile.props.accessibilityLabel).toBe('Office');
    expect(flattenStyle(tile.props.style).borderColor).toBe(darkColors.primary);
  });
});
