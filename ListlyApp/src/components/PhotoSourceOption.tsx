import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { ICON_SIZES } from '../constants/icons';
import { BUTTON_BORDER_RADIUS, MODAL_OPTION_ROW, PRESSED_STYLE } from './componentStyles';
import { TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from './textStyles';
import type { IconName } from '../constants/types';
import { SPACING } from '../constants/layout';

interface Props {
  icon: IconName;
  label: string;
  onPress: () => void;
}

/** One photo-source option row (camera or gallery). */
export default function PhotoSourceOption({ icon, label, onPress }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <Pressable
      style={({ pressed }) => [
        styles.modalOption,
        { backgroundColor: c.surface },
        pressed && PRESSED_STYLE,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Ionicons name={icon} size={ICON_SIZES.xl} color={c.primary} />
      <Text style={[textWeightStyles.medium, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  modalOption: {
    ...MODAL_OPTION_ROW,
    borderRadius: BUTTON_BORDER_RADIUS,
    marginBottom: SPACING.sm,
  },
});
