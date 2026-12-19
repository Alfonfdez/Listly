import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import NumericFormatField from '../../src/components/NumericFormatField';
import { resetStub, setConfig } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { FIELD_BOX } from '../../src/components/componentStyles';
import { SECTION_TITLE_FONT_SIZE } from '../../src/components/textStyles';
import { ICONS } from '../../src/constants/icons';
import { FONT_WEIGHT, TEXT_SIZE_SCALE, TYPE_SCALE } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof NumericFormatField>[0]> = {}) {
  return {
    label: 'Currency',
    valueLabel: 'Global (EUR)',
    accessibilityLabel: 'Currency: Global (EUR)',
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('NumericFormatField', () => {
  beforeEach(() => resetStub());

  it('renders the FormField label and NumericFormatTrigger value', async () => {
    const view = await render(<NumericFormatField {...baseProps()} />);
    const trigger = view.getByLabelText('Currency: Global (EUR)');

    expect(view.getByText('Currency')).toBeTruthy();
    expect(trigger.props.accessibilityRole).toBe('button');
    expect(within(trigger).getByText('Global (EUR)')).toBeTruthy();
  });

  it('keeps the composed accessibility label separate and truncates the visible label to one line', async () => {
    const view = await render(
      <NumericFormatField
        {...baseProps({
          valueLabel: 'Global — Euro (EUR) (1,234.56)',
          accessibilityLabel: 'Currency: Global — Euro (EUR) (1,234.56)',
        })}
      />,
    );
    const trigger = view.getByLabelText('Currency: Global — Euro (EUR) (1,234.56)');
    const value = within(trigger).getByText('Global — Euro (EUR) (1,234.56)');
    const chevron = within(trigger).getByText(ICONS.chevronForward);

    expect(value.props.numberOfLines).toBe(1);
    expect(chevron.props.color).toBe(darkColors.textSecondary);
  });

  it('invokes onPress when the trigger is pressed', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<NumericFormatField {...props} />);

    await user.press(view.getByLabelText('Currency: Global (EUR)'));
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('updates field label, trigger value, accessibility label and callback on rerender', async () => {
    const user = userEvent.setup();
    const firstPress = vi.fn();
    const secondPress = vi.fn();
    const view = await render(<NumericFormatField {...baseProps({ onPress: firstPress })} />);

    await view.rerender(
      <NumericFormatField
        label="Decimal separator"
        valueLabel="Plain (1234.56)"
        accessibilityLabel="Decimal separator: Plain (1234.56)"
        onPress={secondPress}
      />,
    );
    const trigger = view.getByLabelText('Decimal separator: Plain (1234.56)');

    expect(view.queryByText('Currency')).toBeNull();
    expect(view.getByText('Decimal separator')).toBeTruthy();
    expect(view.queryByLabelText('Currency: Global (EUR)')).toBeNull();
    expect(within(trigger).getByText('Plain (1234.56)')).toBeTruthy();
    await user.press(trigger);
    expect(firstPress).not.toHaveBeenCalled();
    expect(secondPress).toHaveBeenCalledTimes(1);
  });

  it('keeps the field header and trigger field-box styles while scaling typography', async () => {
    setConfig({ textSize: 'large' });
    const view = await render(<NumericFormatField {...baseProps()} />);
    const fieldLabel = view.getByText('Currency');
    const headerStyle = flattenStyle(fieldLabel.parent?.props.style);
    const labelStyle = flattenStyle(fieldLabel.props.style);
    const trigger = view.getByLabelText('Currency: Global (EUR)');
    const triggerStyle = flattenStyle(trigger.props.style);
    const valueStyle = flattenStyle(within(trigger).getByText('Global (EUR)').props.style);

    expect(headerStyle.flexDirection).toBe('row');
    expect(headerStyle.alignItems).toBe('center');
    expect(headerStyle.justifyContent).toBe('space-between');
    expect(headerStyle.gap).toBe(8);
    expect(labelStyle.fontWeight).toBe(FONT_WEIGHT.semibold);
    expect(labelStyle.fontSize).toBe(
      Math.round(SECTION_TITLE_FONT_SIZE * TEXT_SIZE_SCALE.large),
    );
    expect(triggerStyle.flexDirection).toBe('row');
    expect(triggerStyle.alignItems).toBe('center');
    expect(triggerStyle.gap).toBe(12);
    expect(triggerStyle.borderWidth).toBe(FIELD_BOX.borderWidth);
    expect(triggerStyle.borderRadius).toBe(FIELD_BOX.borderRadius);
    expect(triggerStyle.paddingHorizontal).toBe(FIELD_BOX.paddingHorizontal);
    expect(triggerStyle.paddingVertical).toBe(FIELD_BOX.paddingVertical);
    expect(triggerStyle.backgroundColor).toBe(darkColors.surface);
    expect(triggerStyle.borderColor).toBe(darkColors.border);
    expect(valueStyle.fontWeight).toBe(FONT_WEIGHT.medium);
    expect(valueStyle.color).toBe(darkColors.text);
    expect(valueStyle.fontSize).toBe(Math.round(TYPE_SCALE.control * TEXT_SIZE_SCALE.large));
  });
});
