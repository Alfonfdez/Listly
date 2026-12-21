import { useConfig } from '../context/ConfigContext';
import { MODAL_FOOTER_VARIANTS } from '../constants/types';
import type { ModalFooterState } from '../utils/modalFooter';
import ModalFooterButton from './ModalFooterButton';

interface Props {
  footer: ModalFooterState;
  stacked: boolean;
  closeLabel?: string;
  onClose?: () => void;
  cancelLabel?: string;
  onCancel?: () => void;
  cancelDisabled: boolean;
  confirmLabel?: string;
  onConfirm?: () => void;
  confirmLoading: boolean;
}

/** Secondary and confirm buttons for the shared modal footer. */
export default function ModalFooterActions({
  footer,
  stacked,
  closeLabel,
  onClose,
  cancelLabel,
  onCancel,
  cancelDisabled,
  confirmLabel,
  onConfirm,
  confirmLoading,
}: Props) {
  const { activeColors: c } = useConfig();
  const confirmBg = footer.confirmBg === 'surface'
    ? c.surface
    : footer.confirmBg === 'danger' ? c.red : c.primary;
  const confirmFg = footer.confirmFg === 'textSecondary' ? c.textSecondary : c.background;

  const secondary = footer.secondary === 'close' && closeLabel ? (
    <ModalFooterButton
      label={closeLabel}
      onPress={onClose}
      stacked={stacked}
      variant={MODAL_FOOTER_VARIANTS.neutral}
    />
  ) : footer.secondary === 'cancel' && cancelLabel ? (
    <ModalFooterButton
      label={cancelLabel}
      onPress={onCancel}
      stacked={stacked}
      variant={MODAL_FOOTER_VARIANTS.neutral}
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
      variant={MODAL_FOOTER_VARIANTS.confirm}
      disabled={footer.confirmInactive}
      loading={confirmLoading}
      backgroundColor={confirmBg}
      textColor={confirmFg}
      accessibilityState={{ disabled: footer.confirmInactive, busy: confirmLoading }}
    />
  ) : null;

  return (
    <>
      {secondary}
      {confirm}
    </>
  );
}
