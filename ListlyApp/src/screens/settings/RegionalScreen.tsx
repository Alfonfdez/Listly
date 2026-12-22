import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useLabels } from '../../hooks/useLabels';
import { type CurrencyId } from '../../constants/currencies';
import { SETTINGS_PICKERS, type AmountFormat, type SettingsPicker } from '../../constants/types';
import ScreenShell from '../../components/ScreenShell';
import SettingsSection from '../../components/settings/SettingsSection';
import SettingsScrollView from '../../components/settings/SettingsScrollView';
import SettingsPickerRow from '../../components/settings/SettingsPickerRow';
import OptionPickerModal from '../../components/settings/OptionPickerModal';
import { ICONS } from '../../constants/icons';
import {
  buildCurrencyOptions,
  buildFormatOptions,
  buildLanguageOptions,
  selectedOptionLabel,
} from '../../components/settings/regionalOptions';
import type { Option } from '../../components/settings/SelectorInline';
import { TYPE_SCALE } from '../../constants/typography';
import { SPACING } from '../../constants/layout';

export default function RegionalScreen() {
  const { config, activeColors: c, updateConfig } = useConfig();
  const labels = useLabels();
  const fs = useFontSize();
  const [picker, setPicker] = useState<SettingsPicker | null>(null);

  const languageOptions = buildLanguageOptions(labels);
  const currencyOptions: Option<CurrencyId>[] = buildCurrencyOptions(labels, c.text, fs(TYPE_SCALE.subtitle));
  const formatOptions: Option<AmountFormat>[] = buildFormatOptions(labels);

  const languageLabel = selectedOptionLabel(languageOptions, config.language, config.language);
  const currencyLabel = selectedOptionLabel(currencyOptions, config.currency, labels.currency_none);
  const formatLabel = selectedOptionLabel(formatOptions, config.amountFormat, labels.sep_plain);

  return (
    <ScreenShell>
      <SettingsScrollView>
        <SettingsSection title={labels.settings_language}>
          <SettingsPickerRow
            label={labels.settings_language}
            value={languageLabel}
            onPress={() => setPicker(SETTINGS_PICKERS.language)}
          />
        </SettingsSection>

        <SettingsSection title={labels.settings_money}>
          <View style={styles.rows}>
            <SettingsPickerRow
              label={labels.settings_currency}
              value={currencyLabel}
              onPress={() => setPicker(SETTINGS_PICKERS.currency)}
            />
            <SettingsPickerRow
              label={labels.settings_decimal_sep}
              value={formatLabel}
              onPress={() => setPicker(SETTINGS_PICKERS.format)}
            />
          </View>
        </SettingsSection>
      </SettingsScrollView>

      <OptionPickerModal
        visible={picker === SETTINGS_PICKERS.language}
        title={labels.settings_language_picker_title}
        icon={ICONS.language}
        options={languageOptions}
        selected={config.language}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.common_select}
        onSelect={language => void updateConfig({ language })}
        onClose={() => setPicker(null)}
      />
      <OptionPickerModal
        visible={picker === SETTINGS_PICKERS.currency}
        title={labels.settings_currency}
        icon={ICONS.cash}
        options={currencyOptions}
        selected={config.currency}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.common_select}
        onSelect={currency => void updateConfig({ currency })}
        onClose={() => setPicker(null)}
        searchable
      />
      <OptionPickerModal
        visible={picker === SETTINGS_PICKERS.format}
        title={labels.settings_decimal_sep}
        icon={ICONS.numeric}
        options={formatOptions}
        selected={config.amountFormat}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.common_select}
        onSelect={amountFormat => void updateConfig({ amountFormat })}
        onClose={() => setPicker(null)}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  rows: {
    gap: SPACING.lg,
  },
});
