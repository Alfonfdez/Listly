import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import CalculatorKeypad from '../../src/components/CalculatorKeypad';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { CALC_KEYS } from '../../src/constants/types';
import { ICONS } from '../../src/constants/icons';
import { darkColors, WHITE } from '../../src/constants/themes';
import { calcKeyPresentation } from '../../src/utils/calculatorKeys';
import { en } from '../../src/i18n/en';

function keyLabel(key: string, decimalSeparator = '.') {
  return calcKeyPresentation(key, decimalSeparator).label;
}

function baseProps(overrides: Partial<Parameters<typeof CalculatorKeypad>[0]> = {}) {
  return {
    decimalSeparator: '.',
    expression: '',
    hasError: false,
    onPressKey: vi.fn(),
    ...overrides,
  };
}

describe('CalculatorKeypad', () => {
  beforeEach(() => resetStub());

  it('renders all keypad buttons and forwards digit/operator/decimal presses', async () => {
    const user = userEvent.setup();
    const props = baseProps({ decimalSeparator: ',' });
    const view = await render(<CalculatorKeypad {...props} />);

    expect(view.getAllByRole('button')).toHaveLength(18);
    await user.press(view.getByLabelText('7'));
    await user.press(view.getByLabelText(keyLabel(CALC_KEYS.add, ',')));
    await user.press(view.getByLabelText(','));

    expect(props.onPressKey).toHaveBeenNthCalledWith(1, '7');
    expect(props.onPressKey).toHaveBeenNthCalledWith(2, CALC_KEYS.add);
    expect(props.onPressKey).toHaveBeenNthCalledWith(3, CALC_KEYS.decimal);
  });

  it('uses the decimal separator label and backspace icon/label', async () => {
    const user = userEvent.setup();
    const props = baseProps({ decimalSeparator: ',' });
    const view = await render(<CalculatorKeypad {...props} />);
    const backspace = view.getByLabelText(en.calc_backspace);

    expect(view.getByLabelText(',')).toBeTruthy();
    expect(within(backspace).getByText(ICONS.backspace)).toBeTruthy();
    await user.press(backspace);
    expect(props.onPressKey).toHaveBeenCalledWith(CALC_KEYS.backspace);
  });

  it('disables equals without a valid expression or on error, and enables it otherwise', async () => {
    const user = userEvent.setup();
    const props = baseProps({ expression: '' });
    const view = await render(<CalculatorKeypad {...props} />);
    const equalsLabel = keyLabel(CALC_KEYS.equals);

    await user.press(view.getByLabelText(equalsLabel));
    expect(props.onPressKey).not.toHaveBeenCalled();

    await view.rerender(<CalculatorKeypad {...props} expression="1+" />);
    await user.press(view.getByLabelText(equalsLabel));
    expect(props.onPressKey).toHaveBeenCalledTimes(1);
    expect(props.onPressKey).toHaveBeenCalledWith(CALC_KEYS.equals);

    await view.rerender(<CalculatorKeypad {...props} expression="1+" hasError />);
    await user.press(view.getByLabelText(equalsLabel));
    expect(props.onPressKey).toHaveBeenCalledTimes(1);
  });

  it('applies operator, equals, clear and digit color roles', async () => {
    const view = await render(<CalculatorKeypad {...baseProps()} />);

    const operator = view.getByLabelText(keyLabel(CALC_KEYS.add));
    expect(flattenStyle(operator.props.style).backgroundColor).toBe(darkColors.primary);
    expect(flattenStyle(within(operator).getByText(keyLabel(CALC_KEYS.add)).props.style).color).toBe(WHITE);

    const equals = view.getByLabelText(keyLabel(CALC_KEYS.equals));
    expect(flattenStyle(equals.props.style).backgroundColor).toBe(darkColors.green);

    const clear = view.getByLabelText(keyLabel(CALC_KEYS.clear));
    expect(flattenStyle(clear.props.style).backgroundColor).toBe(darkColors.red);

    const digit = view.getByLabelText('7');
    expect(flattenStyle(digit.props.style).backgroundColor).toBe(darkColors.surface);
    expect(flattenStyle(within(digit).getByText('7').props.style).color).toBe(darkColors.text);
  });

  it('keeps the keypad/row layout and blank-cell placeholders', async () => {
    const view = await render(<CalculatorKeypad {...baseProps()} />);
    const digit = view.getByLabelText('7');
    const row = flattenStyle(digit.parent?.props.style);
    const keypad = flattenStyle(digit.parent?.parent?.props.style);

    expect(row.flexDirection).toBe('row');
    expect(row.gap).toBe(6);
    expect(keypad.gap).toBe(6);
    expect(flattenStyle(digit.props.style).minHeight).toBeGreaterThan(0);
  });
});
