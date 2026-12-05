import { ICONS } from '../constants/icons';
import { useLabels } from '../hooks/useLabels';
import EmptyState from './EmptyState';
import ScreenShell from './ScreenShell';
import VaultUnlockView from './VaultUnlockView';

interface Props {
  vaultReady: boolean;
  wrongPassphrase: boolean;
  onUnlock: (passphrase: string) => Promise<void>;
  onRemoveLock: (passphrase: string) => Promise<void>;
}

/**
 * What a locked list shows while its session is closed: an explanation when the
 * platform has no crypto module, otherwise the passphrase gate. The screen
 * only changes state once `onUnlock` resolves.
 */
export default function ListDetailLockGate({
  vaultReady,
  wrongPassphrase,
  onUnlock,
  onRemoveLock,
}: Props) {
  const labels = useLabels();

  if (!vaultReady) {
    return (
      <ScreenShell>
        <EmptyState
          icon={ICONS.lock}
          message={labels.vault_unsupported_title}
          hint={labels.vault_unsupported_message}
        />
      </ScreenShell>
    );
  }

  return (
    <ScreenShell>
      <VaultUnlockView
        wrongPassphrase={wrongPassphrase}
        onUnlock={onUnlock}
        onRemoveLock={onRemoveLock}
      />
    </ScreenShell>
  );
}
