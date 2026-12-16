import { useCallback, useState } from 'react';
import type { Translations } from '../i18n/en';
import { useResetOnOpen } from './useResetOnOpen';
import { isWrongPassphrase } from '../utils/vaultCrypto';
import { MIN_PASSPHRASE_LENGTH, VAULT_MODES, type VaultMode } from '../constants/types';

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

  useResetOnOpen(
    visible,
    useCallback(() => {
      setPassphrase('');
      setCurrent('');
      setConfirmValue('');
      setAcknowledged(false);
      setError(null);
      setBusy(false);
    }, []),
  );

  const toggleAcknowledged = useCallback(() => setAcknowledged(prev => !prev), []);

  const submit = async () => {
    if (mode === VAULT_MODES.change && current.length === 0) {
      setError(labels.vault_wrong_current);
      return;
    }
    if (passphrase.length < MIN_PASSPHRASE_LENGTH) {
      setError(labels.vault_passphrase_too_short);
      return;
    }
    if (passphrase !== confirmValue) {
      setError(labels.vault_passphrase_mismatch);
      return;
    }
    if (!acknowledged) {
      setError(labels.vault_warning_required);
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
