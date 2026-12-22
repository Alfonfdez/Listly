import {
  MODAL_FOOTER_CONFIRM_BG,
  MODAL_FOOTER_CONFIRM_FG,
  MODAL_FOOTER_SECONDARY,
  type ModalFooterConfirmBg,
  type ModalFooterConfirmFg,
  type ModalFooterSecondary,
} from '../constants/types';

export interface ModalFooterState {
  secondary: ModalFooterSecondary;
  showConfirm: boolean;
  confirmInactive: boolean;
  confirmBg: ModalFooterConfirmBg;
  confirmFg: ModalFooterConfirmFg;
}

/** Visible buttons and color roles for the shared modal footer. */
export function resolveModalFooterState({
  closeLabel,
  cancelLabel,
  hasOnCancel,
  confirmLabel,
  confirmDisabled = false,
  confirmLoading = false,
  destructive = false,
}: {
  closeLabel?: string;
  cancelLabel?: string;
  hasOnCancel: boolean;
  confirmLabel?: string;
  confirmDisabled?: boolean;
  confirmLoading?: boolean;
  destructive?: boolean;
}): ModalFooterState {
  return {
    secondary: closeLabel
      ? MODAL_FOOTER_SECONDARY.close
      : cancelLabel && hasOnCancel ? MODAL_FOOTER_SECONDARY.cancel : null,
    showConfirm: !closeLabel && confirmLabel !== undefined,
    confirmInactive: confirmDisabled || confirmLoading,
    confirmBg: confirmDisabled
      ? MODAL_FOOTER_CONFIRM_BG.surface
      : destructive ? MODAL_FOOTER_CONFIRM_BG.danger : MODAL_FOOTER_CONFIRM_BG.primary,
    confirmFg: confirmDisabled ? MODAL_FOOTER_CONFIRM_FG.textSecondary : MODAL_FOOTER_CONFIRM_FG.background,
  };
}
