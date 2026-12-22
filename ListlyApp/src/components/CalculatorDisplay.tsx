import { CALCULATOR_TEST_IDS } from '../constants/testIds';
import { StyleSheet, Text, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import { toDisplayExpression } from '../utils/calculator';
import { SPACING } from '../constants/layout';

interface Props {
  expression: string;
  decimalSeparator: string;
  hasError: boolean;
  liveResult: number | null;
}

/** Expression and result display for the calculator modal. */
export default function CalculatorDisplay({
  expression,
  decimalSeparator,
  hasError,
  liveResult,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  const displayExpression = toDisplayExpression(expression, decimalSeparator);
  const displayResult = liveResult === null
    ? ''
    : `= ${toDisplayExpression(String(liveResult), decimalSeparator)}`;

  return (
    <View style={styles.display}>
      <Text
        testID={CALCULATOR_TEST_IDS.expression}
        numberOfLines={2}
        style={[styles.expression, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.subtitle) }]}
      >
        {displayExpression || ' '}
      </Text>
      <Text
        testID={CALCULATOR_TEST_IDS.result}
        numberOfLines={1}
        style={[styles.result, { color: hasError ? c.red : c.text, fontSize: fs(TYPE_SCALE.heading) }]}
      >
        {hasError ? labels.calc_error : displayResult || ' '}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  display: {
    alignItems: 'flex-end',
    gap: SPACING.xxs,
    paddingVertical: SPACING.sm,
  },
  expression: {
    textAlign: 'right',
  },
  result: {
    fontWeight: FONT_WEIGHT.bold,
    textAlign: 'right',
  },
});
