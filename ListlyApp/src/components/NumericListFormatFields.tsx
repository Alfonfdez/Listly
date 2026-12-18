import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { useAmountFormat } from '../hooks/useAmountFormat';
import type { CurrencyId } from '../constants/currencies';
import type { AmountFormat } from '../constants/types';
import { resolveNumericListFormatDisplay } from '../utils/numericListFormat';
import { ICONS } from '../constants/icons';
import FormField from './FormField';
import NumericFormatTrigger from './NumericFormatTrigger';
import OptionPickerModal from './settings/OptionPickerModal';
import { buildCurrencyOptions, buildFormatOptions } from './settings/regionalOptions';
import type { Option } from './settings/SelectorInline';
import { TYPE_SCALE } from '../constants/typography';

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
  const [picker, setPicker] = useState<'currency' | 'format' | null>(null);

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
      <FormField label={labels.settings_currency}>
        <NumericFormatTrigger
          label={currencyText}
          accessibilityLabel={`${labels.settings_currency}: ${currencyText}`}
          onPress={() => setPicker('currency')}
        />
      </FormField>
      <FormField label={labels.settings_decimal_sep}>
        <NumericFormatTrigger
          label={formatText}
          accessibilityLabel={`${labels.settings_decimal_sep}: ${formatText}`}
          onPress={() => setPicker('format')}
        />
      </FormField>

      <OptionPickerModal
        visible={picker === 'currency'}
        title={labels.settings_currency}
        icon={ICONS.cash}
        options={currencyOptions}
        selected={currency ?? FORMAT_INHERIT}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.common_select}
        onSelect={value => onChangeCurrency(value === FORMAT_INHERIT ? null : value)}
        onClose={() => setPicker(null)}
        searchable
      />
      <OptionPickerModal
        visible={picker === 'format'}
        title={labels.settings_decimal_sep}
        icon={ICONS.numeric}
        options={formatOptions}
        selected={amountFormat ?? FORMAT_INHERIT}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.common_select}
        onSelect={value => onChangeAmountFormat(value === FORMAT_INHERIT ? null : value)}
        onClose={() => setPicker(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fields: {
    gap: 16,
    marginTop: 16,
  },
});
