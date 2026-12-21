import { useLabels } from '../hooks/useLabels';
import { useLockListForm } from '../hooks/useLockListForm';
import { VAULT_MODES, MODAL_MESSAGE_SIZES, MODAL_MESSAGE_TONES, type VaultMode } from '../constants/types';
import { MODAL_PADDING, MODAL_SIZES } from './componentStyles';
import ModalShell from './ModalShell';
import ModalFooter from './ModalFooter';
import ModalHeader from './ModalHeader';
import ModalMessage from './ModalMessage';
import LockListFields from './LockListFields';
import { ICONS } from '../constants/icons';

interface Props {
  visible: boolean;
  hasPhotos: boolean;
  mode?: VaultMode;
  onCancel: () => void;
  onConfirm: (passphrase: string, currentPassphrase: string) => void | Promise<void>;
}

export default function LockListModal({ visible, hasPhotos, mode = VAULT_MODES.lock, onCancel, onConfirm }: Props) {
  const labels = useLabels();

  const {
    passphrase,
    setPassphrase,
    current,
    setCurrent,
    confirmValue,
    setConfirmValue,
    acknowledged,
    toggleAcknowledged,
    error,
    busy,
    submit,
  } = useLockListForm({ visible, mode, labels, onConfirm });

  // Photos are not encrypted in v1, so a plaintext list that contains photos
  // cannot be locked. Changing the passphrase of an already-locked list is never
  // blocked (a locked list cannot hold photos, and a legacy one should still be
  // able to rotate its passphrase).
  const blockedByPhotos = hasPhotos && mode === VAULT_MODES.lock;

  return (
    <ModalShell
      visible={visible}
      onClose={onCancel}
      maxWidth={MODAL_SIZES.default}
      padding={MODAL_PADDING.default}
    >
      <ModalHeader
        icon={mode === VAULT_MODES.change ? ICONS.key : ICONS.lock}
        title={mode === VAULT_MODES.change ? labels.list_change_passphrase_title : labels.list_lock_title}
      />
      {blockedByPhotos ? (
        <ModalMessage message={labels.vault_photos_not_allowed} tone={MODAL_MESSAGE_TONES.danger} />
      ) : (
        <>
          <ModalMessage
            message={mode === VAULT_MODES.change ? labels.list_change_passphrase_title : labels.list_lock_message}
            size={MODAL_MESSAGE_SIZES.label}
          />
          <LockListFields
            mode={mode}
            current={current}
            onCurrentChange={setCurrent}
            passphrase={passphrase}
            onPassphraseChange={setPassphrase}
            confirmValue={confirmValue}
            onConfirmChange={setConfirmValue}
            acknowledged={acknowledged}
            onToggleAcknowledged={toggleAcknowledged}
            error={error}
          />
        </>
      )}
      <ModalFooter
        cancelLabel={labels.common_cancel}
        confirmLabel={blockedByPhotos ? undefined : mode === VAULT_MODES.change ? labels.list_change_passphrase_confirm : labels.list_lock_confirm}
        onCancel={onCancel}
        onConfirm={() => void submit()}
        confirmDisabled={busy || blockedByPhotos}
      />
    </ModalShell>
  );
}
