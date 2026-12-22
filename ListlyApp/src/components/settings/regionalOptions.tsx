import { StyleSheet, Text } from 'react-native';
import { CURRENCY_OPTIONS, type CurrencyId } from '../../constants/currencies';
import { LANGUAGES, type LanguageId } from '../../constants/languages';
import { AMOUNT_FORMATS, type AmountFormat } from '../../constants/types';
import type { Translations } from '../../i18n/en';
import FlagIcon from './FlagIcon';
import type { Option } from './SelectorInline';
import { FONT_WEIGHT } from '../../constants/typography';

const CURRENCY_SYMBOL_LINE_HEIGHT = 20;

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

/** Language options in the shared language order, each with its flag icon. */
export function buildLanguageOptions(labels: Translations): Option<LanguageId>[] {
  return Object.values(LANGUAGES).map(language => ({
    label: labels[`lang_${language}`],
    value: language,
    icon: <FlagIcon code={language} />,
  }));
}

/** Label of the selected option, or the fallback when the value is not listed. */
export function selectedOptionLabel<T extends string>(
  options: readonly Option<T>[],
  value: T,
  fallback: string,
): string {
  return options.find(option => option.value === value)?.label ?? fallback;
}

const styles = StyleSheet.create({
  symbol: {
    fontWeight: FONT_WEIGHT.semibold,
    lineHeight: CURRENCY_SYMBOL_LINE_HEIGHT,
  },
});
