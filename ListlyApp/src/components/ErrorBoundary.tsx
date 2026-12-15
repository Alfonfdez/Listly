import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import ScreenShell from './ScreenShell';
import { BUTTON_BORDER_RADIUS, BUTTON_PADDING_VERTICAL, EMPTY_ICON_SIZE, PRESSED_OPACITY } from './componentStyles';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import { ICONS } from '../constants/icons';

function ErrorFallback({ onRetry }: { onRetry: () => void }) {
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
        style={({ pressed }) => [styles.button, { backgroundColor: c.primary }, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={labels.error_boundary_retry}
      >
        <Text style={[styles.buttonText, { color: c.background, fontSize: fs(TYPE_SCALE.control) }]}>
          {labels.error_boundary_retry}
        </Text>
      </Pressable>
    </ScreenShell>
  );
}

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Uncaught render error:', error, info.componentStack);
  }

  private handleRetry = () => {
    this.setState({ hasError: false });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return <ErrorFallback onRetry={this.handleRetry} />;
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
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
    marginTop: 8,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingVertical: BUTTON_PADDING_VERTICAL,
    paddingHorizontal: 24,
  },
  buttonText: {
    fontWeight: FONT_WEIGHT.semibold,
  },
  pressed: {
    opacity: PRESSED_OPACITY,
  },
});
