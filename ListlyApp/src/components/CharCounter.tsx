import { StyleSheet, Text } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { SPACING } from '../constants/layout';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';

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
export default function CharCounter({ current, max, fontSize = TYPE_SCALE.micro }: Props) {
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
    marginTop: SPACING.xxs,
  },
});
