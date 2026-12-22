import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import CollectionDeleteRow from '../../src/components/CollectionDeleteRow';
import { resetStub, setConfig } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ALPHA_TINT, SMALL_BORDER_RADIUS } from '../../src/components/componentStyles';
import { ICON_SIZES } from '../../src/constants/icons';
import { FONT_WEIGHT, TEXT_SIZE_SCALE, TYPE_SCALE } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';
import { contrastInk, withAlpha } from '../../src/utils/color';

const COLOR = '#A3E635';

function baseProps(overrides: Partial<Parameters<typeof CollectionDeleteRow>[0]> = {}) {
  return {
    icon: 'folder-outline',
    color: COLOR,
    name: 'Kitchen',
    ...overrides,
  };
}

describe('CollectionDeleteRow', () => {
  beforeEach(() => resetStub());

  it('renders the row with the tinted background and shared layout', async () => {
    const view = await render(<CollectionDeleteRow {...baseProps()} />);
    const rowStyle = flattenStyle(view.getByText('Kitchen').parent?.props.style);

    expect(rowStyle.backgroundColor).toBe(withAlpha(COLOR, ALPHA_TINT));
    expect(rowStyle.flexDirection).toBe('row');
    expect(rowStyle.alignItems).toBe('center');
    expect(rowStyle.gap).toBe(8);
    expect(rowStyle.paddingVertical).toBe(6);
    expect(rowStyle.paddingHorizontal).toBe(10);
    expect(rowStyle.borderRadius).toBe(SMALL_BORDER_RADIUS);
  });

  it('renders the entity icon badge with passed icon/color, 28px size and xs glyph', async () => {
    const view = await render(<CollectionDeleteRow {...baseProps()} />);
    const badgeStyle = flattenStyle(view.getByTestId('entity-icon-badge').props.style);
    const glyph = view.getByText('folder-outline');

    expect(badgeStyle.width).toBe(28);
    expect(badgeStyle.height).toBe(28);
    expect(badgeStyle.borderRadius).toBe(14);
    expect(badgeStyle.backgroundColor).toBe(COLOR);
    expect(glyph.props.size).toBe(ICON_SIZES.xs);
    expect(glyph.props.color).toBe(contrastInk(COLOR));
  });

  it('renders the single-line semibold name with theme ink and body font size', async () => {
    const view = await render(<CollectionDeleteRow {...baseProps()} />);
    const name = view.getByText('Kitchen');
    const style = flattenStyle(name.props.style);

    expect(name.props.numberOfLines).toBe(1);
    expect(style.color).toBe(darkColors.text);
    expect(style.fontSize).toBe(TYPE_SCALE.body);
    expect(style.fontWeight).toBe(FONT_WEIGHT.semibold);
    expect(style.flex).toBe(1);
  });

  it('updates name, color, icon, tint and contrast ink on rerender', async () => {
    const props = baseProps();
    const view = await render(<CollectionDeleteRow {...props} />);

    await view.rerender(
      <CollectionDeleteRow
        {...props}
        icon="leaf-outline"
        color="#7C3AED"
        name="Garden"
      />,
    );
    const rowStyle = flattenStyle(view.getByText('Garden').parent?.props.style);
    const badgeStyle = flattenStyle(view.getByTestId('entity-icon-badge').props.style);
    const glyph = view.getByText('leaf-outline');

    expect(view.queryByText('Kitchen')).toBeNull();
    expect(rowStyle.backgroundColor).toBe(withAlpha('#7C3AED', ALPHA_TINT));
    expect(badgeStyle.backgroundColor).toBe('#7C3AED');
    expect(glyph.props.color).toBe(contrastInk('#7C3AED'));
  });

  it('scales the name font size with the configured text size while keeping row geometry', async () => {
    const props = baseProps();
    const view = await render(<CollectionDeleteRow {...props} />);

    setConfig({ textSize: 'large' });
    await view.rerender(<CollectionDeleteRow {...props} />);
    const baseFont = Math.round(TYPE_SCALE.body * TEXT_SIZE_SCALE.large);
    const name = view.getByText('Kitchen');
    const rowStyle = flattenStyle(name.parent?.props.style);
    const badgeStyle = flattenStyle(view.getByTestId('entity-icon-badge').props.style);

    expect(flattenStyle(name.props.style).fontSize).toBe(baseFont);
    expect(badgeStyle.width).toBe(28);
    expect(badgeStyle.height).toBe(28);
    expect(rowStyle.gap).toBe(8);
    expect(rowStyle.paddingHorizontal).toBe(10);
  });
});
