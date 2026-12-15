import { ActivityIndicator, View, Text, TouchableOpacity, StyleSheet, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import {
  BUTTON_BORDER_RADIUS,
  BUTTON_PADDING_VERTICAL,
  DANGER_BUTTON_SIZE,
  DISABLED_OPACITY,
  MIN_TAP_TARGET,
  MODAL_FOOTER_GAP,
  MODAL_FOOTER_TOP_MARGIN,
  fieldSurface,
} from './componentStyles';
import { TRANSPARENT } from '../constants/themes';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import { effectiveTextScale } from '../utils/formatters';
import { ICONS, ICON_SIZES } from '../constants/icons';
import type { IconName } from '../constants/types';

interface DangerAction {
  /** Screen-reader label; the trigger itself is icon-only. */
  label: string;
  icon?: IconName;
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

export const STACKED_MODAL_FOOTER_FONT_SCALE = 1.5;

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
  const { config, activeColors: c } = useConfig();
  const fs = useFontSize();
  const { fontScale } = useWindowDimensions();
  const stacked = effectiveTextScale(config.textSize, fontScale) > STACKED_MODAL_FOOTER_FONT_SCALE;

  const confirmBg = confirmDisabled ? c.surface : destructive ? c.red : c.primary;
  const confirmFg = confirmDisabled ? c.textSecondary : c.background;
  const confirmInactive = confirmDisabled || confirmLoading;

  const secondary = closeLabel ? (
    <TouchableOpacity
      style={[styles.buttonBase, styles.button, stacked && styles.buttonStacked, fieldSurface(c)]}
      onPress={onClose}
      accessibilityRole="button"
      accessibilityLabel={closeLabel}
    >
      <Text style={[styles.buttonText, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]}>{closeLabel}</Text>
    </TouchableOpacity>
  ) : cancelLabel && onCancel ? (
    <TouchableOpacity
      style={[styles.buttonBase, styles.button, stacked && styles.buttonStacked, fieldSurface(c), cancelDisabled && styles.disabled]}
      onPress={onCancel}
      disabled={cancelDisabled}
      accessibilityRole="button"
      accessibilityLabel={cancelLabel}
      accessibilityState={{ disabled: cancelDisabled }}
    >
      <Text style={[styles.buttonText, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]}>{cancelLabel}</Text>
    </TouchableOpacity>
  ) : null;

  const confirm = !closeLabel && confirmLabel !== undefined ? (
    <TouchableOpacity
      style={[styles.buttonBase, styles.button, stacked && styles.buttonStacked, { backgroundColor: confirmBg }]}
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
  ) : null;

  return (
    <View
      style={[
        styles.row,
        dangerAction && styles.rowSplit,
        stacked && styles.rowStacked,
        borderTop && styles.borderTop,
        borderTop && { borderTopColor: c.border },
      ]}
    >
      {dangerAction ? (
        <TouchableOpacity
          style={[
            styles.buttonBase,
            styles.dangerButton,
            stacked && styles.dangerButtonStacked,
            { borderColor: c.red },
            dangerAction.disabled && styles.disabled,
          ]}
          onPress={dangerAction.onPress}
          disabled={dangerAction.disabled}
          accessibilityRole="button"
          accessibilityLabel={dangerAction.label}
          accessibilityState={{ disabled: dangerAction.disabled }}
        >
          <Ionicons name={dangerAction.icon ?? ICONS.delete} size={ICON_SIZES.md} color={c.red} />
        </TouchableOpacity>
      ) : null}
      {dangerAction ? (
        <View testID="modal-footer-actions" style={[styles.actionsGroup, stacked && styles.actionsGroupStacked]}>
          {secondary}
          {confirm}
        </View>
      ) : (
        <>
          {secondary}
          {confirm}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: MODAL_FOOTER_GAP,
    marginTop: MODAL_FOOTER_TOP_MARGIN,
  },
  // An inline destructive trigger is pinned to the left edge and sized to its
  // content; Cancel and the primary action stay together on the right.
  rowSplit: {
    justifyContent: 'space-between',
  },
  rowStacked: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  actionsGroup: {
    flex: 1,
    flexDirection: 'row',
    gap: MODAL_FOOTER_GAP,
  },
  actionsGroupStacked: {
    flex: 0,
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  dangerButton: {
    width: DANGER_BUTTON_SIZE,
    minHeight: MIN_TAP_TARGET,
    alignSelf: 'stretch',
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  dangerButtonStacked: {
    width: '100%',
  },
  borderTop: {
    borderTopWidth: 1,
    paddingTop: MODAL_FOOTER_TOP_MARGIN,
    marginTop: 0,
  },
  buttonBase: {
    paddingVertical: BUTTON_PADDING_VERTICAL,
    borderRadius: BUTTON_BORDER_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: TRANSPARENT,
  },
  button: {
    flex: 1,
  },
  buttonStacked: {
    flex: 0,
    alignSelf: 'stretch',
  },
  buttonText: {
    fontWeight: FONT_WEIGHT.semibold,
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
