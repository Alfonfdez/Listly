import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { useAmountFormat } from '../hooks/useAmountFormat';
import type { CurrencyId } from '../constants/currencies';
import type { AmountFormat } from '../constants/types';
import { resolveNumericListFormatDisplay } from '../utils/numericListFormat';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { FIELD_BOX, PRESSED_STYLE } from './componentStyles';
import FormField from './FormField';
import OptionPickerModal from './settings/OptionPickerModal';
import { buildCurrencyOptions, buildFormatOptions } from './settings/regionalOptions';
import type { Option } from './settings/SelectorInline';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';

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
        <Trigger
          label={currencyText}
          accessibilityLabel={`${labels.settings_currency}: ${currencyText}`}
          onPress={() => setPicker('currency')}
        />
      </FormField>
      <FormField label={labels.settings_decimal_sep}>
        <Trigger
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

function Trigger({
  label,
  accessibilityLabel,
  onPress,
}: {
  label: string;
  accessibilityLabel: string;
  onPress: () => void;
}) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.trigger,
        { backgroundColor: c.surface, borderColor: c.border },
        pressed && PRESSED_STYLE,
      ]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Text
        numberOfLines={1}
        style={[styles.triggerText, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}
      >
        {label}
      </Text>
      <Ionicons name={ICONS.chevronForward} size={ICON_SIZES.sm} color={c.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fields: {
    gap: 16,
    marginTop: 16,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    ...FIELD_BOX,
  },
  triggerText: {
    flex: 1,
    fontWeight: FONT_WEIGHT.medium,
  },
});
