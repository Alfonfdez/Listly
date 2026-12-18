import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import SettingsPickerTrigger from '../../src/components/settings/SettingsPickerTrigger';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { FIELD_BOX } from '../../src/components/componentStyles';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { FONT_WEIGHT } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof SettingsPickerTrigger>[0]> = {}) {
  return {
    value: 'Use global (Euro)',
    accessibilityLabel: 'Currency',
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('SettingsPickerTrigger', () => {
  beforeEach(() => resetStub());

  it('renders the value with button role/accessibility label and calls onPress', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<SettingsPickerTrigger {...props} />);
    const trigger = view.getByLabelText('Currency');

    expect(trigger.props.accessibilityRole).toBe('button');
    expect(within(trigger).getByText('Use global (Euro)')).toBeTruthy();
    await user.press(trigger);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('applies the field box geometry, space-between alignment, gap and border color', async () => {
    const view = await render(<SettingsPickerTrigger {...baseProps()} />);
    const style = flattenStyle(view.getByLabelText('Currency').props.style);

    expect(style.flexDirection).toBe('row');
    expect(style.alignItems).toBe('center');
    expect(style.justifyContent).toBe('space-between');
    expect(style.gap).toBe(12);
    expect(style.borderWidth).toBe(FIELD_BOX.borderWidth);
    expect(style.borderRadius).toBe(FIELD_BOX.borderRadius);
    expect(style.paddingHorizontal).toBe(FIELD_BOX.paddingHorizontal);
    expect(style.paddingVertical).toBe(FIELD_BOX.paddingVertical);
    expect(style.borderColor).toBe(darkColors.border);
  });

  it('uses flex medium-weight theme text at control size for the value', async () => {
    const view = await render(<SettingsPickerTrigger {...baseProps()} />);
    const value = within(view.getByLabelText('Currency')).getByText('Use global (Euro)');
    const style = flattenStyle(value.props.style);

    expect(style.flex).toBe(1);
    expect(style.fontWeight).toBe(FONT_WEIGHT.medium);
    expect(style.color).toBe(darkColors.text);
    expect(typeof style.fontSize).toBe('number');
  });

  it('renders the small secondary-colored chevron down icon', async () => {
    const view = await render(<SettingsPickerTrigger {...baseProps()} />);
    const icon = within(view.getByLabelText('Currency')).getByText(ICONS.chevronDown);

    expect(icon.props.size).toBe(ICON_SIZES.sm);
    expect(icon.props.color).toBe(darkColors.textSecondary);
  });

  it('updates value, accessibility label and callback on rerender', async () => {
    const user = userEvent.setup();
    const firstPress = vi.fn();
    const secondPress = vi.fn();
    const view = await render(
      <SettingsPickerTrigger {...baseProps({ onPress: firstPress })} />,
    );

    await view.rerender(
      <SettingsPickerTrigger
        value="1.234,56"
        accessibilityLabel="Decimal separator"
        onPress={secondPress}
      />,
    );
    const trigger = view.getByLabelText('Decimal separator');

    expect(within(trigger).getByText('1.234,56')).toBeTruthy();
    expect(view.queryByLabelText('Currency')).toBeNull();
    await user.press(trigger);
    expect(firstPress).not.toHaveBeenCalled();
    expect(secondPress).toHaveBeenCalledTimes(1);
  });
});
