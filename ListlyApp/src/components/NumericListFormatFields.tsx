import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { useAmountFormat } from '../hooks/useAmountFormat';
import type { CurrencyId } from '../constants/currencies';
import { SETTINGS_PICKERS, type AmountFormat, type SettingsPicker } from '../constants/types';
import { resolveNumericListFormatDisplay } from '../utils/numericListFormat';
import { ICONS } from '../constants/icons';
import NumericFormatField from './NumericFormatField';
import NumericFormatPicker from './NumericFormatPicker';
import { buildCurrencyOptions, buildFormatOptions } from './settings/regionalOptions';
import type { Option } from './settings/SelectorInline';
import { TYPE_SCALE } from '../constants/typography';
import { SPACING } from '../constants/layout';

const FORMAT_INHERIT = 'inherit' as const;

type CurrencyChoice = typeof FORMAT_INHERIT | CurrencyId;
type FormatChoice = typeof FORMAT_INHERIT | AmountFormat;

interface Props {
  currency: CurrencyId | null;
  amountFormat: AmountFormat | null;
  onChangeCurrency: (value: CurrencyId | null) => void;
  onChangeAmountFormat: (value: AmountFormat | null) => void;
}

export default function NumericListFormatFields({
  currency,
  amountFormat,
  onChangeCurrency,
  onChangeAmountFormat,
}: Props) {
  const labels = useLabels();
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const globalFormat = useAmountFormat();
  const [picker, setPicker] = useState<SettingsPicker | null>(null);

  const { currencyText, formatText, globalCurrencyText, globalFormatText } =
    resolveNumericListFormatDisplay({ currency, amountFormat, globalFormat, labels });

  const separatorOptions: Option<AmountFormat>[] = buildFormatOptions(labels);
  const currencyOptions: Option<CurrencyChoice>[] = [
    { label: globalCurrencyText, value: FORMAT_INHERIT },
    ...buildCurrencyOptions(labels, c.text, fs(TYPE_SCALE.subtitle)),
  ];
  const formatOptions: Option<FormatChoice>[] = [
    { label: globalFormatText, value: FORMAT_INHERIT },
    ...separatorOptions,
  ];

  return (
    <View style={styles.fields}>
      <NumericFormatField
        label={labels.settings_currency}
        valueLabel={currencyText}
        accessibilityLabel={`${labels.settings_currency}: ${currencyText}`}
        onPress={() => setPicker(SETTINGS_PICKERS.currency)}
      />
      <NumericFormatField
        label={labels.settings_decimal_sep}
        valueLabel={formatText}
        accessibilityLabel={`${labels.settings_decimal_sep}: ${formatText}`}
        onPress={() => setPicker(SETTINGS_PICKERS.format)}
      />

      <NumericFormatPicker
        visible={picker === SETTINGS_PICKERS.currency}
        title={labels.settings_currency}
        icon={ICONS.cash}
        options={currencyOptions}
        selected={currency ?? FORMAT_INHERIT}
        onSelect={value => onChangeCurrency(value === FORMAT_INHERIT ? null : value)}
        onClose={() => setPicker(null)}
        searchable
      />
      <NumericFormatPicker
        visible={picker === SETTINGS_PICKERS.format}
        title={labels.settings_decimal_sep}
        icon={ICONS.numeric}
        options={formatOptions}
        selected={amountFormat ?? FORMAT_INHERIT}
        onSelect={value => onChangeAmountFormat(value === FORMAT_INHERIT ? null : value)}
        onClose={() => setPicker(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fields: {
    gap: SPACING.lg,
    marginTop: SPACING.lg,
  },
});
