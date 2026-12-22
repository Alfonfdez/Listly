import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import type { TextInput } from 'react-native';
import { useQuantityStepperInput } from '../../src/hooks/useQuantityStepperInput';
import { MAX_QUANTITY } from '../../src/constants/types';

interface Props {
  value: number;
  onChange: (value: number) => void;
}

function renderInput(initial: Props) {
  return renderHook(
    ({ value, onChange }: Props) => useQuantityStepperInput(value, onChange),
    { initialProps: initial },
  );
}

describe('useQuantityStepperInput', () => {
  it('initializes from value and syncs external changes while unfocused', async () => {
    const onChange = vi.fn();
    const { result, rerender } = await renderInput({ value: 2, onChange });
    expect(result.current.text).toBe('2');

    await rerender({ value: 5, onChange });
    expect(result.current.text).toBe('5');
  });

  it('sanitizes typed digits, truncates and reports the parsed quantity', async () => {
    const onChange = vi.fn();
    const { result } = await renderInput({ value: 3, onChange });

    await act(async () => {
      result.current.changeText('1a2b3456');
    });
    expect(result.current.text).toBe('1234');
    expect(onChange).toHaveBeenLastCalledWith(1234);

    await act(async () => {
      result.current.changeText('');
    });
    expect(result.current.text).toBe('');
    expect(onChange).toHaveBeenLastCalledWith(0);
  });

  it('clamps applied values and forwards the clamped number', async () => {
    const onChange = vi.fn();
    const { result } = await renderInput({ value: 3, onChange });

    await act(async () => {
      result.current.apply(-5);
    });
    expect(result.current.text).toBe('0');
    expect(onChange).toHaveBeenLastCalledWith(0);

    await act(async () => {
      result.current.apply(MAX_QUANTITY + 10);
    });
    expect(result.current.text).toBe(String(MAX_QUANTITY));
    expect(onChange).toHaveBeenLastCalledWith(MAX_QUANTITY);

    await act(async () => {
      result.current.apply(3);
    });
    expect(result.current.text).toBe('3');
    expect(onChange).toHaveBeenLastCalledWith(3);
  });

  it('retains typed text while focused and normalizes on blur/submit', async () => {
    const onChange = vi.fn();
    const { result, rerender } = await renderInput({ value: 2, onChange });

    await act(async () => {
      result.current.handleFocus();
      result.current.changeText('9');
    });
    await rerender({ value: 6, onChange });
    expect(result.current.text).toBe('9');

    await act(async () => {
      result.current.handleBlur();
    });
    expect(result.current.text).toBe('6');

    await act(async () => {
      result.current.handleFocus();
      result.current.changeText('12');
    });
    await rerender({ value: 8, onChange });
    expect(result.current.text).toBe('12');

    const blur = vi.fn();
    result.current.inputRef.current = { blur } as unknown as TextInput;
    await act(async () => {
      result.current.handleSubmitEditing();
    });
    expect(result.current.text).toBe('8');
    expect(blur).toHaveBeenCalledTimes(1);

    result.current.inputRef.current = null;
    await act(async () => {
      result.current.handleSubmitEditing();
    });
    expect(result.current.text).toBe('8');
  });

  it('uses updated callbacks and values after rerender', async () => {
    const firstChange = vi.fn();
    const secondChange = vi.fn();
    const { result, rerender } = await renderInput({ value: 2, onChange: firstChange });

    await rerender({ value: 7, onChange: secondChange });

    await act(async () => {
      result.current.apply(4);
    });
    expect(secondChange).toHaveBeenLastCalledWith(4);
    expect(firstChange).not.toHaveBeenCalled();

    await act(async () => {
      result.current.changeText('1x5');
    });
    expect(result.current.text).toBe('15');
    expect(secondChange).toHaveBeenLastCalledWith(15);

    await act(async () => {
      result.current.handleFocus();
      result.current.changeText('99');
      result.current.handleBlur();
    });
    expect(result.current.text).toBe('7');
  });
});
