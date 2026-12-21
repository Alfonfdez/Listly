export const MODAL_FOOTER_SECONDARY = {
  close: 'close',
  cancel: 'cancel',
} as const;
export type ModalFooterSecondary = (typeof MODAL_FOOTER_SECONDARY)[keyof typeof MODAL_FOOTER_SECONDARY] | null;

export const MODAL_FOOTER_CONFIRM_BG = {
  surface: 'surface',
  danger: 'danger',
  primary: 'primary',
} as const;
export type ModalFooterConfirmBg = (typeof MODAL_FOOTER_CONFIRM_BG)[keyof typeof MODAL_FOOTER_CONFIRM_BG];

export const MODAL_FOOTER_CONFIRM_FG = {
  textSecondary: 'textSecondary',
  background: 'background',
} as const;
export type ModalFooterConfirmFg = (typeof MODAL_FOOTER_CONFIRM_FG)[keyof typeof MODAL_FOOTER_CONFIRM_FG];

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
