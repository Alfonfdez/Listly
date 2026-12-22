import { StyleSheet, View } from 'react-native';
import { CALC_KEYS } from '../constants/types';
import { MIN_TAP_TARGET } from './componentStyles';
import CalculatorKeyButton from './CalculatorKeyButton';
import { SPACING } from '../constants/layout';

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
  const renderButton = (key: string, row: number, column: number) => {
    if (!key) return <View key={`${row}-${column}`} style={styles.cell} />;
    return (
      <CalculatorKeyButton
        key={`${row}-${column}`}
        calcKey={key}
        decimalSeparator={decimalSeparator}
        expression={expression}
        hasError={hasError}
        onPressKey={onPressKey}
      />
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
    gap: SPACING.xsMid,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.xsMid,
  },
  cell: {
    flex: 1,
    minHeight: MIN_TAP_TARGET,
  },
});
