import { StyleSheet, Text, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from './textStyles';
import { SPACING } from '../constants/layout';

interface Props {
  left: string;
  right?: string;
  testID?: string;
  accessibilityLabel?: string;
}

/** Caption row above a progress bar: value/count on the left, percentage on the right. */
export default function DetailProgressCounterRow({
  left,
  right,
  testID,
  accessibilityLabel,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const textStyle = [
    textWeightStyles.medium,
    { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) },
  ];

  return (
    <View testID={testID} accessibilityLabel={accessibilityLabel} style={styles.counterRow}>
      <Text style={textStyle}>{left}</Text>
      {right ? <Text style={textStyle}>{right}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
});
