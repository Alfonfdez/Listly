import { CALCULATOR_TEST_IDS } from '../constants/testIds';
import { StyleSheet, View } from 'react-native';
import { useLabels } from '../hooks/useLabels';
import { useCalculatorInput } from '../hooks/useCalculatorInput';
import { ICONS } from '../constants/icons';
import { MODAL_FOOTER_TOP_MARGIN, MODAL_MAX_HEIGHT, MODAL_SIZES } from './componentStyles';
import ModalShell from './ModalShell';
import ModalHeader from './ModalHeader';
import ModalFooter from './ModalFooter';
import CalculatorDisplay from './CalculatorDisplay';
import CalculatorKeypad from './CalculatorKeypad';
import { resultToMinor } from '../utils/calculator';
import { SPACING } from '../constants/layout';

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
  const labels = useLabels();
  const { expression, hasError, liveResult, pressKey } = useCalculatorInput({ visible, initialMinor });

  const accept = () => {
    if (liveResult === null || hasError) return;
    onAccept(resultToMinor(liveResult));
  };

  return (
    <ModalShell
      visible={visible}
      onClose={onCancel}
      maxWidth={MODAL_SIZES.wide}
      maxHeight={MODAL_MAX_HEIGHT.tall}
    >
      <ModalHeader icon={ICONS.calculator} title={labels.calc_title} style={styles.header} />

      <CalculatorDisplay
        expression={expression}
        decimalSeparator={decimalSeparator}
        hasError={hasError}
        liveResult={liveResult}
      />

      <View testID={CALCULATOR_TEST_IDS.keypad} style={styles.keypad}>
        <CalculatorKeypad
          decimalSeparator={decimalSeparator}
          expression={expression}
          hasError={hasError}
          onPressKey={pressKey}
        />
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
    marginBottom: SPACING.xs,
  },
  keypad: {
    marginBottom: MODAL_FOOTER_TOP_MARGIN,
  },
});
