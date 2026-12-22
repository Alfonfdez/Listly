import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useLockListForm } from '../../src/hooks/useLockListForm';
import { en } from '../../src/i18n/en';
import { VAULT_MODES } from '../../src/constants/types';
import { VAULT_ERROR, VaultCryptoError } from '../../src/utils/vaultCryptoCore';

type Options = Parameters<typeof useLockListForm>[0];

function makeOptions(overrides: Partial<Options> = {}): Options {
  return {
    visible: true,
    mode: VAULT_MODES.lock,
    labels: en,
    onConfirm: vi.fn(async () => {}),
    ...overrides,
  };
}

describe('useLockListForm', () => {
  it('resets fields, acknowledgement and errors when reopened', async () => {
    const options = makeOptions();
    const { result, rerender } = await renderHook(
      (props: Options) => useLockListForm(props),
      { initialProps: options },
    );

    await act(async () => {
      result.current.setPassphrase('short');
      result.current.setCurrent('old');
      result.current.setConfirmValue('diff');
      result.current.toggleAcknowledged();
    });
    await act(async () => {
      await result.current.submit();
    });
    expect(result.current.error).toBe(en.vault_passphrase_too_short);
    expect(result.current.acknowledged).toBe(true);

    await rerender({ ...options, visible: false });
    expect(result.current.passphrase).toBe('short');

    await rerender({ ...options, visible: true });
    expect(result.current.passphrase).toBe('');
    expect(result.current.current).toBe('');
    expect(result.current.confirmValue).toBe('');
    expect(result.current.acknowledged).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.busy).toBe(false);
  });

  it('validates passphrase length, confirmation and acknowledgement in order', async () => {
    const onConfirm = vi.fn(async () => {});
    const { result } = await renderHook(() => useLockListForm(makeOptions({ onConfirm })));

    await act(async () => {
      result.current.setPassphrase('abc');
      result.current.setConfirmValue('abc');
    });
    await act(async () => {
      await result.current.submit();
    });
    expect(result.current.error).toBe(en.vault_passphrase_too_short);

    await act(async () => {
      result.current.setPassphrase('secret1');
      result.current.setConfirmValue('secret2');
    });
    await act(async () => {
      await result.current.submit();
    });
    expect(result.current.error).toBe(en.vault_passphrase_mismatch);

    await act(async () => {
      result.current.setConfirmValue('secret1');
    });
    await act(async () => {
      await result.current.submit();
    });
    expect(result.current.error).toBe(en.vault_warning_required);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('submits the lock passphrase and keeps busy until the parent closes', async () => {
    const onConfirm = vi.fn(async () => {});
    const { result } = await renderHook(() => useLockListForm(makeOptions({ onConfirm })));

    await act(async () => {
      result.current.setPassphrase('secret1');
      result.current.setConfirmValue('secret1');
      result.current.toggleAcknowledged();
    });
    await act(async () => {
      await result.current.submit();
    });

    expect(onConfirm).toHaveBeenCalledWith('secret1', '');
    expect(result.current.error).toBeNull();
    expect(result.current.busy).toBe(true);
  });

  it('requires the current passphrase in change mode and maps wrong-current rejection', async () => {
    const onConfirm = vi.fn(async () => {
      throw new VaultCryptoError(VAULT_ERROR.wrongPassphrase);
    });
    const { result } = await renderHook(() => useLockListForm(makeOptions({
      mode: VAULT_MODES.change,
      onConfirm,
    })));

    await act(async () => {
      result.current.setPassphrase('secret1');
      result.current.setConfirmValue('secret1');
      result.current.toggleAcknowledged();
    });
    await act(async () => {
      await result.current.submit();
    });
    expect(result.current.error).toBe(en.vault_wrong_current);
    expect(onConfirm).not.toHaveBeenCalled();

    await act(async () => {
      result.current.setCurrent('oldpass');
    });
    await act(async () => {
      await result.current.submit();
    });
    expect(onConfirm).toHaveBeenCalledWith('secret1', 'oldpass');
    expect(result.current.error).toBe(en.vault_wrong_current);
    expect(result.current.busy).toBe(false);
  });

  it('ignores a second submit landing in the same tick', async () => {
    let resolveConfirm!: () => void;
    const onConfirm = vi.fn(() => new Promise<void>(resolve => {
      resolveConfirm = resolve;
    }));
    const { result } = await renderHook(() => useLockListForm(makeOptions({ onConfirm })));

    await act(async () => {
      result.current.setPassphrase('secret1');
      result.current.setConfirmValue('secret1');
      result.current.toggleAcknowledged();
    });
    let first!: Promise<void>;
    await act(async () => {
      first = result.current.submit();
      await result.current.submit();
    });
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(result.current.busy).toBe(true);

    await act(async () => {
      resolveConfirm();
      await first;
    });
  });

  it('maps unexpected rejection to the generic error and clears busy', async () => {
    const onConfirm = vi.fn(async () => {
      throw new Error('boom');
    });
    const { result } = await renderHook(() => useLockListForm(makeOptions({ onConfirm })));

    await act(async () => {
      result.current.setPassphrase('secret1');
      result.current.setConfirmValue('secret1');
      result.current.toggleAcknowledged();
    });
    await act(async () => {
      await result.current.submit();
    });

    expect(result.current.error).toBe(en.error_generic);
    expect(result.current.busy).toBe(false);
  });

  it('toggles acknowledgement and submits change-mode passphrases', async () => {
    const onConfirm = vi.fn(async () => {});
    const { result } = await renderHook(() => useLockListForm(makeOptions({
      mode: VAULT_MODES.change,
      onConfirm,
    })));

    await act(async () => {
      result.current.toggleAcknowledged();
    });
    expect(result.current.acknowledged).toBe(true);
    await act(async () => {
      result.current.toggleAcknowledged();
    });
    expect(result.current.acknowledged).toBe(false);
    await act(async () => {
      result.current.toggleAcknowledged();
      result.current.setCurrent('oldpass');
      result.current.setPassphrase('newsecret');
      result.current.setConfirmValue('newsecret');
    });
    await act(async () => {
      await result.current.submit();
    });

    expect(onConfirm).toHaveBeenCalledWith('newsecret', 'oldpass');
    expect(result.current.error).toBeNull();
    expect(result.current.busy).toBe(true);
  });
});
