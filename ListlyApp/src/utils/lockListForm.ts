import { MIN_PASSPHRASE_LENGTH, VAULT_MODES, type VaultMode } from '../constants/types';

export type LockListErrorKey =
  | 'vault_wrong_current'
  | 'vault_passphrase_too_short'
  | 'vault_passphrase_mismatch'
  | 'vault_warning_required';

export interface LockListValidationInput {
  mode: VaultMode;
  current: string;
  passphrase: string;
  confirmValue: string;
  acknowledged: boolean;
}

/** Ordered validation for the lock/change-passphrase modal. */
export function validateLockListForm({
  mode,
  current,
  passphrase,
  confirmValue,
  acknowledged,
}: LockListValidationInput): LockListErrorKey | null {
  if (mode === VAULT_MODES.change && current.length === 0) return 'vault_wrong_current';
  if (passphrase.length < MIN_PASSPHRASE_LENGTH) return 'vault_passphrase_too_short';
  if (passphrase !== confirmValue) return 'vault_passphrase_mismatch';
  if (!acknowledged) return 'vault_warning_required';
  return null;
}
