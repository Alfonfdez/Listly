import { CURRENCY_NONE_LABEL_KEY, CURRENCY_OPTIONS, type CurrencyId } from '../constants/currencies';
import { AMOUNT_FORMATS, type AmountFormat } from '../constants/types';
import type { Translations } from '../i18n/en';

export interface AmountFormatSelection {
  currency: CurrencyId;
  amountFormat: AmountFormat;
}

export interface NumericListFormatDisplay {
  currencyText: string;
  formatText: string;
  globalCurrencyText: string;
  globalFormatText: string;
}

export function currencyLabelFor(labels: Translations, value: CurrencyId): string {
  return labels[CURRENCY_OPTIONS.find(option => option.id === value)?.labelKey ?? CURRENCY_NONE_LABEL_KEY];
}

// Bare names for "Use global (...)" so the parentheses don't nest.
export function formatNameFor(labels: Translations, value: AmountFormat): string {
  switch (value) {
    case AMOUNT_FORMATS.comma:
      return labels.format_comma;
    case AMOUNT_FORMATS.dot:
      return labels.format_dot;
    default:
      return labels.format_plain;
  }
}

function formatLabelFor(labels: Translations, value: AmountFormat): string {
  switch (value) {
    case AMOUNT_FORMATS.comma:
      return labels.sep_comma;
    case AMOUNT_FORMATS.dot:
      return labels.sep_dot;
    default:
      return labels.sep_plain;
  }
}

/** Per-list/global currency and decimal-separator display texts for numeric lists. */
export function resolveNumericListFormatDisplay({
  currency,
  amountFormat,
  globalFormat,
  labels,
}: {
  currency: CurrencyId | null;
  amountFormat: AmountFormat | null;
  globalFormat: AmountFormatSelection;
  labels: Translations;
}): NumericListFormatDisplay {
  const effectiveCurrency = currency ?? globalFormat.currency;
  const effectiveFormat = amountFormat ?? globalFormat.amountFormat;
  return {
    currencyText: currency === null
      ? labels.list_use_global(currencyLabelFor(labels, effectiveCurrency))
      : currencyLabelFor(labels, currency),
    formatText: amountFormat === null
      ? labels.list_use_global(formatNameFor(labels, effectiveFormat))
      : formatLabelFor(labels, amountFormat),
    globalCurrencyText: labels.list_use_global(currencyLabelFor(labels, globalFormat.currency)),
    globalFormatText: labels.list_use_global(formatNameFor(labels, globalFormat.amountFormat)),
  };
}
