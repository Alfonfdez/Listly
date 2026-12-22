import { describe, expect, it } from 'vitest';
import { resolveItemTotalDisplay } from '../../src/utils/itemFormDisplay';
import { CURRENCY_NONE } from '../../src/constants/currencies';

describe('resolveItemTotalDisplay', () => {
  it('keeps no currency and the base label unchanged', () => {
    expect(resolveItemTotalDisplay(CURRENCY_NONE, 'Total')).toEqual({
      totalHasCode: false,
      totalCurrency: CURRENCY_NONE,
      totalLabel: 'Total',
    });
  });

  it('keeps a euro symbol on the Total field with the base label', () => {
    expect(resolveItemTotalDisplay('currency_euro', 'Total')).toEqual({
      totalHasCode: false,
      totalCurrency: 'currency_euro',
      totalLabel: 'Total',
    });
  });

  it('keeps another inline symbol currency with the base label', () => {
    expect(resolveItemTotalDisplay('currency_usd', 'Total')).toEqual({
      totalHasCode: false,
      totalCurrency: 'currency_usd',
      totalLabel: 'Total',
    });
  });

  it('moves a three-letter CHF code into the Total label', () => {
    expect(resolveItemTotalDisplay('currency_chf', 'Total')).toEqual({
      totalHasCode: true,
      totalCurrency: CURRENCY_NONE,
      totalLabel: 'Total (CHF)',
    });
  });

  it('appends another code using the provided base label', () => {
    expect(resolveItemTotalDisplay('currency_aed', 'Line total')).toEqual({
      totalHasCode: true,
      totalCurrency: CURRENCY_NONE,
      totalLabel: 'Line total (AED)',
    });
  });
});
