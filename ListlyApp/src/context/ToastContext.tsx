import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLabels } from '../hooks/useLabels';
import { subscribeToErrors } from '../utils/errors';
import { TOAST_DURATION_MS } from '../constants/types';
import Toast from '../components/Toast';

/**
 * Renders the app and the single toast. Toasts are driven by logged errors
 * (`logError`), so screens report failures once and never import Toast.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const labels = useLabels();
  const [message, setMessage] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((text: string) => {
    setMessage(text);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setMessage(null), TOAST_DURATION_MS);
  }, []);

  useEffect(
    () => subscribeToErrors(() => showToast(labels.error_generic)),
    [showToast, labels.error_generic],
  );

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    },
    [],
  );

  return (
    <View style={styles.root}>
      {children}
      <Toast message={message} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
