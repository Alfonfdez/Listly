import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react-native';
import { ListSectionTile, type ListSectionTileProps } from '../../src/components/ListSectionTile';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ALPHA_PIN_HINT } from '../../src/components/componentStyles';
import { NBSP } from '../../src/constants/text';
import { darkColors } from '../../src/constants/themes';
import { withAlpha } from '../../src/utils/color';
import { en } from '../../src/i18n/en';
import type { CollectionWithCounts, ListWithCounts } from '../../src/database/types';

const LIST: ListWithCounts = {
  id: 1,
  kind: 'standard',
  name: 'Groceries',
  color: '#22D3EE',
  icon: 'cart-outline',
  pinned: 0,
  completed: 2,
  total: 5,
  created_at: '2026-01-01',
  updated_at: '2026-01-01',
  position: 0,
  collection_id: null,
};

const NUMERIC_LIST: ListWithCounts = {
  ...LIST,
  id: 2,
  kind: 'numeric',
  name: 'Debts',
  color: '#F97316',
};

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

function baseProps(overrides: Partial<ListSectionTileProps> = {}): ListSectionTileProps {
  return {
    item: LIST,
    mode: 'home',
    selectMode: false,
    selected: false,
    grid: true,
    locked: false,
    pinZoneHint: false,
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('ListSectionTile', () => {
  beforeEach(() => resetStub());

  it('maps the list item into an entity tile with name, icon, progress and badges', async () => {
    const onPress = vi.fn();
    const view = await render(<ListSectionTile {...baseProps({ onPress })} />);

    expect(view.getByText('Groceries')).toBeTruthy();
    expect(view.getByText('cart-outline')).toBeTruthy();
    expect(view.getByText('2/5')).toBeTruthy();
    expect(view.getByText('list-outline')).toBeTruthy();

    fireEvent.press(view.getByLabelText('Groceries'));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledWith(LIST);
  });

  it('renders the numeric list type badge for numeric lists', async () => {
    const view = await render(<ListSectionTile {...baseProps({ item: NUMERIC_LIST })} />);

    expect(view.getByText('Debts')).toBeTruthy();
    expect(view.getByLabelText(en.list_kind_numeric)).toBeTruthy();
  });

  it('switches between card and row layouts', async () => {
    const card = await render(<ListSectionTile {...baseProps({ grid: true })} />);
    expect(card.queryByTestId('tile-meta')).toBeNull();
    expect(card.getByText('Groceries')).toBeTruthy();
    expect(card.getByText('2/5')).toBeTruthy();

    const row = await render(<ListSectionTile {...baseProps({ grid: false })} />);
    expect(row.getByTestId('tile-meta')).toBeTruthy();
    expect(row.getByText('Groceries')).toBeTruthy();
    expect(row.getByText('2/5')).toBeTruthy();
  });

  it('reserves the collection line only in lists mode and renders a supplied collection pill', async () => {
    const reserved = await render(<ListSectionTile {...baseProps({ mode: 'lists' })} />);
    expect(reserved.getByTestId('tile-collection', { includeHiddenElements: true })).toBeTruthy();
    expect(reserved.getByText(NBSP, { includeHiddenElements: true })).toBeTruthy();

    const other = await render(<ListSectionTile {...baseProps({ mode: 'home' })} />);
    expect(other.queryByTestId('tile-collection')).toBeNull();

    const withCollection = await render(
      <ListSectionTile {...baseProps({ mode: 'home', collection: COLLECTION })} />,
    );
    expect(withCollection.getByText('Home')).toBeTruthy();
    const pill = withCollection.getByTestId('tile-collection-pill');
    expect(flattenStyle(pill.props.style).backgroundColor).toBe(COLLECTION.color);
  });

  it('forwards selection, lock, pin-zone hint and move actions with rerender updates', async () => {
    const up = vi.fn();
    const down = vi.fn();
    const onPress = vi.fn();
    const props = baseProps({ onPress, moveActions: { up, down } });
    const view = await render(<ListSectionTile {...props} />);
    const tile = view.getByLabelText('Groceries');

    expect(tile.props.accessibilityActions).toEqual([
      { name: 'moveUp', label: 'Move up' },
      { name: 'moveDown', label: 'Move down' },
    ]);
    tile.props.onAccessibilityAction({ nativeEvent: { actionName: 'moveDown' } });
    expect(down).toHaveBeenCalledTimes(1);

    await view.rerender(
      <ListSectionTile
        {...props}
        item={{ ...LIST, name: 'Weekly' }}
        selectMode
        selected
        locked
        pinZoneHint
      />,
    );
    const selectedTile = view.getByRole('checkbox');
    expect(view.queryByText('Groceries')).toBeNull();
    expect(view.getByText('Weekly')).toBeTruthy();
    expect(selectedTile.props.accessibilityState).toEqual({ checked: true });
    expect(selectedTile.props.accessibilityLabel).toBe(`Weekly, ${en.home_locked}`);
    expect(view.getByTestId('tile-lock')).toBeTruthy();
    expect(flattenStyle(selectedTile.props.style).borderColor).toBe(darkColors.primary);
    expect(flattenStyle(selectedTile.props.style).backgroundColor).toBe(
      withAlpha(darkColors.primary, ALPHA_PIN_HINT),
    );
  });
});
