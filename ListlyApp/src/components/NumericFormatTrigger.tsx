import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { FIELD_BOX, PRESSED_STYLE } from './componentStyles';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import { SPACING } from '../constants/layout';

interface Props {
  label: string;
  accessibilityLabel: string;
  onPress: () => void;
}

/** Pressable trigger used by the numeric list format fields. */
export default function NumericFormatTrigger({
  label,
  accessibilityLabel,
  onPress,
}: Props) {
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
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    ...FIELD_BOX,
  },
  triggerText: {
    flex: 1,
    fontWeight: FONT_WEIGHT.medium,
  },
});
