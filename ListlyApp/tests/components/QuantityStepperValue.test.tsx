import { createRef } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react-native';
import type { TextInput } from 'react-native';
import QuantityStepperValue from '../../src/components/QuantityStepperValue';
import { resetStub, setConfig } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { QUANTITY_MAX_DIGITS } from '../../src/utils/quantityInput';
import { FONT_WEIGHT, TEXT_SIZE_SCALE, TYPE_SCALE } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';

function baseProps(
  overrides: Partial<Parameters<typeof QuantityStepperValue>[0]> = {},
) {
  return {
    inputRef: createRef<TextInput>(),
    value: '3',
    label: 'Quantity',
    width: 44,
    height: 32,
    onChangeText: vi.fn(),
    onFocus: vi.fn(),
    onBlur: vi.fn(),
    onSubmitEditing: vi.fn(),
    ...overrides,
  };
}

describe('QuantityStepperValue', () => {
  beforeEach(() => resetStub());

  it('renders a numeric TextInput with label, value and input configuration', async () => {
    const view = await render(<QuantityStepperValue {...baseProps()} />);
    const input = view.getByLabelText('Quantity');

    expect(input.props.value).toBe('3');
    expect(input.props.accessibilityValue).toEqual({ text: '3' });
    expect(input.props.keyboardType).toBe('number-pad');
    expect(input.props.inputMode).toBe('numeric');
    expect(input.props.maxLength).toBe(QUANTITY_MAX_DIGITS);
    expect(input.props.selectTextOnFocus).toBe(true);
    expect(input.props.returnKeyType).toBe('done');
  });

  it('applies centered semibold tabular value styling with passed dimensions and theme color', async () => {
    const view = await render(
      <QuantityStepperValue {...baseProps({ width: 52, height: 36 })} />,
    );
    const input = view.getByLabelText('Quantity');
    const style = flattenStyle(input.props.style);

    expect(style.textAlign).toBe('center');
    expect(style.fontWeight).toBe(FONT_WEIGHT.semibold);
    expect(style.paddingHorizontal).toBe(0);
    expect(style.paddingVertical).toBe(0);
    expect(style.textAlignVertical).toBe('center');
    expect(style.fontVariant).toEqual(['tabular-nums']);
    expect(style.color).toBe(darkColors.text);
    expect(style.fontSize).toBe(TYPE_SCALE.control);
    expect(style.width).toBe(52);
    expect(style.height).toBe(36);
  });

  it('forwards typing, focus, blur and submit callback shapes', async () => {
    const props = baseProps();
    const view = await render(<QuantityStepperValue {...props} />);
    const input = view.getByLabelText('Quantity');

    fireEvent.changeText(input, '42');
    expect(props.onChangeText).toHaveBeenCalledWith('42');

    input.props.onFocus();
    expect(props.onFocus).toHaveBeenCalledTimes(1);

    input.props.onBlur();
    expect(props.onBlur).toHaveBeenCalledTimes(1);

    input.props.onSubmitEditing();
    expect(props.onSubmitEditing).toHaveBeenCalledTimes(1);
  });

  it('updates value, dimensions, label and callback on rerender', async () => {
    const firstChange = vi.fn();
    const secondChange = vi.fn();
    const inputRef = createRef<TextInput>();
    const view = await render(
      <QuantityStepperValue {...baseProps({ inputRef, onChangeText: firstChange })} />,
    );

    await view.rerender(
      <QuantityStepperValue
        {...baseProps({
          inputRef,
          value: '7',
          label: 'Amount quantity',
          width: 60,
          height: 34,
          onChangeText: secondChange,
        })}
      />,
    );
    const input = view.getByLabelText('Amount quantity');
    const style = flattenStyle(input.props.style);

    expect(view.queryByLabelText('Quantity')).toBeNull();
    expect(input.props.value).toBe('7');
    expect(input.props.accessibilityValue).toEqual({ text: '7' });
    expect(style.width).toBe(60);
    expect(style.height).toBe(34);
    fireEvent.changeText(input, '8');
    expect(firstChange).not.toHaveBeenCalled();
    expect(secondChange).toHaveBeenCalledWith('8');
  });

  it('scales the font size with the configured text size while keeping passed geometry', async () => {
    const props = baseProps();
    const view = await render(<QuantityStepperValue {...props} />);

    setConfig({ textSize: 'large' });
    await view.rerender(<QuantityStepperValue {...props} />);
    const style = flattenStyle(view.getByLabelText('Quantity').props.style);

    expect(style.fontSize).toBe(Math.round(TYPE_SCALE.control * TEXT_SIZE_SCALE.large));
    expect(style.width).toBe(44);
    expect(style.height).toBe(32);
    expect(style.textAlign).toBe('center');
    expect(style.fontVariant).toEqual(['tabular-nums']);
  });
});
