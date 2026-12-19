import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import EntityIconBadge from '../../src/components/EntityIconBadge';
import { resetStub, setColors } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ALPHA_HAIRLINE } from '../../src/components/componentStyles';
import { DARK_INK, WHITE_INK, contrastInk, withAlpha } from '../../src/utils/color';
import { darkColors } from '../../src/constants/themes';

const LIGHT = '#FDE047';
const DARK = '#0F172A';

function baseProps(overrides: Partial<Parameters<typeof EntityIconBadge>[0]> = {}) {
  return {
    icon: 'cart-outline',
    color: LIGHT,
    ...overrides,
  };
}

describe('EntityIconBadge', () => {
  beforeEach(() => resetStub());

  it('renders the default 40px circular badge with hairline and contrast glyph', async () => {
    const view = await render(<EntityIconBadge {...baseProps()} />);
    const badge = view.getByTestId('entity-icon-badge');
    const style = flattenStyle(badge.props.style);
    const glyph = view.getByText('cart-outline');

    expect(style.width).toBe(40);
    expect(style.height).toBe(40);
    expect(style.borderRadius).toBe(20);
    expect(style.backgroundColor).toBe(LIGHT);
    expect(style.borderWidth).toBe(1);
    expect(style.borderColor).toBe(withAlpha(darkColors.textSecondary, ALPHA_HAIRLINE));
    expect(style.alignItems).toBe('center');
    expect(style.justifyContent).toBe('center');
    expect(glyph.props.size).toBe(22);
    expect(glyph.props.color).toBe(contrastInk(LIGHT));
    expect(glyph.props.color).toBe(DARK_INK);
  });

  it('applies custom size and iconSize values', async () => {
    const view = await render(
      <EntityIconBadge {...baseProps({ size: 28, iconSize: 14 })} />,
    );
    const style = flattenStyle(view.getByTestId('entity-icon-badge').props.style);
    const glyph = view.getByText('cart-outline');

    expect(style.width).toBe(28);
    expect(style.height).toBe(28);
    expect(style.borderRadius).toBe(14);
    expect(glyph.props.size).toBe(14);
  });

  it('switches contrast ink between light and dark entity colors', async () => {
    const view = await render(<EntityIconBadge {...baseProps({ color: LIGHT })} />);
    expect(view.getByText('cart-outline').props.color).toBe(DARK_INK);

    await view.rerender(<EntityIconBadge {...baseProps({ color: DARK })} />);
    expect(view.getByText('cart-outline').props.color).toBe(WHITE_INK);
    expect(WHITE_INK).not.toBe(DARK_INK);
  });

  it('merges custom style and updates the hairline border with theme colors', async () => {
    const props = baseProps({ style: { marginTop: 6, opacity: 0.8 } });
    const view = await render(<EntityIconBadge {...props} />);
    const initial = flattenStyle(view.getByTestId('entity-icon-badge').props.style);
    expect(initial.marginTop).toBe(6);
    expect(initial.opacity).toBe(0.8);
    expect(initial.width).toBe(40);

    setColors({ textSecondary: '#ABCDEF' });
    await view.rerender(<EntityIconBadge {...props} />);
    const updated = flattenStyle(view.getByTestId('entity-icon-badge').props.style);
    expect(updated.borderColor).toBe(withAlpha('#ABCDEF', ALPHA_HAIRLINE));
    expect(updated.width).toBe(40);
    expect(updated.backgroundColor).toBe(LIGHT);
  });

  it('updates icon, color, dimensions and style on rerender', async () => {
    const view = await render(<EntityIconBadge {...baseProps()} />);
    expect(view.getByText('cart-outline')).toBeTruthy();

    await view.rerender(
      <EntityIconBadge
        icon="folder-outline"
        color={DARK}
        size={32}
        iconSize={18}
        style={{ marginLeft: 4 }}
      />,
    );
    const style = flattenStyle(view.getByTestId('entity-icon-badge').props.style);
    const glyph = view.getByText('folder-outline');

    expect(view.queryByText('cart-outline')).toBeNull();
    expect(style.width).toBe(32);
    expect(style.height).toBe(32);
    expect(style.borderRadius).toBe(16);
    expect(style.backgroundColor).toBe(DARK);
    expect(style.marginLeft).toBe(4);
    expect(glyph.props.size).toBe(18);
    expect(glyph.props.color).toBe(WHITE_INK);
  });
});
