import { useCallback, useRef, useState } from 'react';
import type { Translations } from '../i18n/en';
import { useResetOnOpen } from './useResetOnOpen';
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
  const [busy, setBusy] = useState(false);
  // Blocks a second press landing in the same tick before the state update
  // that disables the button has rendered.
  const busyRef = useRef(false);

  useResetOnOpen(
    visible,
    useCallback(() => {
      setPassphrase('');
      setCurrent('');
      setConfirmValue('');
      setAcknowledged(false);
      setError(null);
      setBusy(false);
      busyRef.current = false;
    }, []),
  );

  const toggleAcknowledged = useCallback(() => setAcknowledged(prev => !prev), []);

  const submit = async () => {
    if (busyRef.current) return;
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
    busyRef.current = true;
    setBusy(true);
    try {
      await onConfirm(passphrase, current);
    } catch (err) {
      setError(
        mode === VAULT_MODES.change && isWrongPassphrase(err)
          ? labels.vault_wrong_current
          : labels.error_generic,
      );
      busyRef.current = false;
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
