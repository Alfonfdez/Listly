import { useEffect, useState } from 'react';
import ConfirmModal from '../ConfirmModal';
import { matchesConfirmationText } from '../../utils/confirmText';
import { ICONS } from '../../constants/icons';
import { MODAL_TONES, type IconName } from '../../constants/types';
import type { ModalTone } from '../ModalHeader';
import ConfirmTextField from './ConfirmTextField';

interface Props {
  visible: boolean;
  title: string;
  message?: string;
  hint: string;
  confirmationText: string;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
  /** The deletion is running: spinner, no cancel, no dismiss. */
  busy?: boolean;
  icon?: IconName;
  iconTone?: ModalTone;
}

export default function ConfirmWithTextModal({
  visible,
  title,
  message,
  hint,
  confirmationText,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
  busy = false,
  icon = ICONS.warning,
  iconTone = MODAL_TONES.warning,
}: Props) {
  const [typed, setTyped] = useState('');

  useEffect(() => {
    if (visible) setTyped('');
  }, [visible]);

  const matches = matchesConfirmationText(typed, confirmationText);

  if (!visible) return null;

  return (
    <ConfirmModal
      visible={visible}
      title={title}
      message={message}
      cancelLabel={cancelLabel}
      confirmLabel={confirmLabel}
      destructive
      confirmDisabled={!matches}
      busy={busy}
      icon={icon}
      iconTone={iconTone}
      onCancel={onCancel}
      onConfirm={() => {
        if (matches) onConfirm();
      }}
    >
      <ConfirmTextField
        hint={hint}
        value={typed}
        onChangeText={setTyped}
        placeholder={confirmationText}
        editable={!busy}
      />
    </ConfirmModal>
  );
}
