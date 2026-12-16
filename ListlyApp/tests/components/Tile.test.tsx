import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react-native';
import { Text } from 'react-native';
import { TileShell } from '../../src/components/TileShell';
import {
  TileBadge,
  TileBadgeCluster,
  TileCollection,
  TileName,
  TileProgress,
} from '../../src/components/TileParts';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { contrastInk } from '../../src/utils/color';
import { en } from '../../src/i18n/en';
import { ICONS } from '../../src/constants/icons';
import { NBSP } from '../../src/constants/text';
import { ENTITY_KINDS } from '../../src/constants/types';

describe('Tile components', () => {
  beforeEach(() => {
    resetStub();
  });

  it('TileShell builds the locked label and select-mode checkbox state', async () => {
    const onPress = vi.fn();
    const locked = await render(
      <TileShell name="Milk" selectMode={false} selected={false} locked onPress={onPress}>
        <Text>child</Text>
      </TileShell>,
    );
    expect(locked.getByLabelText(`Milk, ${en.home_locked}`)).toBeTruthy();
    expect(locked.getByText('child')).toBeTruthy();

    const selected = await render(
      <TileShell name="Milk" selectMode selected onPress={onPress}>
        <Text>child</Text>
      </TileShell>,
    );
    const checkbox = selected.getByRole('checkbox');
    expect(checkbox.props.accessibilityState).toEqual({ checked: true });
  });

  it('TileName reserves two lines of height for its font size', async () => {
    const view = await render(<TileName name="Milk" fontSize={16} />);
    const wrapper = view.getByTestId('tile-name');
    expect(flattenStyle(wrapper.props.style).minHeight).toBe(40);
    const text = view.getByText('Milk');
    expect(text.props.numberOfLines).toBe(2);
    expect(flattenStyle(text.props.style).lineHeight).toBe(20);
  });

  it('TileBadgeCluster shows pin/numeric/type slots and select chips', async () => {
    const normal = await render(
      <TileBadgeCluster
        kind={ENTITY_KINDS.list}
        numeric
        pinned={1}
        selectMode={false}
        selected={false}
      />,
    );
    expect(normal.getByLabelText(en.home_pinned)).toBeTruthy();
    expect(normal.getByLabelText(en.list_kind_numeric)).toBeTruthy();
    expect(normal.getByText(ICONS.list)).toBeTruthy();
    expect(normal.queryByTestId('selection-chip')).toBeNull();

    const selected = await render(
      <TileBadgeCluster
        kind={ENTITY_KINDS.list}
        numeric
        pinned={0}
        selectMode
        selected
        selectionChip
      />,
    );
    expect(selected.queryByLabelText(en.list_kind_numeric)).toBeNull();
    expect(selected.getByTestId('selection-chip')).toBeTruthy();
  });

  it('TileCollection renders the pill and keeps a hidden reserved line', async () => {
    const view = await render(
      <TileCollection collection={{ name: 'Kitchen', color: '#A855F7' }} />,
    );
    expect(view.getByText('Kitchen')).toBeTruthy();
    expect(flattenStyle(view.getByText('Kitchen').props.style).color).toBe(
      contrastInk('#A855F7'),
    );

    const reserved = await render(<TileCollection reserveLine />);
    const row = reserved.getByTestId('tile-collection');
    expect(flattenStyle(row.props.style).opacity).toBe(0);
    expect(reserved.getByText(NBSP)).toBeTruthy();

    const empty = await render(<TileCollection />);
    expect(empty.queryByTestId('tile-collection')).toBeNull();
  });

  it('TileBadge adds the lock badge only when locked', async () => {
    const unlocked = await render(<TileBadge icon="cart-outline" color="#22D3EE" />);
    expect(unlocked.getByText('cart-outline')).toBeTruthy();
    expect(unlocked.queryByTestId('tile-lock')).toBeNull();

    const locked = await render(<TileBadge icon="cart-outline" color="#22D3EE" locked />);
    expect(locked.getByTestId('tile-lock')).toBeTruthy();
  });

  it('TileProgress shows progress and hides the row without changing its slot', async () => {
    const visible = await render(<TileProgress completed={2} total={5} fontSize={12} />);
    expect(visible.getByText('2/5')).toBeTruthy();
    expect(flattenStyle(visible.getByText('2/5').props.style).opacity).toBe(1);

    const hidden = await render(<TileProgress completed={2} total={5} fontSize={12} hidden />);
    const hiddenText = hidden.getByTestId('tile-progress', { includeHiddenElements: true });
    expect(hiddenText.props.children).toBe(NBSP);
    expect(flattenStyle(hiddenText.props.style).opacity).toBe(0);
    expect(hiddenText.props.accessibilityElementsHidden).toBe(true);
    expect(hiddenText.props.importantForAccessibility).toBe('no-hide-descendants');
  });
});
