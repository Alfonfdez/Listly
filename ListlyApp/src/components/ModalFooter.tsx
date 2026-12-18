import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useStackedLayout } from '../hooks/useStackedLayout';
import {
  BUTTON_BORDER_RADIUS,
  BUTTON_PADDING_VERTICAL,
  DANGER_BUTTON_SIZE,
  DISABLED_STYLE,
  MIN_TAP_TARGET,
  MODAL_FOOTER_GAP,
  MODAL_FOOTER_TOP_MARGIN,
  STACKED_COLUMN,
} from './componentStyles';
import { TRANSPARENT } from '../constants/themes';
import { resolveModalFooterState } from '../utils/modalFooter';
import ModalFooterButton from './ModalFooterButton';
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
  const stacked = useStackedLayout();

  const footer = resolveModalFooterState({
    closeLabel,
    cancelLabel,
    hasOnCancel: Boolean(onCancel),
    confirmLabel,
    confirmDisabled,
    confirmLoading,
    destructive,
  });
  const confirmBg = footer.confirmBg === 'surface'
    ? c.surface
    : footer.confirmBg === 'danger' ? c.red : c.primary;
  const confirmFg = footer.confirmFg === 'textSecondary' ? c.textSecondary : c.background;

  const secondary = footer.secondary === 'close' && closeLabel ? (
    <ModalFooterButton
      label={closeLabel}
      onPress={onClose}
      stacked={stacked}
      variant="neutral"
    />
  ) : footer.secondary === 'cancel' && cancelLabel ? (
    <ModalFooterButton
      label={cancelLabel}
      onPress={onCancel}
      stacked={stacked}
      variant="neutral"
      disabled={cancelDisabled}
      dimWhenDisabled
      accessibilityState={{ disabled: cancelDisabled }}
    />
  ) : null;

  const confirm = footer.showConfirm && confirmLabel !== undefined ? (
    <ModalFooterButton
      label={confirmLabel}
      onPress={onConfirm}
      stacked={stacked}
      variant="confirm"
      disabled={footer.confirmInactive}
      loading={confirmLoading}
      backgroundColor={confirmBg}
      textColor={confirmFg}
      accessibilityState={{ disabled: footer.confirmInactive, busy: confirmLoading }}
    />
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
            dangerAction.disabled && DISABLED_STYLE,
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
    ...STACKED_COLUMN,
  },
  actionsGroup: {
    flex: 1,
    flexDirection: 'row',
    gap: MODAL_FOOTER_GAP,
  },
  actionsGroupStacked: {
    ...STACKED_COLUMN,
    flex: 0,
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
});
