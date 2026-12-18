import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import CalculatorModal from '../../src/components/CalculatorModal';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { MODAL_FOOTER_TOP_MARGIN } from '../../src/components/componentStyles';

function renderCalculator(overrides: Partial<React.ComponentProps<typeof CalculatorModal>> = {}) {
  const onAccept = vi.fn();
  const onCancel = vi.fn();
  return {
    onAccept,
    onCancel,
    render: render(
      <CalculatorModal
        visible
        initialMinor={null}
        decimalSeparator="."
        onAccept={onAccept}
        onCancel={onCancel}
        {...overrides}
      />,
    ),
  };
}

describe('CalculatorModal', () => {
  beforeEach(() => resetStub());

  it('seeds a non-zero amount and accepts the calculated minor value', async () => {
    const user = userEvent.setup();
    const { render: view, onAccept } = renderCalculator({
      initialMinor: 1234,
      decimalSeparator: ',',
    });
    const modal = await view;

    expect(modal.getByText('12,34')).toBeTruthy();

    await user.press(modal.getByLabelText('+'));
    await user.press(modal.getByLabelText('1'));
    await user.press(modal.getByLabelText('='));

    expect(modal.getByText('= 13,34')).toBeTruthy();

    await user.press(modal.getByLabelText('Accept'));
    expect(onAccept).toHaveBeenCalledWith(1334);
  });

  it('opens empty for zero and accepts a zero result', async () => {
    const user = userEvent.setup();
    const { render: view, onAccept } = renderCalculator({ initialMinor: 0 });
    const modal = await view;

    await user.press(modal.getByLabelText('5'));
    await user.press(modal.getByLabelText('-'));
    await user.press(modal.getByLabelText('5'));
    await user.press(modal.getByLabelText('='));

    expect(modal.getByText('= 0')).toBeTruthy();

    await user.press(modal.getByLabelText('Accept'));
    expect(onAccept).toHaveBeenCalledWith(0);
  });

  it('shows an error for division by zero and disables Accept', async () => {
    const user = userEvent.setup();
    const { render: view } = renderCalculator();
    const modal = await view;

    await user.press(modal.getByLabelText('5'));
    await user.press(modal.getByLabelText('÷'));
    await user.press(modal.getByLabelText('0'));
    await user.press(modal.getByLabelText('='));

    expect(modal.getByText('Error')).toBeTruthy();
    expect(modal.getByLabelText('Accept').props.accessibilityState.disabled).toBe(true);
  });

  it('keeps bottom clearance between the keypad and the footer divider', async () => {
    const { render: view } = renderCalculator();
    const modal = await view;
    const keypad = modal.getByTestId('calculator-keypad');

    expect(flattenStyle(keypad.props.style).marginBottom).toBe(MODAL_FOOTER_TOP_MARGIN);
  });

  it('supports clear and backspace', async () => {
    const user = userEvent.setup();
    const { render: view } = renderCalculator();
    const modal = await view;

    await user.press(modal.getByLabelText('1'));
    await user.press(modal.getByLabelText('2'));
    await user.press(modal.getByLabelText('3'));
    await user.press(modal.getByLabelText('Backspace'));
    expect(modal.getByText('12')).toBeTruthy();

    await user.press(modal.getByLabelText('C'));
    expect(modal.queryByText('12')).toBeNull();
    expect(modal.getByLabelText('Accept').props.accessibilityState.disabled).toBe(true);
  });
});
