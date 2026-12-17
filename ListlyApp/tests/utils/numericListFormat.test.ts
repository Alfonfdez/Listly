import { describe, expect, it } from 'vitest';
import {
  currencyLabelFor,
  formatNameFor,
  resolveNumericListFormatDisplay,
} from '../../src/utils/numericListFormat';
import { en } from '../../src/i18n/en';
import { AMOUNT_FORMATS } from '../../src/constants/types';

const GLOBAL = { currency: 'currency_euro', amountFormat: AMOUNT_FORMATS.comma } as const;

describe('numericListFormat', () => {
  it('wraps the effective global currency when the list inherits', () => {
    const display = resolveNumericListFormatDisplay({
      currency: null,
      amountFormat: null,
      globalFormat: GLOBAL,
      labels: en,
    });
    expect(display.currencyText).toBe(en.list_use_global(en.currency_euro));
  });

  it('shows the direct currency label for an explicit list currency', () => {
    const display = resolveNumericListFormatDisplay({
      currency: 'currency_usd',
      amountFormat: null,
      globalFormat: GLOBAL,
      labels: en,
    });
    expect(display.currencyText).toBe(en.currency_usd);
    expect(display.currencyText).not.toBe(en.list_use_global(en.currency_usd));
  });

  it('wraps the effective global format name when the list inherits', () => {
    const display = resolveNumericListFormatDisplay({
      currency: null,
      amountFormat: null,
      globalFormat: GLOBAL,
      labels: en,
    });
    expect(display.formatText).toBe(en.list_use_global(en.format_comma));
  });

  it('shows worked separator labels for explicit formats', () => {
    const plain = resolveNumericListFormatDisplay({
      currency: null,
      amountFormat: AMOUNT_FORMATS.plain,
      globalFormat: GLOBAL,
      labels: en,
    });
    const comma = resolveNumericListFormatDisplay({
      currency: null,
      amountFormat: AMOUNT_FORMATS.comma,
      globalFormat: GLOBAL,
      labels: en,
    });
    const dot = resolveNumericListFormatDisplay({
      currency: null,
      amountFormat: AMOUNT_FORMATS.dot,
      globalFormat: GLOBAL,
      labels: en,
    });
    expect(plain.formatText).toBe(en.sep_plain);
    expect(comma.formatText).toBe(en.sep_comma);
    expect(dot.formatText).toBe(en.sep_dot);
  });

  it('keeps the global option labels based on the global format when the list overrides both', () => {
    const display = resolveNumericListFormatDisplay({
      currency: 'currency_usd',
      amountFormat: AMOUNT_FORMATS.dot,
      globalFormat: GLOBAL,
      labels: en,
    });
    expect(display.globalCurrencyText).toBe(en.list_use_global(en.currency_euro));
    expect(display.globalFormatText).toBe(en.list_use_global(en.format_comma));
    expect(currencyLabelFor(en, 'none')).toBe(en.currency_none);
    expect(formatNameFor(en, AMOUNT_FORMATS.dot)).toBe(en.format_dot);
  });
});
