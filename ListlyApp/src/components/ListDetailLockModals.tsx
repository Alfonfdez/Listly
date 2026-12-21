import { VAULT_MODES } from '../constants/types';
import { useLabels } from '../hooks/useLabels';
import LockListModal from './LockListModal';
import InfoModal from './InfoModal';
import { ICONS } from '../constants/icons';

export interface LockState {
  visible: boolean;
  onClose: () => void;
  onConfirm: (passphrase: string, currentPassphrase: string) => Promise<void>;
}

interface Props {
  locked: boolean;
  hasPhotos: boolean;
  lock: LockState;
  info: { visible: boolean; onClose: () => void };
}

/** Lock/change-passphrase and vault-unsupported info modals for list detail. */
export default function ListDetailLockModals({
  locked,
  hasPhotos,
  lock,
  info,
}: Props) {
  const labels = useLabels();

  return (
    <>
      <LockListModal
        visible={lock.visible}
        hasPhotos={hasPhotos}
        mode={locked ? VAULT_MODES.change : VAULT_MODES.lock}
        onCancel={lock.onClose}
        onConfirm={lock.onConfirm}
      />

      <InfoModal
        visible={info.visible}
        title={labels.vault_unsupported_title}
        message={labels.vault_unsupported_message}
        icon={ICONS.lock}
        closeLabel={labels.common_close}
        onClose={info.onClose}
      />
    </>
  );
}
