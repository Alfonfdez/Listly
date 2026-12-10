import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { CALC_KEYS } from '../constants/types';
import { ICONS } from '../constants/icons';
import { MODAL_MAX_HEIGHT, MODAL_SIZES, BUTTON_BORDER_RADIUS, MIN_TAP_TARGET, PRESSED_OPACITY, DISABLED_OPACITY, fieldSurface } from './componentStyles';
import { WHITE } from '../constants/themes';
import { TYPE_SCALE } from '../constants/typography';
import ModalShell from './ModalShell';
import ModalHeader from './ModalHeader';
import ModalFooter from './ModalFooter';
import { amountToExpression, evaluate, resultToMinor, toDisplayExpression } from '../utils/calculator';

interface Props {
  visible: boolean;
  /** Seeds the expression from the field: non-zero only (zero opens empty). */
  initialMinor: number | null;
  /** The list's decimal separator (`,` for comma formats, `.` otherwise). */
  decimalSeparator: string;
  onAccept: (minor: number) => void;
  onCancel: () => void;
}

const BUTTONS: string[][] = [
  ['7', '8', '9', CALC_KEYS.divide],
  ['4', '5', '6', CALC_KEYS.multiply],
  ['1', '2', '3', CALC_KEYS.subtract],
  [CALC_KEYS.clear, '0', CALC_KEYS.decimal, CALC_KEYS.add],
  [CALC_KEYS.backspace, '', '', CALC_KEYS.equals],
];

const OPERATORS = new Set<string>([
  CALC_KEYS.add,
  CALC_KEYS.subtract,
  CALC_KEYS.multiply,
  CALC_KEYS.divide,
]);

/** Safe keypad calculator; the accepted value replaces the amount field. */
export default function CalculatorModal({
  visible,
  initialMinor,
  decimalSeparator,
  onAccept,
  onCancel,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  const [expression, setExpression] = useState('');
  const [hasError, setHasError] = useState(false);
  const justEvaluated = useRef(false);
  const expressionRef = useRef('');
  expressionRef.current = expression;

  useEffect(() => {
    if (!visible) return;
    setExpression(amountToExpression(initialMinor));
    setHasError(false);
    justEvaluated.current = false;
  }, [visible, initialMinor]);

  const evaluated = useMemo(() => evaluate(expression), [expression]);
  const liveResult = evaluated.error ? null : evaluated.result;

  const handleButton = useCallback((key: string) => {
    if (key === CALC_KEYS.clear) {
      setExpression('');
      setHasError(false);
      justEvaluated.current = false;
      return;
    }
    if (key === CALC_KEYS.backspace) {
      setExpression(previous => previous.slice(0, -1));
      setHasError(false);
      justEvaluated.current = false;
      return;
    }
    if (key === CALC_KEYS.equals) {
      const { result, error } = evaluate(expressionRef.current);
      setHasError(error);
      if (!error && result !== null) {
        setExpression(String(result));
        justEvaluated.current = true;
      } else {
        justEvaluated.current = false;
      }
      return;
    }

    const startsNew = justEvaluated.current && !OPERATORS.has(key);
    setHasError(false);
    justEvaluated.current = false;
    setExpression(previous => {
      if (startsNew) return key === CALC_KEYS.decimal ? `0${key}` : key;
      const last = previous.slice(-1);
      if (OPERATORS.has(key)) {
        if (!previous) return key === CALC_KEYS.subtract ? previous + key : previous;
        if (OPERATORS.has(last)) return previous.slice(0, -1) + key;
      }
      if (key === CALC_KEYS.decimal) {
        const currentNumber = previous.split(/[+\-*/]/).pop() ?? '';
        if (currentNumber.includes(CALC_KEYS.decimal)) return previous;
      }
      return previous + key;
    });
  }, []);

  const accept = () => {
    if (liveResult === null || hasError) return;
    onAccept(resultToMinor(liveResult));
  };

  const displayExpression = toDisplayExpression(expression, decimalSeparator);
  const displayResult = liveResult === null
    ? ''
    : `= ${toDisplayExpression(String(liveResult), decimalSeparator)}`;

  const keyLabel = (key: string) => {
    if (key === CALC_KEYS.multiply) return '×';
    if (key === CALC_KEYS.divide) return '÷';
    if (key === CALC_KEYS.decimal) return decimalSeparator;
    return key;
  };

  const buttonBackground = (key: string) => {
    if (OPERATORS.has(key)) return c.primary;
    if (key === CALC_KEYS.equals) return c.green;
    if (key === CALC_KEYS.clear) return c.red;
    if (key === CALC_KEYS.backspace) return c.surface;
    return c.surface;
  };

  const buttonColor = (key: string) => (
    OPERATORS.has(key) || key === CALC_KEYS.equals || key === CALC_KEYS.clear
      ? WHITE
      : c.text
  );

  const renderButton = (key: string, row: number, column: number) => {
    if (!key) return <View key={`${row}-${column}`} style={styles.cell} />;
    const disabled = key === CALC_KEYS.equals && (!expression || hasError);
    const isBackspace = key === CALC_KEYS.backspace;
    const label = keyLabel(key);
    return (
      <TouchableOpacity
        key={`${row}-${column}`}
        style={[
          styles.cell,
          styles.button,
          fieldSurface(c),
          { backgroundColor: buttonBackground(key) },
          disabled && styles.disabled,
        ]}
        onPress={() => handleButton(key)}
        disabled={disabled}
        activeOpacity={PRESSED_OPACITY}
        accessibilityRole="button"
        accessibilityLabel={isBackspace ? labels.calc_backspace : label}
      >
        {isBackspace ? (
          <Ionicons name={ICONS.backspace} size={22} color={c.text} accessible={false} />
        ) : (
          <Text style={[styles.buttonText, { color: buttonColor(key), fontSize: fs(TYPE_SCALE.heading) }]}>
            {label}
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <ModalShell
      visible={visible}
      onClose={onCancel}
      maxWidth={MODAL_SIZES.wide}
      maxHeight={MODAL_MAX_HEIGHT.tall}
    >
      <ModalHeader icon={ICONS.calculator} title={labels.calc_title} style={styles.header} />

      <View style={styles.display}>
        <Text
          testID="calc-expression"
          numberOfLines={2}
          style={[styles.expression, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.subtitle) }]}
        >
          {displayExpression || ' '}
        </Text>
        <Text
          testID="calc-result"
          numberOfLines={1}
          style={[styles.result, { color: hasError ? c.red : c.text, fontSize: fs(TYPE_SCALE.heading) }]}
        >
          {hasError ? labels.calc_error : displayResult || ' '}
        </Text>
      </View>

      <View style={styles.keypad}>
        {BUTTONS.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {row.map((key, columnIndex) => renderButton(key, rowIndex, columnIndex))}
          </View>
        ))}
      </View>

      <ModalFooter
        cancelLabel={labels.calc_cancel}
        confirmLabel={labels.calc_accept}
        onCancel={onCancel}
        onConfirm={accept}
        confirmDisabled={liveResult === null || hasError}
        borderTop
      />
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 4,
  },
  display: {
    alignItems: 'flex-end',
    gap: 2,
    paddingVertical: 8,
  },
  expression: {
    textAlign: 'right',
  },
  result: {
    fontWeight: '700',
    textAlign: 'right',
  },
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
  buttonText: {
    fontWeight: '600',
  },
  disabled: {
    opacity: DISABLED_OPACITY,
  },
});
