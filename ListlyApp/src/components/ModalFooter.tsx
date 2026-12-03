import { ActivityIndicator, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { BUTTON_BORDER_RADIUS, DISABLED_OPACITY, fieldSurface } from './componentStyles';
import { TRANSPARENT } from '../constants/themes';
import { TYPE_SCALE } from '../constants/typography';

interface DangerAction {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

interface Props {
  /** Single neutral button (close/cancel) used by action-only dialogs. */
  closeLabel?: string;
  onClose?: () => void;
  /** Outlined red third button for an inline destructive trigger. */
  dangerAction?: DangerAction;
  cancelLabel?: string;
  confirmLabel?: string;
  onCancel?: () => void;
  onConfirm?: () => void;
  confirmDisabled?: boolean;
  /** The action started by the confirm button is running: spinner, no second press. */
  confirmLoading?: boolean;
  /** Block cancelling while the action is in flight. */
  cancelDisabled?: boolean;
  borderTop?: boolean;
  destructive?: boolean;
}

export default function ModalFooter({
  closeLabel,
  onClose,
  dangerAction,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
  confirmDisabled = false,
  confirmLoading = false,
  cancelDisabled = false,
  borderTop = false,
  destructive = false,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  const confirmBg = confirmDisabled ? c.surface : destructive ? c.red : c.primary;
  const confirmFg = confirmDisabled ? c.textSecondary : c.background;
  const confirmInactive = confirmDisabled || confirmLoading;

  return (
    <View
      style={[
        styles.row,
        borderTop && styles.borderTop,
        borderTop && { borderTopColor: c.border },
      ]}
    >
      {dangerAction ? (
        <TouchableOpacity
          style={[styles.button, { borderColor: c.red }, dangerAction.disabled && styles.disabled]}
          onPress={dangerAction.onPress}
          disabled={dangerAction.disabled}
          accessibilityRole="button"
          accessibilityLabel={dangerAction.label}
          accessibilityState={{ disabled: dangerAction.disabled }}
        >
          <Text style={[styles.buttonText, { color: c.red, fontSize: fs(TYPE_SCALE.body) }]}>
            {dangerAction.label}
          </Text>
        </TouchableOpacity>
      ) : null}
      {closeLabel ? (
        <TouchableOpacity
          style={[styles.button, fieldSurface(c)]}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={closeLabel}
        >
          <Text style={[styles.buttonText, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]}>{closeLabel}</Text>
        </TouchableOpacity>
      ) : null}
      {!closeLabel && cancelLabel && onCancel ? (
        <TouchableOpacity
          style={[styles.button, fieldSurface(c), cancelDisabled && styles.disabled]}
          onPress={onCancel}
          disabled={cancelDisabled}
          accessibilityRole="button"
          accessibilityLabel={cancelLabel}
          accessibilityState={{ disabled: cancelDisabled }}
        >
          <Text style={[styles.buttonText, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]}>{cancelLabel}</Text>
        </TouchableOpacity>
      ) : null}
      {!closeLabel && confirmLabel !== undefined ? (
        <TouchableOpacity
          style={[styles.button, { backgroundColor: confirmBg }]}
          onPress={onConfirm}
          disabled={confirmInactive}
          accessibilityRole="button"
          accessibilityLabel={confirmLabel}
          accessibilityState={{ disabled: confirmInactive, busy: confirmLoading }}
        >
          <View style={styles.confirmContent}>
            {confirmLoading ? <ActivityIndicator size="small" color={confirmFg} /> : null}
            <Text style={[styles.buttonText, { color: confirmFg, fontSize: fs(TYPE_SCALE.body) }]}>{confirmLabel}</Text>
          </View>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  borderTop: {
    borderTopWidth: 1,
    paddingTop: 16,
    marginTop: 0,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: BUTTON_BORDER_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: TRANSPARENT,
  },
  buttonText: {
    fontWeight: '600',
    textAlign: 'center',
  },
  confirmContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  disabled: {
    opacity: DISABLED_OPACITY,
  },
});
