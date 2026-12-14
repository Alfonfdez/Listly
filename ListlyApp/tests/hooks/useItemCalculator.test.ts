import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useItemCalculator } from '../../src/hooks/useItemCalculator';
import { AMOUNT_FORMATS } from '../../src/constants/types';

describe('useItemCalculator', () => {
  it('opens and cancels without changing the amount', async () => {
    const onAmountChange = vi.fn();
    const { result } = await renderHook(() => useItemCalculator({
      amountMinor: 1234,
      amountFormat: AMOUNT_FORMATS.comma,
      onAmountChange,
    }));

    expect(result.current.modalProps.visible).toBe(false);
    expect(result.current.modalProps.initialMinor).toBe(1234);
    expect(result.current.modalProps.decimalSeparator).toBe(',');

    await act(async () => {
      result.current.open();
    });
    expect(result.current.modalProps.visible).toBe(true);

    await act(async () => {
      result.current.modalProps.onCancel();
    });
    expect(result.current.modalProps.visible).toBe(false);
    expect(onAmountChange).not.toHaveBeenCalled();
  });

  it('accepts a minor value, formats it through onAmountChange and closes', async () => {
    const onAmountChange = vi.fn();
    const { result } = await renderHook(() => useItemCalculator({
      amountMinor: null,
      amountFormat: AMOUNT_FORMATS.plain,
      onAmountChange,
    }));

    expect(result.current.modalProps.decimalSeparator).toBe('.');
    await act(async () => {
      result.current.open();
    });
    await act(async () => {
      result.current.modalProps.onAccept(1334);
    });

    expect(onAmountChange).toHaveBeenCalledWith('13.34');
    expect(result.current.modalProps.visible).toBe(false);
  });
});
