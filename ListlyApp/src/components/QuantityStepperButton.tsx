import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { HIT_SLOP } from './componentStyles';
import { ICON_SIZES } from '../constants/icons';
import type { IconName } from '../constants/types';

const BUTTON_SIZE = 32;
const COMPACT_BUTTON_WIDTH = 24;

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
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonCompact: {
    width: COMPACT_BUTTON_WIDTH,
  },
});
