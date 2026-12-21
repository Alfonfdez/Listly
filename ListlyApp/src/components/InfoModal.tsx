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
  message: string;
  closeLabel: string;
  onClose: () => void;
  icon?: IconName;
  iconTone?: ModalTone;
}

export default function InfoModal({
  visible,
  title,
  message,
  closeLabel,
  onClose,
  icon = ICONS.info,
  iconTone = MODAL_TONES.primary,
}: Props) {
  return (
    <ModalShell
      visible={visible}
      onClose={onClose}
      maxWidth={MODAL_SIZES.default}
      padding={MODAL_PADDING.default}
    >
      <ModalHeader icon={icon} tone={iconTone} title={title} />
      <ModalMessage message={message} />
      <ModalFooter closeLabel={closeLabel} onClose={onClose} />
    </ModalShell>
  );
}
