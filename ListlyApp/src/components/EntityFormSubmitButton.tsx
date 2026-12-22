import { Pressable, StyleSheet, Text } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { BUTTON_BORDER_RADIUS, BUTTON_PADDING_VERTICAL, DISABLED_STYLE, PRESSED_STYLE } from './componentStyles';
import { SPACING } from '../constants/layout';
import { TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from './textStyles';

interface Props {
  label: string;
  canSubmit: boolean;
  onSubmit: () => void | Promise<void>;
}

/** Filled Submit button at the bottom of an entity form. */
export default function EntityFormSubmitButton({ label, canSubmit, onSubmit }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <Pressable
      style={({ pressed }) => [
        styles.createButton,
        { backgroundColor: c.primary },
        (!canSubmit || pressed) && PRESSED_STYLE,
        !canSubmit && DISABLED_STYLE,
      ]}
      disabled={!canSubmit}
      onPress={() => void onSubmit()}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !canSubmit }}
    >
      <Text style={[textWeightStyles.semibold, { color: c.background, fontSize: fs(TYPE_SCALE.control) }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  createButton: {
    marginTop: SPACING.lg,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingVertical: BUTTON_PADDING_VERTICAL,
    alignItems: 'center',
  },
});
