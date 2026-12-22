import { describe, expect, it } from 'vitest';
import { validateLockListForm } from '../../src/utils/lockListForm';
import { MIN_PASSPHRASE_LENGTH, VAULT_MODES } from '../../src/constants/types';

const VALID = {
  mode: VAULT_MODES.lock,
  current: '',
  passphrase: 'secret1',
  confirmValue: 'secret1',
  acknowledged: true,
};

describe('validateLockListForm', () => {
  it('requires the current passphrase first in change mode', () => {
    expect(validateLockListForm({
      mode: VAULT_MODES.change,
      current: '',
      passphrase: '',
      confirmValue: 'diff',
      acknowledged: false,
    })).toBe('vault_wrong_current');
  });

  it('skips the current-passphrase check in lock mode and rejects a short passphrase', () => {
    expect(validateLockListForm({
      ...VALID,
      mode: VAULT_MODES.lock,
      current: '',
      passphrase: 'abc',
      confirmValue: 'abc',
    })).toBe('vault_passphrase_too_short');
  });

  it('rejects a short passphrase before mismatch or acknowledgement checks', () => {
    expect(validateLockListForm({
      ...VALID,
      passphrase: 'a'.repeat(MIN_PASSPHRASE_LENGTH - 1),
      confirmValue: 'different',
      acknowledged: false,
    })).toBe('vault_passphrase_too_short');
  });

  it('checks confirmation mismatch before acknowledgement', () => {
    expect(validateLockListForm({
      ...VALID,
      confirmValue: 'secret2',
      acknowledged: true,
    })).toBe('vault_passphrase_mismatch');

    expect(validateLockListForm({
      ...VALID,
      acknowledged: false,
    })).toBe('vault_warning_required');
  });

  it('accepts valid lock and change-mode inputs', () => {
    expect(validateLockListForm(VALID)).toBeNull();
    expect(validateLockListForm({
      ...VALID,
      mode: VAULT_MODES.change,
      current: 'old-secret',
    })).toBeNull();
  });
});
