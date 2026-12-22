import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { ICON_SIZES } from '../constants/icons';
import { PILL_RADIUS } from './componentStyles';
import { SPACING } from '../constants/layout';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import { ACTION_TONES, type BatchActionTone, type IconName } from '../constants/types';

interface Props {
  icon: IconName;
  label: string;
  accessibilityLabel: string;
  disabled: boolean;
  tone: BatchActionTone;
  stacked: boolean;
  onPress: () => void;
}

/** Bulk-action pill used by the list-detail batch toolbar. */
export default function BatchActionButton({
  icon,
  label,
  accessibilityLabel,
  disabled,
  tone,
  stacked,
  onPress,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const color = disabled
    ? c.textSecondary
    : tone === ACTION_TONES.danger ? c.red : c.primary;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        styles.bulkButton,
        stacked && styles.bulkButtonStacked,
        { borderColor: c.border },
      ]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Ionicons name={icon} size={ICON_SIZES.xs} color={color} />
      <Text
        numberOfLines={1}
        style={[styles.label, { color, fontSize: fs(TYPE_SCALE.label) }]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xsMid,
    borderWidth: 1,
    borderRadius: PILL_RADIUS,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xsMid,
  },
  bulkButton: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING.xsMid,
    minWidth: 0,
  },
  bulkButtonStacked: {
    flexBasis: '42%',
    flexGrow: 1,
  },
  label: {
    fontWeight: FONT_WEIGHT.semibold,
    flexShrink: 1,
  },
});
