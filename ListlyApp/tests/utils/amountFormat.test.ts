import { describe, expect, it } from 'vitest';
import {
  clampAmountMinor,
  decimalSeparator,
  formatAmount,
  formatAmountCode,
  formatAmountInput,
  formatMinor,
  formatPercent2,
  parseAmountInput,
  resolveListAmountFormat,
  sanitizeAmountText,
  toDisplayAmount,
} from '../../src/utils/amountFormat';
import { AMOUNT_FORMATS, MAX_AMOUNT_MINOR } from '../../src/constants/types';

describe('amountFormat', () => {
  it('resolves list overrides and decimal separators', () => {
    const global = { currency: 'currency_euro' as const, amountFormat: AMOUNT_FORMATS.comma };
    expect(resolveListAmountFormat(null, global)).toEqual(global);
    expect(resolveListAmountFormat({ currency: null, amount_format: null }, global)).toEqual(global);
    expect(
      resolveListAmountFormat({ currency: 'currency_chf', amount_format: AMOUNT_FORMATS.dot }, global),
    ).toEqual({ currency: 'currency_chf', amountFormat: AMOUNT_FORMATS.dot });

    expect(decimalSeparator(AMOUNT_FORMATS.comma)).toBe(',');
    expect(decimalSeparator(AMOUNT_FORMATS.dot)).toBe('.');
    expect(decimalSeparator(AMOUNT_FORMATS.plain)).toBe('.');
    expect(decimalSeparator()).toBe('.');
  });

  it('sanitizes and parses plain, comma and mixed amount input', () => {
    expect(sanitizeAmountText('123bgbv456')).toBe('123456');
    expect(sanitizeAmountText('1.2.3')).toBe('1.23');
    expect(sanitizeAmountText('1.999')).toBe('1.99');
    expect(sanitizeAmountText('1.234,56')).toBe('1234.56');
    expect(sanitizeAmountText('12.')).toBe('12.');
    expect(sanitizeAmountText('9999999')).toBe('999999');

    expect(parseAmountInput('12')).toBe(1200);
    expect(parseAmountInput('12.34')).toBe(1234);
    expect(parseAmountInput('12,34')).toBe(1234);
    expect(parseAmountInput('1.234,56')).toBe(123456);
    expect(parseAmountInput('1,234.56')).toBe(123456);
    expect(parseAmountInput('1.2.3')).toBe(123);
    expect(parseAmountInput('abc')).toBe(0);
    expect(parseAmountInput('9999999.99')).toBe(MAX_AMOUNT_MINOR);
  });

  it('formats minor units and amounts with symbols or ISO codes', () => {
    expect(formatMinor(0)).toBe('0.00');
    expect(formatMinor(5)).toBe('0.05');
    expect(formatMinor(1234)).toBe('12.34');
    expect(formatMinor(null)).toBe('0.00');

    expect(formatAmount(123456)).toBe('1234.56');
    expect(formatAmount(123456, { amountFormat: AMOUNT_FORMATS.dot })).toBe('1,234.56');
    expect(formatAmount(123456, { amountFormat: AMOUNT_FORMATS.comma })).toBe('1.234,56');
    expect(formatAmount(123456, { currency: 'currency_euro' })).toBe('1234.56 €');
    expect(formatAmount(123456, { currency: 'currency_chf', amountFormat: AMOUNT_FORMATS.comma }))
      .toBe('1.234,56 CHF');
    expect(formatAmountCode(123456, { currency: 'currency_usd', amountFormat: AMOUNT_FORMATS.comma }))
      .toBe('1.234,56 USD');
    expect(formatAmountCode(123456, { currency: 'none' })).toBe('1234.56');
  });

  it('swaps separators for display, input seeds and percentages', () => {
    expect(toDisplayAmount('12.34', AMOUNT_FORMATS.comma)).toBe('12,34');
    expect(toDisplayAmount('12.', AMOUNT_FORMATS.comma)).toBe('12,');
    expect(formatAmountInput(1234)).toBe('12.34');
    expect(formatAmountInput(1234, AMOUNT_FORMATS.comma)).toBe('12,34');
    expect(formatPercent2(13.956)).toBe('13.96');
    expect(formatPercent2(100)).toBe('100.00');
    expect(formatPercent2(100 / 3)).toBe('33.33');
    expect(formatPercent2(13.956, AMOUNT_FORMATS.comma)).toBe('13,96');
  });

  it('clamps amount minor values', () => {
    expect(clampAmountMinor(12.4)).toBe(12);
    expect(clampAmountMinor(12.6)).toBe(13);
    expect(clampAmountMinor(-5)).toBe(0);
    expect(clampAmountMinor(MAX_AMOUNT_MINOR + 1)).toBe(MAX_AMOUNT_MINOR);
    expect(clampAmountMinor(Number.NaN)).toBe(0);
  });
});
