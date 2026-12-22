import { StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import { FIELD_HEIGHT } from '../constants/layout';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { CALCULATOR_TRIGGER_VARIANTS, type CalculatorTriggerVariant } from '../constants/types';
import { BUTTON_BORDER_RADIUS, HIT_SLOP_LARGE, fieldSurface } from './componentStyles';

const INLINE_SIZE = 20;

interface Props {
  onPress: () => void;
  /** 'field': bordered square in the add bar. 'inline': small icon in a form label. */
  variant?: CalculatorTriggerVariant;
}

/** Opens the calculator from a numeric field; the accepted value replaces it. */
export default function CalculatorTrigger({
  onPress,
  variant = CALCULATOR_TRIGGER_VARIANTS.field,
}: Props) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();

  if (variant === CALCULATOR_TRIGGER_VARIANTS.inline) {
    return (
      <TouchableOpacity
        onPress={onPress}
        style={styles.inline}
        accessibilityRole="button"
        accessibilityLabel={labels.a11y_calculator}
        hitSlop={HIT_SLOP_LARGE}
      >
        <Ionicons name={ICONS.calculator} size={ICON_SIZES.xs} color={c.primary} />
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.field, fieldSurface(c)]}
      accessibilityRole="button"
      accessibilityLabel={labels.a11y_calculator}
    >
      <Ionicons name={ICONS.calculator} size={ICON_SIZES.md} color={c.primary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  field: {
    height: FIELD_HEIGHT,
    width: FIELD_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
  },
  inline: {
    width: INLINE_SIZE,
    height: INLINE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
