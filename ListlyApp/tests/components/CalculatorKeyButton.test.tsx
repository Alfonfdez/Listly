import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import CalculatorKeyButton from '../../src/components/CalculatorKeyButton';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { DISABLED_OPACITY } from '../../src/components/componentStyles';
import { CALC_KEYS } from '../../src/constants/types';
import { ICONS } from '../../src/constants/icons';
import { darkColors, WHITE } from '../../src/constants/themes';
import { calcKeyPresentation } from '../../src/utils/calculatorKeys';
import { en } from '../../src/i18n/en';

function keyLabel(key: string, decimalSeparator = '.') {
  return calcKeyPresentation(key, decimalSeparator).label;
}

function baseProps(overrides: Partial<Parameters<typeof CalculatorKeyButton>[0]> = {}) {
  return {
    calcKey: '7',
    decimalSeparator: '.',
    expression: '',
    hasError: false,
    onPressKey: vi.fn(),
    ...overrides,
  };
}

describe('CalculatorKeyButton', () => {
  beforeEach(() => resetStub());

  it('renders a digit key with label, role, key geometry and calls onPressKey', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<CalculatorKeyButton {...props} />);
    const button = view.getByLabelText('7');
    const style = flattenStyle(button.props.style);

    expect(button.props.accessibilityRole).toBe('button');
    expect(within(button).getByText('7')).toBeTruthy();
    expect(style.flex).toBe(1);
    expect(style.minHeight).toBeGreaterThan(0);
    expect(style.alignItems).toBe('center');
    expect(style.justifyContent).toBe('center');
    expect(style.borderWidth).toBe(1);
    expect(style.backgroundColor).toBe(darkColors.surface);
    expect(flattenStyle(within(button).getByText('7').props.style).color).toBe(darkColors.text);
    await user.press(button);
    expect(props.onPressKey).toHaveBeenCalledWith('7');
  });

  it('applies operator, equals, clear and digit color roles', async () => {
    const view = await render(
      <>
        <CalculatorKeyButton {...baseProps({ calcKey: CALC_KEYS.add })} />
        <CalculatorKeyButton {...baseProps({ calcKey: CALC_KEYS.equals })} />
        <CalculatorKeyButton {...baseProps({ calcKey: CALC_KEYS.clear })} />
        <CalculatorKeyButton {...baseProps({ calcKey: '7' })} />
      </>,
    );

    const operator = view.getByLabelText(keyLabel(CALC_KEYS.add));
    expect(flattenStyle(operator.props.style).backgroundColor).toBe(darkColors.primary);
    expect(flattenStyle(within(operator).getByText(keyLabel(CALC_KEYS.add)).props.style).color).toBe(WHITE);

    const equals = view.getByLabelText(keyLabel(CALC_KEYS.equals));
    expect(flattenStyle(equals.props.style).backgroundColor).toBe(darkColors.green);
    expect(flattenStyle(within(equals).getByText(keyLabel(CALC_KEYS.equals)).props.style).color).toBe(WHITE);

    const clear = view.getByLabelText(keyLabel(CALC_KEYS.clear));
    expect(flattenStyle(clear.props.style).backgroundColor).toBe(darkColors.red);
    expect(flattenStyle(within(clear).getByText(keyLabel(CALC_KEYS.clear)).props.style).color).toBe(WHITE);

    const digit = view.getByLabelText('7');
    expect(flattenStyle(digit.props.style).backgroundColor).toBe(darkColors.surface);
    expect(flattenStyle(within(digit).getByText('7').props.style).color).toBe(darkColors.text);
  });

  it('uses the supplied decimal separator label and key on press', async () => {
    const user = userEvent.setup();
    const props = baseProps({ calcKey: CALC_KEYS.decimal, decimalSeparator: ',' });
    const view = await render(<CalculatorKeyButton {...props} />);
    const button = view.getByLabelText(',');

    expect(within(button).getByText(',')).toBeTruthy();
    await user.press(button);
    expect(props.onPressKey).toHaveBeenCalledWith(CALC_KEYS.decimal);
  });

  it('renders the backspace icon with its label and presses the backspace key', async () => {
    const user = userEvent.setup();
    const props = baseProps({ calcKey: CALC_KEYS.backspace });
    const view = await render(<CalculatorKeyButton {...props} />);
    const button = view.getByLabelText(en.calc_backspace);
    const icon = within(button).getByText(ICONS.backspace);

    expect(icon.props.accessible).toBe(false);
    expect(icon.props.color).toBe(darkColors.text);
    await user.press(button);
    expect(props.onPressKey).toHaveBeenCalledWith(CALC_KEYS.backspace);
  });

  it('disables equals without a valid expression or on error and enables it otherwise', async () => {
    const user = userEvent.setup();
    const props = baseProps({ calcKey: CALC_KEYS.equals });
    const view = await render(<CalculatorKeyButton {...props} />);
    const equalsLabel = keyLabel(CALC_KEYS.equals);
    const disabledButton = view.getByLabelText(equalsLabel);

    expect(flattenStyle(disabledButton.props.style).opacity).toBe(DISABLED_OPACITY);
    await user.press(disabledButton);
    expect(props.onPressKey).not.toHaveBeenCalled();

    await view.rerender(<CalculatorKeyButton {...props} expression="1+" />);
    await user.press(view.getByLabelText(equalsLabel));
    expect(props.onPressKey).toHaveBeenCalledTimes(1);
    expect(props.onPressKey).toHaveBeenCalledWith(CALC_KEYS.equals);

    await view.rerender(<CalculatorKeyButton {...props} expression="1+" hasError />);
    await user.press(view.getByLabelText(equalsLabel));
    expect(props.onPressKey).toHaveBeenCalledTimes(1);
  });
});
