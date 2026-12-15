import { beforeEach, describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react-native';
import { useResolvedAmountFormat } from '../../src/hooks/useResolvedAmountFormat';
import { resetStub, setConfig } from '../helpers/configStub';
import { AMOUNT_FORMATS } from '../../src/constants/types';
import type { AmountFormatOptions } from '../../src/utils/numeric';

describe('useResolvedAmountFormat', () => {
  beforeEach(() => resetStub());

  it('falls back to the global config', async () => {
    const defaults = await renderHook(() => useResolvedAmountFormat());
    expect(defaults.result.current).toEqual({ currency: 'none', amountFormat: AMOUNT_FORMATS.plain });

    setConfig({ currency: 'currency_euro', amountFormat: AMOUNT_FORMATS.comma });
    const configured = await renderHook(() => useResolvedAmountFormat());
    expect(configured.result.current).toEqual({
      currency: 'currency_euro',
      amountFormat: AMOUNT_FORMATS.comma,
    });
  });

  it('prefers the per-list override over the global config', async () => {
    setConfig({ currency: 'currency_euro', amountFormat: AMOUNT_FORMATS.comma });
    const override: Required<AmountFormatOptions> = {
      currency: 'currency_chf',
      amountFormat: AMOUNT_FORMATS.dot,
    };
    const { result } = await renderHook(() => useResolvedAmountFormat(override));

    expect(result.current).toBe(override);
  });
});
