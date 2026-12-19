import { beforeEach, describe, expect, it } from 'vitest';
import { render, within } from '@testing-library/react-native';
import NumericBadge from '../../src/components/NumericBadge';
import { resetStub, setColors } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ICONS } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';
import { en } from '../../src/i18n/en';

describe('NumericBadge', () => {
  beforeEach(() => resetStub());

  it('renders the 22px circular badge with surface colors and primary numeric icon', async () => {
    const view = await render(<NumericBadge />);
    const badge = view.getByLabelText(en.list_kind_numeric);
    const style = flattenStyle(badge.props.style);
    const glyph = within(badge).getByText(ICONS.numeric);

    expect(style.width).toBe(22);
    expect(style.height).toBe(22);
    expect(style.borderRadius).toBe(11);
    expect(style.borderWidth).toBe(1);
    expect(style.alignItems).toBe('center');
    expect(style.justifyContent).toBe('center');
    expect(style.backgroundColor).toBe(darkColors.surface);
    expect(style.borderColor).toBe(darkColors.border);
    expect(glyph.props.size).toBe(13);
    expect(glyph.props.color).toBe(darkColors.primary);
  });

  it('exposes the localized numeric-kind accessibility label', async () => {
    const view = await render(<NumericBadge />);
    const badge = view.getByLabelText(en.list_kind_numeric);

    expect(badge.props.accessibilityLabel).toBe(en.list_kind_numeric);
  });

  it('merges a custom style prop with the badge base style', async () => {
    const view = await render(<NumericBadge style={{ marginTop: 6, opacity: 0.7 }} />);
    const style = flattenStyle(view.getByLabelText(en.list_kind_numeric).props.style);

    expect(style.marginTop).toBe(6);
    expect(style.opacity).toBe(0.7);
    expect(style.width).toBe(22);
    expect(style.borderRadius).toBe(11);
  });

  it('uses updated theme surface/border/primary colors on rerender', async () => {
    const view = await render(<NumericBadge />);
    setColors({ surface: '#101010', border: '#202020', primary: '#30A0F0' });

    await view.rerender(<NumericBadge />);
    const badge = view.getByLabelText(en.list_kind_numeric);
    const style = flattenStyle(badge.props.style);
    const glyph = within(badge).getByText(ICONS.numeric);

    expect(style.backgroundColor).toBe('#101010');
    expect(style.borderColor).toBe('#202020');
    expect(glyph.props.color).toBe('#30A0F0');
  });

  it('updates custom style on rerender without losing base geometry', async () => {
    const view = await render(<NumericBadge style={{ marginTop: 6 }} />);
    expect(flattenStyle(view.getByLabelText(en.list_kind_numeric).props.style).marginTop).toBe(6);

    await view.rerender(<NumericBadge style={{ marginBottom: 4 }} />);
    const style = flattenStyle(view.getByLabelText(en.list_kind_numeric).props.style);

    expect(style.marginTop).toBeUndefined();
    expect(style.marginBottom).toBe(4);
    expect(style.width).toBe(22);
    expect(style.height).toBe(22);
  });
});
