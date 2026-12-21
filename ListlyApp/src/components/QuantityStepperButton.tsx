import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { HIT_SLOP } from './componentStyles';
import { ICON_SIZES } from '../constants/icons';
import { QUANTITY_STEPPER_METRICS } from '../constants/layout';
import type { IconName } from '../constants/types';

interface Props {
  icon: IconName;
  accessibilityLabel: string;
  disabled: boolean;
  compact?: boolean;
  onPress: () => void;
}

/** Step button used by the quantity stepper (decrement/increment). */
export default function QuantityStepperButton({
  icon,
  accessibilityLabel,
  disabled,
  compact = false,
  onPress,
}: Props) {
  const { activeColors: c } = useConfig();

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[styles.button, compact && styles.buttonCompact]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={HIT_SLOP}
    >
      <Ionicons name={icon} size={ICON_SIZES.sm} color={disabled ? c.textSecondary : c.text} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: QUANTITY_STEPPER_METRICS.buttonSize,
    height: QUANTITY_STEPPER_METRICS.buttonSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonCompact: {
    width: QUANTITY_STEPPER_METRICS.compactButtonWidth,
  },
});
