import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLabels } from '../hooks/useLabels';
import { ICONS } from '../constants/icons';
import { MODAL_TONES, VAULT_ACTION_VARIANTS } from '../constants/types';
import ConfirmModal from './ConfirmModal';
import VaultActionButton from './VaultActionButton';
import VaultUnlockFields from './VaultUnlockFields';

interface Props {
  onUnlock: (passphrase: string) => Promise<void>;
  onRemoveLock: (passphrase: string) => Promise<void>;
  wrongPassphrase: boolean;
}

export default function VaultUnlockView({ onUnlock, onRemoveLock, wrongPassphrase }: Props) {
  const labels = useLabels();

  const [passphrase, setPassphrase] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmRemoveLock, setConfirmRemoveLock] = useState(false);
  // Blocks a second same-tick action before the busy state disables the buttons.
  const runningRef = useRef(false);
  const canSubmit = passphrase.length > 0 && !busy;

  const run = async (action: (passphrase: string) => Promise<void>) => {
    if (!passphrase || runningRef.current) return;
    runningRef.current = true;
    setBusy(true);
    try {
      await action(passphrase);
    } catch {
      // Failures are logged by the caller; wrong passphrases are surfaced through the prop.
    } finally {
      runningRef.current = false;
      setBusy(false);
    }
  };

  const confirmRemove = () => {
    setConfirmRemoveLock(false);
    void run(onRemoveLock);
  };

  return (
    <>
      <View style={styles.wrap}>
        <VaultUnlockFields
          passphrase={passphrase}
          onChangePassphrase={setPassphrase}
          wrongPassphrase={wrongPassphrase}
        />
        <VaultActionButton
          label={labels.list_unlock_action}
          icon={ICONS.unlock}
          disabled={!canSubmit}
          onPress={() => void run(onUnlock)}
        />
        <VaultActionButton
          label={labels.list_remove_lock}
          icon={ICONS.removeLock}
          disabled={!canSubmit}
          variant={VAULT_ACTION_VARIANTS.link}
          onPress={() => setConfirmRemoveLock(true)}
        />
      </View>
      <ConfirmModal
        visible={confirmRemoveLock}
        icon={ICONS.removeLock}
        iconTone={MODAL_TONES.warning}
        title={labels.list_remove_lock_confirm}
        message={labels.list_remove_lock_message}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.list_remove_lock}
        onCancel={() => setConfirmRemoveLock(false)}
        onConfirm={confirmRemove}
      />
    </>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 24,
    paddingHorizontal: 12,
  },
});
