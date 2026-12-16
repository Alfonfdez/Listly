export type ModalFooterSecondary = 'close' | 'cancel' | null;
export type ModalFooterConfirmBg = 'surface' | 'danger' | 'primary';
export type ModalFooterConfirmFg = 'textSecondary' | 'background';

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
    secondary: closeLabel ? 'close' : cancelLabel && hasOnCancel ? 'cancel' : null,
    showConfirm: !closeLabel && confirmLabel !== undefined,
    confirmInactive: confirmDisabled || confirmLoading,
    confirmBg: confirmDisabled ? 'surface' : destructive ? 'danger' : 'primary',
    confirmFg: confirmDisabled ? 'textSecondary' : 'background',
  };
}
