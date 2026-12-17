import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { CALC_KEYS } from '../constants/types';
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
import { calcKeyPresentation, isCalcKeyDisabled } from '../utils/calculatorKeys';
import { textWeightStyles } from './textStyles';

interface Props {
  decimalSeparator: string;
  expression: string;
  hasError: boolean;
  onPressKey: (key: string) => void;
}

const BUTTONS: string[][] = [
  ['7', '8', '9', CALC_KEYS.divide],
  ['4', '5', '6', CALC_KEYS.multiply],
  ['1', '2', '3', CALC_KEYS.subtract],
  [CALC_KEYS.clear, '0', CALC_KEYS.decimal, CALC_KEYS.add],
  [CALC_KEYS.backspace, '', '', CALC_KEYS.equals],
];

/** Keypad grid for the safe calculator modal. */
export default function CalculatorKeypad({
  decimalSeparator,
  expression,
  hasError,
  onPressKey,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  const renderButton = (key: string, row: number, column: number) => {
    if (!key) return <View key={`${row}-${column}`} style={styles.cell} />;
    const { label, background, foreground, isBackspace } = calcKeyPresentation(key, decimalSeparator);
    const backgroundValue = background === 'primary'
      ? c.primary
      : background === 'green' ? c.green : background === 'red' ? c.red : c.surface;
    const foregroundValue = foreground === 'white' ? WHITE : c.text;
    const disabled = isCalcKeyDisabled(key, expression, hasError);
    return (
      <TouchableOpacity
        key={`${row}-${column}`}
        style={[
          styles.cell,
          styles.button,
          fieldSurface(c),
          { backgroundColor: backgroundValue },
          disabled && DISABLED_STYLE,
        ]}
        onPress={() => onPressKey(key)}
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
  };

  return (
    <View style={styles.keypad}>
      {BUTTONS.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((key, columnIndex) => renderButton(key, rowIndex, columnIndex))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  keypad: {
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    gap: 6,
  },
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
