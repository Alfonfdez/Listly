import { flattenStyle } from '../helpers/style';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, fireEvent, userEvent } from '@testing-library/react-native';
import { type ComponentProps } from 'react';
import { resetStub } from '../helpers/configStub';
import EntityTile, { type TileEntity } from '../../src/components/EntityTile';
import { contrastInk, withAlpha } from '../../src/utils/color';
import { darkColors } from '../../src/constants/themes';

const LIST: TileEntity = {
  id: 1,
  kind: 'list',
  name: 'Groceries',
  color: '#22D3EE',
  icon: 'cart-outline',
  pinned: 0,
  completed: 2,
  total: 5,
};

const COLLECTION: TileEntity = {
  id: 10,
  kind: 'collection',
  name: 'Shopping',
  color: '#A855F7',
  icon: 'folder-outline',
  pinned: 0,
  completed: 1,
  total: 3,
};

type Overrides = Partial<ComponentProps<typeof EntityTile>>;

function renderTile(entity: TileEntity, overrides: Overrides = {}) {
  return render(
    <EntityTile entity={entity} layout="card" selectMode={false} selected={false} onPress={() => {}} {...overrides} />,
  );
}

describe('EntityTile', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders a list card with name, icon, progress and type badge', async () => {
    const view = await renderTile(LIST);

    expect(view.getByText('Groceries')).toBeTruthy();
    expect(view.getByText('cart-outline')).toBeTruthy();
    expect(view.getByText('2/5')).toBeTruthy();
    expect(view.getByText('list-outline')).toBeTruthy();
  });

  it('exposes Move up / Move down actions when reordering is possible', async () => {
    const up = vi.fn();
    const down = vi.fn();
    const view = await renderTile(LIST, { moveActions: { up, down } });
    const tile = view.getByLabelText('Groceries');

    expect(tile.props.accessibilityActions).toEqual([
      { name: 'moveUp', label: 'Move up' },
      { name: 'moveDown', label: 'Move down' },
    ]);

    tile.props.onAccessibilityAction({ nativeEvent: { actionName: 'moveDown' } });
    expect(down).toHaveBeenCalledTimes(1);
    tile.props.onAccessibilityAction({ nativeEvent: { actionName: 'moveUp' } });
    expect(up).toHaveBeenCalledTimes(1);
    expect(view.getByLabelText('Groceries')).toBeTruthy();
  });

  it('exposes only the available direction at the edges', async () => {
    const view = await renderTile(LIST, { moveActions: { down: () => {} } });

    expect(view.getByLabelText('Groceries').props.accessibilityActions).toEqual([
      { name: 'moveDown', label: 'Move down' },
    ]);
  });

  it('has no accessibility actions without moveActions', async () => {
    const view = await renderTile(LIST);

    expect(view.getByLabelText('Groceries').props.accessibilityActions).toBeUndefined();
  });

  it('shows a numeric badge on a numeric list card', async () => {
    const view = await renderTile({ ...LIST, listKind: 'numeric' });

    expect(view.getByText('calculator-outline')).toBeTruthy();
    expect(view.getByLabelText('Numeric')).toBeTruthy();
    expect(view.getByText('list-outline')).toBeTruthy();
  });

  it('shows a numeric badge on a numeric list row', async () => {
    const view = await renderTile({ ...LIST, listKind: 'numeric' }, { layout: 'row' });

    expect(view.getByText('calculator-outline')).toBeTruthy();
    expect(view.getByLabelText('Numeric')).toBeTruthy();
  });

  it('does not show a numeric badge on a standard list or a collection', async () => {
    const standard = await renderTile(LIST);
    expect(standard.queryByText('calculator-outline')).toBeNull();

    const collection = await renderTile(COLLECTION);
    expect(collection.queryByText('calculator-outline')).toBeNull();
  });

  it('renders a list row with name, icon and progress', async () => {
    const view = await renderTile(LIST, { layout: 'row' });

    expect(view.getByText('Groceries')).toBeTruthy();
    expect(view.getByText('cart-outline')).toBeTruthy();
    expect(view.getByText('2/5')).toBeTruthy();
  });

  it('renders a collection card with the collection type badge', async () => {
    const view = await renderTile(COLLECTION);

    expect(view.getByText('Shopping')).toBeTruthy();
    expect(view.getByText('folder-outline')).toBeTruthy();
    expect(view.getByText('1/3')).toBeTruthy();
    expect(view.getByText('albums-outline')).toBeTruthy();
  });

  it('renders a collection row', async () => {
    const view = await renderTile(COLLECTION, { layout: 'row' });

    expect(view.getByText('Shopping')).toBeTruthy();
    expect(view.getByText('folder-outline')).toBeTruthy();
    expect(view.getByText('1/3')).toBeTruthy();
  });

  it('calls onPress when pressed', async () => {
    const onPress = vi.fn();
    const view = await renderTile(LIST, { onPress });

    fireEvent.press(view.getByText('Groceries'));
    expect(onPress).toHaveBeenCalled();
  });

  it('uses the entity color for the badge with a readable icon ink', async () => {
    const view = await renderTile(LIST);
    const badge = flattenStyle(view.getByTestId('entity-icon-badge').props.style);

    expect(badge.backgroundColor).toBe('#22D3EE');
    expect(badge.borderWidth).toBe(1);
    expect(badge.borderColor).toBe(withAlpha(darkColors.textSecondary, 25));
    expect(view.getByText('cart-outline').props.color).toBe(contrastInk('#22D3EE'));
  });

  it('shows the collection name on a list tile when provided and hides it in select mode', async () => {
    const view = await renderTile(LIST, { entity: { ...LIST, collection: { name: 'Shopping', color: '#A855F7' } } });
    expect(view.getByText('Shopping')).toBeTruthy();

    const selecting = await renderTile(LIST, {
      entity: { ...LIST, collection: { name: 'Shopping', color: '#A855F7' } },
      selectMode: true,
    });
    expect(selecting.queryByText('Shopping')).toBeNull();
  });

  it('shows a star when pinned and hides it otherwise (kept visible in select mode)', async () => {
    const unpinned = await renderTile(LIST);
    expect(unpinned.queryByLabelText('Pinned')).toBeNull();

    const pinned = await renderTile({ ...LIST, pinned: 1 });
    expect(pinned.getByLabelText('Pinned')).toBeTruthy();

    const selecting = await renderTile({ ...LIST, pinned: 1 }, { selectMode: true });
    expect(selecting.getByLabelText('Pinned')).toBeTruthy();
  });

  it('marks a locked list with a badge instead of text and hides its progress', async () => {
    for (const layout of ['card', 'row'] as const) {
      const view = await renderTile({ ...LIST, locked: true }, { layout });

      expect(view.getByTestId('tile-lock')).toBeTruthy();
      expect(view.queryByText('Locked')).toBeNull();
      expect(view.queryByText('2/5')).toBeNull();
      expect(view.getByLabelText('Groceries, Locked list')).toBeTruthy();
    }

    const unlocked = await renderTile(LIST);
    expect(unlocked.queryByTestId('tile-lock')).toBeNull();
    expect(unlocked.getByLabelText('Groceries')).toBeTruthy();
  });

  it('fills the collection pill with its colour and readable ink', async () => {
    const light = await renderTile(
      { ...LIST, collection: { name: 'Shopping', color: '#FDE047' } },
      { layout: 'row' },
    );
    const pill = light.getByTestId('tile-collection-pill');
    expect(flattenStyle(pill.props.style).backgroundColor).toBe('#FDE047');
    expect(flattenStyle(light.getByText('Shopping').props.style).color).toBe(contrastInk('#FDE047'));

    const dark = await renderTile(
      { ...LIST, collection: { name: 'Shopping', color: '#0F172A' } },
      { layout: 'row' },
    );
    expect(flattenStyle(dark.getByText('Shopping').props.style).color).toBe(contrastInk('#0F172A'));
  });

  it('exposes the drop hint when it is a drop target', async () => {
    const view = await renderTile(COLLECTION, { dropTarget: true });

    expect(view.getByLabelText('Shopping').props.accessibilityHint).toBe(
      'Drop to move the list into this collection',
    );
  });

  it('marks the tile as a selectable checkbox in select mode', async () => {
    const view = await renderTile(LIST, { selectMode: true, selected: true });

    const tile = view.getByLabelText('Groceries, 1 selected');
    expect(tile.props.accessibilityRole).toBe('checkbox');
    expect(tile.props.accessibilityState).toEqual({ checked: true });
  });

  it('leads a selected row with the checkbox and shows the chip on a card', async () => {
    const row = await renderTile(LIST, { layout: 'row', selectMode: true, selected: true });
    expect(row.getByText('checkbox')).toBeTruthy();

    const card = await renderTile(LIST, { selectMode: true, selected: true });
    expect(card.getByText('checkbox')).toBeTruthy();
    expect(card.queryByText('checkmark')).toBeNull();
  });

  it('draws the selected border in the primary colour, not the entity colour', async () => {
    const card = await renderTile(COLLECTION, { selectMode: true, selected: true });
    expect(flattenStyle(card.getByLabelText('Shopping, 1 selected').props.style).borderColor).toBe(darkColors.primary);

    const row = await renderTile(COLLECTION, { layout: 'row', selectMode: true, selected: true });
    expect(flattenStyle(row.getByLabelText('Shopping, 1 selected').props.style).borderColor).toBe(darkColors.primary);
  });

  it('keeps the checkbox outline on unselected rows and cards', async () => {
    const row = await renderTile(LIST, { layout: 'row', selectMode: true, selected: false });
    expect(row.getByText('checkbox-outline')).toBeTruthy();

    const card = await renderTile(LIST, { selectMode: true, selected: false });
    expect(card.getByText('checkbox-outline')).toBeTruthy();
  });

  it('clears the pressed opacity when the gesture ends', async () => {
    const user = userEvent.setup();
    const view = await renderTile(LIST);

    const tile = view.getByLabelText('Groceries');
    await user.press(tile);

    expect(flattenStyle(tile.props.style).opacity).toBeUndefined();
  });

  it('clears the pressed opacity when the tile is tapped', async () => {
    const onPress = vi.fn();
    const view = await renderTile(LIST, { onPress });

    await userEvent.setup().press(view.getByLabelText('Groceries'));
    expect(onPress).toHaveBeenCalled();
    expect(flattenStyle(view.getByLabelText('Groceries').props.style).opacity).toBeUndefined();
  });

  it('shows an accent border when pinZoneHint is set', async () => {
    const plain = await renderTile(LIST);
    const hinted = await renderTile(LIST, { pinZoneHint: true });

    const plainBorder = flattenStyle(plain.getByLabelText('Groceries').props.style).borderColor;
    const hintedBorder = flattenStyle(hinted.getByLabelText('Groceries').props.style).borderColor;

    expect(hintedBorder).toBeTruthy();
    expect(hintedBorder).not.toBe(plainBorder);
  });

  it('wraps long names to two lines and reserves two-line height (card and row)', async () => {
    const longName = 'A very long list or collection name that needs to wrap';
    for (const layout of ['card', 'row'] as const) {
      const view = await renderTile({ ...LIST, name: longName }, { layout });
      const name = view.getByText(longName);
      expect(name.props.numberOfLines).toBe(2);
      expect(flattenStyle(name.props.style).lineHeight).toBeGreaterThan(0);
      expect(flattenStyle(view.getByTestId('tile-name').props.style).minHeight).toBeGreaterThan(0);
    }
  });

  it('reserves the collection line on a row when requested so rows keep equal height', async () => {
    const reserved = await renderTile(LIST, { layout: 'row', reserveCollectionLine: true });
    expect(reserved.getByTestId('tile-collection')).toBeTruthy();

    const plain = await renderTile(LIST, { layout: 'row' });
    expect(plain.queryByTestId('tile-collection')).toBeNull();
  });
});
