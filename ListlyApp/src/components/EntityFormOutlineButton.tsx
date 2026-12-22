import { Pressable, StyleSheet, Text } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { BUTTON_BORDER_RADIUS, BUTTON_PADDING_VERTICAL, PRESSED_STYLE } from './componentStyles';
import { ACTION_TONES, type ActionTone } from '../constants/types';
import { TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from './textStyles';

interface Props {
  label: string;
  tone: ActionTone;
  marginTop: number;
  onPress: () => void;
}

/** Outlined delete/secondary action button for entity forms. */
export default function EntityFormOutlineButton({
  label,
  tone,
  marginTop,
  onPress,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const toneColor = tone === ACTION_TONES.danger
    ? c.red
    : tone === ACTION_TONES.warning ? c.warning : c.primary;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.outlineButton,
        {
          borderColor: toneColor,
          marginTop,
        },
        pressed && PRESSED_STYLE,
      ]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Text style={[textWeightStyles.semibold, { color: toneColor, fontSize: fs(TYPE_SCALE.control) }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outlineButton: {
    borderRadius: BUTTON_BORDER_RADIUS,
    borderWidth: 1,
    paddingVertical: BUTTON_PADDING_VERTICAL,
    alignItems: 'center',
  },
});
