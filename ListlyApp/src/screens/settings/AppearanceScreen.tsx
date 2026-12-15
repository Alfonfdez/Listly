import { ScrollView, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useLabels } from '../../hooks/useLabels';
import { TEXT_SIZES, THEMES, type IconName, type TextSize, type Theme } from '../../constants/types';
import ScreenShell from '../../components/ScreenShell';
import SettingsSection from '../../components/settings/SettingsSection';
import SelectorInline, { type Option } from '../../components/settings/SelectorInline';
import { settingsStyles } from '../../components/settings/settingsStyles';
import { FONT_WEIGHT, TYPE_SCALE } from '../../constants/typography';
import { ICONS, ICON_SIZES } from '../../constants/icons';

const SIZE_PREVIEW_LARGE_FONT_SIZE = 19;
const SIZE_PREVIEW_LINE_HEIGHT = 20;

export default function AppearanceScreen() {
  const { config, activeColors: c, updateConfig } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  const icon = (name: IconName) => (
    <Ionicons name={name} size={ICON_SIZES.xs} color={c.text} />
  );

  const sizeIcon = (size: number) => (
    <Text style={[styles.sizeIcon, { color: c.text, fontSize: size }]} allowFontScaling={false}>
      A
    </Text>
  );

  const themeOptions: Option<Theme>[] = [
    { label: labels.theme_dark, value: THEMES.dark, icon: icon(ICONS.themeDark) },
    { label: labels.theme_light, value: THEMES.light, icon: icon(ICONS.themeLight) },
    { label: labels.theme_system, value: THEMES.system, icon: icon(ICONS.themeSystem) },
  ];
  const sizeOptions: Option<TextSize>[] = [
    { label: labels.size_small, value: TEXT_SIZES.small, icon: sizeIcon(fs(TYPE_SCALE.micro)) },
    { label: labels.size_medium, value: TEXT_SIZES.medium, icon: sizeIcon(fs(TYPE_SCALE.control)) },
    { label: labels.size_large, value: TEXT_SIZES.large, icon: sizeIcon(fs(SIZE_PREVIEW_LARGE_FONT_SIZE)) },
  ];

  return (
    <ScreenShell>
      <ScrollView style={settingsStyles.container} contentContainerStyle={settingsStyles.content}>
        <SettingsSection title={labels.settings_theme}>
          <SelectorInline
            options={themeOptions}
            selected={config.theme}
            onSelect={theme => void updateConfig({ theme })}
          />
        </SettingsSection>

        <SettingsSection title={labels.settings_text_size}>
          <SelectorInline
            options={sizeOptions}
            selected={config.textSize}
            onSelect={textSize => void updateConfig({ textSize })}
          />
        </SettingsSection>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  sizeIcon: {
    fontWeight: FONT_WEIGHT.bold,
    lineHeight: SIZE_PREVIEW_LINE_HEIGHT,
  },
});
