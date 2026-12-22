import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import SectionTitle from '../../src/components/SectionTitle';
import { resetStub, setColors, setConfig } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { FONT_WEIGHT, TEXT_SIZE_SCALE, TYPE_SCALE } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof SectionTitle>[0]> = {}) {
  return {
    icon: ICONS.collection,
    label: 'Collections',
    ...overrides,
  };
}

describe('SectionTitle', () => {
  beforeEach(() => resetStub());

  it('renders the passed icon and label', async () => {
    const view = await render(<SectionTitle {...baseProps()} />);

    expect(view.getByText(ICONS.collection)).toBeTruthy();
    expect(view.getByText('Collections')).toBeTruthy();
  });

  it('applies the row layout styles', async () => {
    const view = await render(<SectionTitle {...baseProps()} />);
    const rowStyle = flattenStyle(view.getByText('Collections').parent?.props.style);

    expect(rowStyle.flexDirection).toBe('row');
    expect(rowStyle.alignItems).toBe('center');
    expect(rowStyle.gap).toBe(6);
    expect(rowStyle.marginTop).toBe(8);
  });

  it('applies uppercase bold caption typography and secondary icon styling', async () => {
    const view = await render(<SectionTitle {...baseProps()} />);
    const labelStyle = flattenStyle(view.getByText('Collections').props.style);
    const icon = view.getByText(ICONS.collection);

    expect(labelStyle.fontWeight).toBe(FONT_WEIGHT.bold);
    expect(labelStyle.textTransform).toBe('uppercase');
    expect(labelStyle.letterSpacing).toBe(0.5);
    expect(labelStyle.color).toBe(darkColors.textSecondary);
    expect(labelStyle.fontSize).toBe(TYPE_SCALE.caption);
    expect(icon.props.size).toBe(ICON_SIZES.xxs);
    expect(icon.props.color).toBe(darkColors.textSecondary);
  });

  it('updates theme colors and font size under configured text size', async () => {
    setConfig({ textSize: 'large' });
    setColors({ textSecondary: '#A0A0A0' });
    const view = await render(<SectionTitle {...baseProps()} />);
    const labelStyle = flattenStyle(view.getByText('Collections').props.style);
    const icon = view.getByText(ICONS.collection);

    expect(labelStyle.color).toBe('#A0A0A0');
    expect(labelStyle.fontSize).toBe(Math.round(TYPE_SCALE.caption * TEXT_SIZE_SCALE.large));
    expect(icon.props.color).toBe('#A0A0A0');
  });

  it('updates icon and label on rerender while preserving styling', async () => {
    const view = await render(<SectionTitle {...baseProps()} />);

    await view.rerender(
      <SectionTitle icon={ICONS.list} label="Lists" />,
    );
    const labelStyle = flattenStyle(view.getByText('Lists').props.style);

    expect(view.queryByText('Collections')).toBeNull();
    expect(view.queryByText(ICONS.collection)).toBeNull();
    expect(view.getByText(ICONS.list)).toBeTruthy();
    expect(labelStyle.textTransform).toBe('uppercase');
    expect(labelStyle.fontWeight).toBe(FONT_WEIGHT.bold);
  });
});
