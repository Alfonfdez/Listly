import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { ICONS, ICON_SIZES } from '../constants/icons';
import {
  BUTTON_BORDER_RADIUS,
  DISABLED_STYLE,
  MIN_TAP_TARGET,
  PRESSED_OPACITY,
  fieldSurface,
} from './componentStyles';
import { WHITE } from '../constants/themes';
import { TYPE_SCALE } from '../constants/typography';
import { CALC_KEY_BG_TONES, CALC_KEY_FG_TONES } from '../constants/types';
import { calcKeyPresentation, isCalcKeyDisabled } from '../utils/calculatorKeys';
import { textWeightStyles } from './textStyles';

interface Props {
  calcKey: string;
  decimalSeparator: string;
  expression: string;
  hasError: boolean;
  onPressKey: (key: string) => void;
}

/** One button of the safe calculator keypad. */
export default function CalculatorKeyButton({
  calcKey,
  decimalSeparator,
  expression,
  hasError,
  onPressKey,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();
  const { label, background, foreground, isBackspace } =
    calcKeyPresentation(calcKey, decimalSeparator);
  const backgroundValue = background === CALC_KEY_BG_TONES.primary
    ? c.primary
    : background === CALC_KEY_BG_TONES.green
      ? c.green
      : background === CALC_KEY_BG_TONES.red ? c.red : c.surface;
  const foregroundValue = foreground === CALC_KEY_FG_TONES.white ? WHITE : c.text;
  const disabled = isCalcKeyDisabled(calcKey, expression, hasError);

  return (
    <TouchableOpacity
      style={[
        styles.cell,
        styles.button,
        fieldSurface(c),
        { backgroundColor: backgroundValue },
        disabled && DISABLED_STYLE,
      ]}
      onPress={() => onPressKey(calcKey)}
      disabled={disabled}
      activeOpacity={PRESSED_OPACITY}
      accessibilityRole="button"
      accessibilityLabel={isBackspace ? labels.calc_backspace : label}
    >
      {isBackspace ? (
        <Ionicons name={ICONS.backspace} size={ICON_SIZES.lg} color={c.text} accessible={false} />
      ) : (
        <Text style={[textWeightStyles.semibold, { color: foregroundValue, fontSize: fs(TYPE_SCALE.heading) }]}>
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  cell: {
    flex: 1,
    minHeight: MIN_TAP_TARGET,
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
  },
});
