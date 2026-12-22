import { type ReactNode } from 'react';
import ModalShell from './ModalShell';
import ModalFooter from './ModalFooter';
import ModalHeader, { type ModalTone } from './ModalHeader';
import ModalMessage from './ModalMessage';
import { MODAL_PADDING, MODAL_SIZES } from './componentStyles';
import { ICONS } from '../constants/icons';
import { MODAL_TONES, type IconName } from '../constants/types';

interface Props {
  visible: boolean;
  title: string;
  message?: string;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
  destructive?: boolean;
  confirmDisabled?: boolean;
  /** An action started from this modal is running: spinner, no cancel, no dismiss. */
  busy?: boolean;
  icon?: IconName;
  iconTone?: ModalTone;
  children?: ReactNode;
}

export default function ConfirmModal({
  visible,
  title,
  message,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
  destructive = false,
  confirmDisabled = false,
  busy = false,
  icon,
  iconTone,
  children,
}: Props) {
  return (
    <ModalShell
      visible={visible}
      onClose={busy ? () => {} : onCancel}
      maxWidth={MODAL_SIZES.default}
      padding={MODAL_PADDING.default}
    >
      <ModalHeader
        icon={icon ?? (destructive ? ICONS.delete : ICONS.info)}
        tone={iconTone ?? (destructive ? MODAL_TONES.danger : MODAL_TONES.primary)}
        title={title}
      />
      {message ? <ModalMessage message={message} /> : null}
      {children}
      <ModalFooter
        cancelLabel={cancelLabel}
        confirmLabel={confirmLabel}
        onCancel={onCancel}
        onConfirm={onConfirm}
        destructive={destructive}
        confirmDisabled={confirmDisabled || busy}
        confirmLoading={busy}
        cancelDisabled={busy}
      />
    </ModalShell>
  );
}
