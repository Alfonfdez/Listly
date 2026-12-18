import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import {
  CARD_BORDER_RADIUS,
  MODAL_OPTION_ROW,
  SUBTLE_PRESSED_STYLE,
  fieldSurface,
} from './componentStyles';
import { ICONS, ICON_SIZES } from '../constants/icons';
import type { IconName } from '../constants/types';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';

const OPTION_ICON_SIZE = 36;

interface Props {
  icon: IconName;
  label: string;
  accessibilityLabel: string;
  onPress: () => void;
}

/** Add-type option row used by the add chooser modal. */
export default function AddChooserOptionRow({
  icon,
  label,
  accessibilityLabel,
  onPress,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.option,
        fieldSurface(c),
        pressed && SUBTLE_PRESSED_STYLE,
      ]}
    >
      <View style={[styles.iconCircle, { backgroundColor: c.primary }]}>
        <Ionicons name={icon} size={ICON_SIZES.md} color={c.background} />
      </View>
      <Text style={[styles.optionText, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}>
        {label}
      </Text>
      <Ionicons name={ICONS.chevronForward} size={ICON_SIZES.sm} color={c.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  option: {
    ...MODAL_OPTION_ROW,
    borderRadius: CARD_BORDER_RADIUS,
    borderWidth: 1,
  },
  iconCircle: {
    width: OPTION_ICON_SIZE,
    height: OPTION_ICON_SIZE,
    borderRadius: OPTION_ICON_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    flex: 1,
    fontWeight: FONT_WEIGHT.medium,
  },
});
