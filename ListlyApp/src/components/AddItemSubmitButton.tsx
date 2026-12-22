import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { BUTTON_BORDER_RADIUS, DISABLED_STYLE, PRESSED_STYLE } from './componentStyles';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from './textStyles';
import { SPACING } from '../constants/layout';

interface Props {
  label: string;
  accessibilityLabel: string;
  disabled: boolean;
  height: number;
  onPress: () => void;
}

/** Filled Add button of the inline add-item composer. */
export default function AddItemSubmitButton({
  label,
  accessibilityLabel,
  disabled,
  height,
  onPress,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <Pressable
      style={({ pressed }) => [
        styles.addButton,
        { backgroundColor: c.primary, height },
        pressed && PRESSED_STYLE,
        disabled && DISABLED_STYLE,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
    >
      <Ionicons name={ICONS.plus} size={ICON_SIZES.md} color={c.background} />
      <Text style={[textWeightStyles.semibold, { color: c.background, fontSize: fs(TYPE_SCALE.control) }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  addButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.xs,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: SPACING.mdMid,
  },
});
