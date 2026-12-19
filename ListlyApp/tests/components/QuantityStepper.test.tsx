import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, userEvent, waitFor } from '@testing-library/react-native';
import QuantityStepper from '../../src/components/QuantityStepper';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { BUTTON_BORDER_RADIUS, FIELD_BOX } from '../../src/components/componentStyles';
import { FIELD_HEIGHT } from '../../src/constants/layout';
import { MAX_QUANTITY } from '../../src/constants/types';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof QuantityStepper>[0]> = {}) {
  return {
    value: 2,
    onChange: vi.fn(),
    label: 'Quantity',
    decrementLabel: 'Decrease quantity',
    incrementLabel: 'Increase quantity',
    compact: false,
    ...overrides,
  };
}

describe('QuantityStepper', () => {
  beforeEach(() => resetStub());

  it('renders the current value and disables controls at the bounds', async () => {
    const zero = await render(<QuantityStepper {...baseProps({ value: 0 })} />);
    expect(zero.getByLabelText('Quantity').props.value).toBe('0');
    expect(zero.getByLabelText('Decrease quantity').props.accessibilityState).toEqual({
      disabled: true,
    });
    expect(zero.getByLabelText('Increase quantity').props.accessibilityState).toEqual({
      disabled: false,
    });

    await zero.rerender(<QuantityStepper {...baseProps({ value: MAX_QUANTITY })} />);
    expect(zero.getByLabelText('Quantity').props.value).toBe(String(MAX_QUANTITY));
    expect(zero.getByLabelText('Decrease quantity').props.accessibilityState).toEqual({
      disabled: false,
    });
    expect(zero.getByLabelText('Increase quantity').props.accessibilityState).toEqual({
      disabled: true,
    });
  });

  it('forwards clamped increments and decrements through onChange', async () => {
    const user = userEvent.setup();
    const props = baseProps({ value: 2 });
    const view = await render(<QuantityStepper {...props} />);

    await user.press(view.getByLabelText('Increase quantity'));
    await user.press(view.getByLabelText('Decrease quantity'));
    expect(props.onChange).toHaveBeenNthCalledWith(1, 3);
    expect(props.onChange).toHaveBeenNthCalledWith(2, 1);

    await view.rerender(<QuantityStepper {...props} value={MAX_QUANTITY - 1} />);
    await user.press(view.getByLabelText('Increase quantity'));
    expect(props.onChange).toHaveBeenLastCalledWith(MAX_QUANTITY);

    await view.rerender(<QuantityStepper {...props} value={MAX_QUANTITY} />);
    await user.press(view.getByLabelText('Increase quantity'));
    expect(props.onChange).toHaveBeenCalledTimes(3);
  });

  it('sanitizes and truncates typed digits and updates the displayed text', async () => {
    const props = baseProps({ value: 3 });
    const view = await render(<QuantityStepper {...props} />);
    const input = view.getByLabelText('Quantity');

    fireEvent.changeText(input, '1a2b3456');
    expect(props.onChange).toHaveBeenLastCalledWith(1234);
    await waitFor(() => expect(view.getByLabelText('Quantity').props.value).toBe('1234'));

    fireEvent.changeText(view.getByLabelText('Quantity'), '');
    expect(props.onChange).toHaveBeenLastCalledWith(0);
    await waitFor(() => expect(view.getByLabelText('Quantity').props.value).toBe(''));
  });

  it('syncs external values while unfocused but preserves typing until blur', async () => {
    const props = baseProps({ value: 2 });
    const view = await render(<QuantityStepper {...props} />);
    expect(view.getByLabelText('Quantity').props.value).toBe('2');

    await view.rerender(<QuantityStepper {...props} value={5} />);
    expect(view.getByLabelText('Quantity').props.value).toBe('5');

    view.getByLabelText('Quantity').props.onFocus();
    fireEvent.changeText(view.getByLabelText('Quantity'), '9');
    await waitFor(() => expect(view.getByLabelText('Quantity').props.value).toBe('9'));
    await view.rerender(<QuantityStepper {...props} value={6} />);
    expect(view.getByLabelText('Quantity').props.value).toBe('9');

    await act(async () => {
      view.getByLabelText('Quantity').props.onBlur();
    });
    expect(view.getByLabelText('Quantity').props.value).toBe('6');

    view.getByLabelText('Quantity').props.onFocus();
    fireEvent.changeText(view.getByLabelText('Quantity'), '12');
    await waitFor(() => expect(view.getByLabelText('Quantity').props.value).toBe('12'));
    await view.rerender(<QuantityStepper {...props} value={8} />);
    expect(view.getByLabelText('Quantity').props.value).toBe('12');

    fireEvent(view.getByLabelText('Quantity'), 'submitEditing');
    await waitFor(() => expect(view.getByLabelText('Quantity').props.value).toBe('8'));
  });

  it('applies compact layout/field surface styling and swaps callbacks on rerender', async () => {
    const user = userEvent.setup();
    const firstChange = vi.fn();
    const secondChange = vi.fn();
    const view = await render(<QuantityStepper {...baseProps({ onChange: firstChange })} />);
    const regularStyle = flattenStyle(view.getByLabelText('Quantity').parent?.props.style);

    expect(regularStyle.flexDirection).toBe('row');
    expect(regularStyle.alignItems).toBe('center');
    expect(regularStyle.borderWidth).toBe(FIELD_BOX.borderWidth);
    expect(regularStyle.borderRadius).toBe(BUTTON_BORDER_RADIUS);
    expect(regularStyle.paddingHorizontal).toBe(4);
    expect(regularStyle.backgroundColor).toBe(darkColors.background);
    expect(regularStyle.borderColor).toBe(darkColors.border);
    expect(regularStyle.height).toBeGreaterThanOrEqual(FIELD_HEIGHT);
    expect(flattenStyle(view.getByLabelText('Decrease quantity').props.style).width).toBe(32);
    expect(flattenStyle(view.getByLabelText('Quantity').props.style).width).toBe(44);

    await view.rerender(
      <QuantityStepper {...baseProps({ compact: true, onChange: secondChange })} />,
    );
    const compactStyle = flattenStyle(view.getByLabelText('Quantity').parent?.props.style);
    expect(compactStyle.paddingHorizontal).toBe(2);
    expect(flattenStyle(view.getByLabelText('Decrease quantity').props.style).width).toBe(24);

    await user.press(view.getByLabelText('Increase quantity'));
    expect(firstChange).not.toHaveBeenCalled();
    expect(secondChange).toHaveBeenCalledWith(3);
  });
});
