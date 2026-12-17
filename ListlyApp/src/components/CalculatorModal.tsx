import { StyleSheet, Text, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { useCalculatorInput } from '../hooks/useCalculatorInput';
import { ICONS } from '../constants/icons';
import { MODAL_MAX_HEIGHT, MODAL_SIZES } from './componentStyles';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import ModalShell from './ModalShell';
import ModalHeader from './ModalHeader';
import ModalFooter from './ModalFooter';
import CalculatorKeypad from './CalculatorKeypad';
import { resultToMinor, toDisplayExpression } from '../utils/calculator';

interface Props {
  visible: boolean;
  /** Seeds the expression from the field: non-zero only (zero opens empty). */
  initialMinor: number | null;
  /** The list's decimal separator (`,` for comma formats, `.` otherwise). */
  decimalSeparator: string;
  onAccept: (minor: number) => void;
  onCancel: () => void;
}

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
  const { expression, hasError, liveResult, pressKey } = useCalculatorInput({ visible, initialMinor });

  const accept = () => {
    if (liveResult === null || hasError) return;
    onAccept(resultToMinor(liveResult));
  };

  const displayExpression = toDisplayExpression(expression, decimalSeparator);
  const displayResult = liveResult === null
    ? ''
    : `= ${toDisplayExpression(String(liveResult), decimalSeparator)}`;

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

      <CalculatorKeypad
        decimalSeparator={decimalSeparator}
        expression={expression}
        hasError={hasError}
        onPressKey={pressKey}
      />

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
    fontWeight: FONT_WEIGHT.bold,
    textAlign: 'right',
  },
});
