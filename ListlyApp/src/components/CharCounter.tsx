import { StyleSheet, Text } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { FONT_WEIGHT } from '../constants/typography';

const COUNTER_FONT_SIZE = 11;
const COUNTER_MARGIN_TOP = 2;

interface Props {
  current: number;
  max: number;
  fontSize?: number;
}

/**
 * The one place a character/limit counter is styled. It is right-aligned and
 * muted by default, and turns red + bold once the value reaches its limit: the
 * only moment the field stops accepting input, so it reads as "you can't type
 * more" rather than "this is invalid".
 */
export default function CharCounter({ current, max, fontSize = COUNTER_FONT_SIZE }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const atMax = current >= max;
  return (
    <Text
      style={[
        styles.counter,
        {
          color: atMax ? c.red : c.textSecondary,
          fontWeight: atMax ? FONT_WEIGHT.bold : FONT_WEIGHT.medium,
          fontSize: fs(fontSize),
        },
      ]}
      accessibilityRole="text"
      accessibilityLabel={`${current}/${max}`}
    >
      {current}/{max}
    </Text>
  );
}

const styles = StyleSheet.create({
  counter: {
    textAlign: 'right',
    marginTop: COUNTER_MARGIN_TOP,
  },
});
