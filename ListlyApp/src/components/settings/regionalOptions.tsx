import { StyleSheet, Text } from 'react-native';
import { CURRENCY_OPTIONS, type CurrencyId } from '../../constants/currencies';
import { AMOUNT_FORMATS, type AmountFormat } from '../../constants/types';
import type { Translations } from '../../i18n/en';
import type { Option } from './SelectorInline';

/**
 * Currency options with the symbol (or ISO code for CHF/AED/SAR) as the leading
 * icon. Shared by Settings and the per-list numeric fields so both read alike.
 */
export function buildCurrencyOptions(
  labels: Translations,
  color: string,
  iconFontSize: number,
): Option<CurrencyId>[] {
  return CURRENCY_OPTIONS.map(option => ({
    label: labels[option.labelKey],
    value: option.id,
    icon: (
      <Text style={[styles.symbol, { color, fontSize: iconFontSize }]}>
        {option.symbol || '—'}
      </Text>
    ),
  }));
}

/** Separator options with a worked example, e.g. `Comma (1.234,56)`. */
export function buildFormatOptions(labels: Translations): Option<AmountFormat>[] {
  return [
    { label: labels.sep_plain, value: AMOUNT_FORMATS.plain },
    { label: labels.sep_comma, value: AMOUNT_FORMATS.comma },
    { label: labels.sep_dot, value: AMOUNT_FORMATS.dot },
  ];
}

const styles = StyleSheet.create({
  symbol: {
    fontWeight: '600',
    lineHeight: 20,
  },
});
