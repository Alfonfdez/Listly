import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useAmountInput } from '../../src/hooks/useAmountInput';
import type { AmountFormat } from '../../src/constants/types';

describe('useAmountInput', () => {
  it('sanitizes typed text and derives minor units and plain display', async () => {
    const { result } = await renderHook(() => useAmountInput());

    await act(async () => {
      result.current.onAmountChange('1a2.345');
    });

    expect(result.current.amount).toBe('12.34');
    expect(result.current.amountMinor).toBe(1234);
    expect(result.current.amountDisplay).toBe('12.34');
  });

  it('formats the display with comma without changing the stored amount', async () => {
    const { result } = await renderHook(() => useAmountInput({ amountFormat: 'comma' }));

    await act(async () => {
      result.current.onAmountChange('1,50');
    });

    expect(result.current.amount).toBe('1.50');
    expect(result.current.amountDisplay).toBe('1,50');
    expect(result.current.amountMinor).toBe(150);
  });

  it('clears zero or empty values on focus and keeps non-zero values', async () => {
    const { result } = await renderHook(() => useAmountInput());

    await act(async () => {
      result.current.applyAmount('0.00');
    });
    expect(result.current.amount).toBe('0.00');
    await act(async () => {
      result.current.onAmountFocus();
    });
    expect(result.current.amount).toBe('');

    await act(async () => {
      result.current.applyAmount('');
    });
    await act(async () => {
      result.current.onAmountFocus();
    });
    expect(result.current.amount).toBe('');

    await act(async () => {
      result.current.applyAmount('1.20');
    });
    await act(async () => {
      result.current.onAmountFocus();
    });
    expect(result.current.amount).toBe('1.20');
  });

  it('restores the previous amount on untouched blur and keeps typed values', async () => {
    const { result } = await renderHook(() => useAmountInput());

    await act(async () => {
      result.current.applyAmount('0.00');
    });
    await act(async () => {
      result.current.onAmountFocus();
    });
    expect(result.current.amount).toBe('');
    await act(async () => {
      result.current.onAmountBlur();
    });
    expect(result.current.amount).toBe('0.00');

    await act(async () => {
      result.current.onAmountFocus();
    });
    await act(async () => {
      result.current.onAmountChange('2.50');
    });
    await act(async () => {
      result.current.onAmountBlur();
    });
    expect(result.current.amount).toBe('2.50');

    await act(async () => {
      result.current.applyAmount('');
    });
    await act(async () => {
      result.current.onAmountFocus();
    });
    await act(async () => {
      result.current.onAmountBlur();
    });
    expect(result.current.amount).toBe('');
  });

  it('resets focus state on applyAmount, supports setAmount and updates display on rerender', async () => {
    const { result, rerender } = await renderHook(
      ({ amountFormat }: { amountFormat: AmountFormat }) => useAmountInput({ amountFormat }),
      { initialProps: { amountFormat: 'plain' as AmountFormat } },
    );

    await act(async () => {
      result.current.onAmountChange('1.50');
    });
    expect(result.current.amountDisplay).toBe('1.50');

    await rerender({ amountFormat: 'comma' });
    expect(result.current.amount).toBe('1.50');
    expect(result.current.amountDisplay).toBe('1,50');

    await act(async () => {
      result.current.applyAmount('0.00');
    });
    await act(async () => {
      result.current.onAmountFocus();
    });
    expect(result.current.amount).toBe('');
    await act(async () => {
      result.current.applyAmount('2.00');
    });
    await act(async () => {
      result.current.onAmountBlur();
    });
    expect(result.current.amount).toBe('2.00');

    await act(async () => {
      result.current.setAmount('3.00');
    });
    expect(result.current.amount).toBe('3.00');
    expect(result.current.amountMinor).toBe(300);
  });
});
