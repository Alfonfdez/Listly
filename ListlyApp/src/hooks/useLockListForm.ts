import { useCallback, useState } from 'react';
import type { Translations } from '../i18n/en';
import { useResetOnOpen } from './useResetOnOpen';
import { useBusyGuard } from './useBusyGuard';
import { isWrongPassphrase } from '../utils/vaultCrypto';
import { validateLockListForm } from '../utils/lockListForm';
import { VAULT_MODES, type VaultMode } from '../constants/types';

interface Options {
  visible: boolean;
  mode: VaultMode;
  labels: Translations;
  onConfirm: (passphrase: string, currentPassphrase: string) => void | Promise<void>;
}

/** State, validation order and reset behavior for the lock/change-passphrase modal. */
export function useLockListForm({ visible, mode, labels, onConfirm }: Options) {
  const [passphrase, setPassphrase] = useState('');
  const [current, setCurrent] = useState('');
  const [confirmValue, setConfirmValue] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { busy, isBusy, setBusy } = useBusyGuard();

  useResetOnOpen(
    visible,
    useCallback(() => {
      setPassphrase('');
      setCurrent('');
      setConfirmValue('');
      setAcknowledged(false);
      setError(null);
      setBusy(false);
    }, [setBusy]),
  );

  const toggleAcknowledged = useCallback(() => setAcknowledged(prev => !prev), []);

  const submit = async () => {
    if (isBusy()) return;
    const errorKey = validateLockListForm({
      mode,
      current,
      passphrase,
      confirmValue,
      acknowledged,
    });
    if (errorKey) {
      setError(labels[errorKey]);
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await onConfirm(passphrase, current);
    } catch (err) {
      setError(
        mode === VAULT_MODES.change && isWrongPassphrase(err)
          ? labels.vault_wrong_current
          : labels.error_generic,
      );
      setBusy(false);
    }
  };

  return {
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
  };
}
