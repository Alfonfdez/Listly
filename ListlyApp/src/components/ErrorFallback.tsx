import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import ScreenShell from './ScreenShell';
import { BUTTON_BORDER_RADIUS, BUTTON_PADDING_VERTICAL, EMPTY_ICON_SIZE, PRESSED_STYLE } from './componentStyles';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import { ICONS } from '../constants/icons';
import { textWeightStyles } from './textStyles';
import { SPACING } from '../constants/layout';

interface Props {
  onRetry: () => void;
}

/** Recovery screen shown by ErrorBoundary when a render throws. */
export default function ErrorFallback({ onRetry }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  return (
    <ScreenShell style={styles.container}>
      <Ionicons name={ICONS.alertCircle} size={EMPTY_ICON_SIZE} color={c.textSecondary} />
      <Text style={[styles.title, { color: c.text, fontSize: fs(TYPE_SCALE.heading) }]}>
        {labels.error_boundary_title}
      </Text>
      <Text style={[styles.message, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.body) }]}>
        {labels.error_boundary_message}
      </Text>
      <Pressable
        onPress={onRetry}
        style={({ pressed }) => [styles.button, { backgroundColor: c.primary }, pressed && PRESSED_STYLE]}
        accessibilityRole="button"
        accessibilityLabel={labels.error_boundary_retry}
      >
        <Text style={[textWeightStyles.semibold, { color: c.background, fontSize: fs(TYPE_SCALE.control) }]}>
          {labels.error_boundary_retry}
        </Text>
      </Pressable>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xxl,
    gap: SPACING.md,
  },
  title: {
    fontWeight: FONT_WEIGHT.bold,
    textAlign: 'center',
  },
  message: {
    fontWeight: FONT_WEIGHT.medium,
    textAlign: 'center',
  },
  button: {
    marginTop: SPACING.sm,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingVertical: BUTTON_PADDING_VERTICAL,
    paddingHorizontal: SPACING.xxl,
  },
});
