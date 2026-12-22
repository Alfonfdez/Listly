import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useListKindFields } from '../../src/hooks/useListKindFields';
import { AMOUNT_FORMATS, LIST_KINDS } from '../../src/constants/types';

describe('useListKindFields', () => {
  it('defaults to a standard list with inherited numeric format', async () => {
    const { result } = await renderHook(() => useListKindFields());

    expect(result.current.kind).toBe(LIST_KINDS.standard);
    expect(result.current.currency).toBeNull();
    expect(result.current.amountFormat).toBeNull();
    expect(result.current.kindFieldsProps).toMatchObject({
      kind: LIST_KINDS.standard,
      currency: null,
      amountFormat: null,
    });
  });

  it('preserves explicit initial values', async () => {
    const { result } = await renderHook(() => useListKindFields({
      kind: LIST_KINDS.numeric,
      currency: 'currency_chf',
      amountFormat: AMOUNT_FORMATS.dot,
    }));

    expect(result.current.kind).toBe(LIST_KINDS.numeric);
    expect(result.current.currency).toBe('currency_chf');
    expect(result.current.amountFormat).toBe(AMOUNT_FORMATS.dot);
  });

  it('updates kind, currency and format through kindFieldsProps', async () => {
    const { result } = await renderHook(() => useListKindFields());

    await act(async () => {
      result.current.kindFieldsProps.onChangeKind(LIST_KINDS.numeric);
      result.current.kindFieldsProps.onChangeCurrency('currency_euro');
      result.current.kindFieldsProps.onChangeAmountFormat(AMOUNT_FORMATS.comma);
    });

    expect(result.current.kind).toBe(LIST_KINDS.numeric);
    expect(result.current.currency).toBe('currency_euro');
    expect(result.current.amountFormat).toBe(AMOUNT_FORMATS.comma);
    expect(result.current.kindFieldsProps).toMatchObject({
      kind: LIST_KINDS.numeric,
      currency: 'currency_euro',
      amountFormat: AMOUNT_FORMATS.comma,
    });
  });
});
