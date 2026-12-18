import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import NumericFormatTrigger from '../../src/components/NumericFormatTrigger';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { FIELD_BOX } from '../../src/components/componentStyles';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { FONT_WEIGHT } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof NumericFormatTrigger>[0]> = {}) {
  return {
    label: 'Global (EUR)',
    accessibilityLabel: 'Currency: Global (EUR)',
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('NumericFormatTrigger', () => {
  beforeEach(() => resetStub());

  it('renders the label with button role and accessibility label and calls onPress', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<NumericFormatTrigger {...props} />);
    const trigger = view.getByLabelText('Currency: Global (EUR)');

    expect(trigger.props.accessibilityRole).toBe('button');
    expect(within(trigger).getByText('Global (EUR)')).toBeTruthy();
    expect(within(trigger).getByText(ICONS.chevronForward)).toBeTruthy();
    await user.press(trigger);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('keeps the accessibility label separate from the truncated visible label', async () => {
    const view = await render(<NumericFormatTrigger {...baseProps()} />);
    const trigger = view.getByLabelText('Currency: Global (EUR)');
    const label = within(trigger).getByText('Global (EUR)');

    expect(label.props.numberOfLines).toBe(1);
    expect(view.queryByLabelText('Global (EUR)')).toBeNull();
  });

  it('applies the surface colors and field box trigger geometry', async () => {
    const view = await render(<NumericFormatTrigger {...baseProps()} />);
    const style = flattenStyle(view.getByLabelText('Currency: Global (EUR)').props.style);

    expect(style.flexDirection).toBe('row');
    expect(style.alignItems).toBe('center');
    expect(style.gap).toBe(12);
    expect(style.borderWidth).toBe(FIELD_BOX.borderWidth);
    expect(style.borderRadius).toBe(FIELD_BOX.borderRadius);
    expect(style.paddingHorizontal).toBe(FIELD_BOX.paddingHorizontal);
    expect(style.paddingVertical).toBe(FIELD_BOX.paddingVertical);
    expect(style.backgroundColor).toBe(darkColors.surface);
    expect(style.borderColor).toBe(darkColors.border);
  });

  it('applies the label and secondary chevron styles', async () => {
    const view = await render(<NumericFormatTrigger {...baseProps()} />);
    const trigger = view.getByLabelText('Currency: Global (EUR)');
    const labelStyle = flattenStyle(within(trigger).getByText('Global (EUR)').props.style);
    const chevron = within(trigger).getByText(ICONS.chevronForward);

    expect(labelStyle.flex).toBe(1);
    expect(labelStyle.fontWeight).toBe(FONT_WEIGHT.medium);
    expect(labelStyle.color).toBe(darkColors.text);
    expect(typeof labelStyle.fontSize).toBe('number');
    expect(chevron.props.size).toBe(ICON_SIZES.sm);
    expect(chevron.props.color).toBe(darkColors.textSecondary);
  });

  it('updates label, accessibility label and callback on rerender', async () => {
    const user = userEvent.setup();
    const firstPress = vi.fn();
    const secondPress = vi.fn();
    const view = await render(
      <NumericFormatTrigger {...baseProps({ onPress: firstPress })} />,
    );

    await view.rerender(
      <NumericFormatTrigger
        label="1.234,56"
        accessibilityLabel="Decimal separator: 1.234,56"
        onPress={secondPress}
      />,
    );
    const trigger = view.getByLabelText('Decimal separator: 1.234,56');

    expect(within(trigger).getByText('1.234,56')).toBeTruthy();
    expect(view.queryByLabelText('Currency: Global (EUR)')).toBeNull();
    await user.press(trigger);
    expect(firstPress).not.toHaveBeenCalled();
    expect(secondPress).toHaveBeenCalledTimes(1);
  });
});
