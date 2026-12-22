import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useVaultPersistence } from '../../src/hooks/useVaultPersistence';
import type { UnlockedItems } from '../../src/database/repositories/vaultRepo';
import { VaultCryptoError, VAULT_ERROR } from '../../src/utils/vaultCrypto';

const vaultRepoMock = vi.hoisted(() => ({
  unlock: vi.fn(),
  saveUnlocked: vi.fn(async (_listId: number, _passphrase: string, _items: UnlockedItems) => {}),
  removeLock: vi.fn(async () => {}),
  changePassphrase: vi.fn(async () => {}),
}));

vi.mock('../../src/database', () => ({ vaultRepo: vaultRepoMock }));

function record(id: number, position: number): UnlockedItems[number] {
  return {
    id,
    list_id: 1,
    name: `item-${id}`,
    checked: 0,
    note: null,
    position,
    created_at: 'x',
    updated_at: 'x',
    pictures: null,
    amount_minor: null,
    quantity: 0,
  };
}

function deferred() {
  let resolve!: () => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('useVaultPersistence', () => {
  beforeEach(() => {
    Object.values(vaultRepoMock).forEach(fn => fn.mockClear());
    vaultRepoMock.saveUnlocked.mockResolvedValue(undefined);
    vaultRepoMock.removeLock.mockResolvedValue(undefined);
    vaultRepoMock.changePassphrase.mockResolvedValue(undefined);
  });

  it('unlocks, publishes items and flags a wrong passphrase without throwing', async () => {
    vaultRepoMock.unlock.mockResolvedValueOnce([record(1, 0)]);
    const { result } = await renderHook(() => useVaultPersistence(1));

    await act(async () => {
      await result.current.unlock('pw');
    });

    expect(result.current.unlocked).toBe(true);
    expect(result.current.items.map(item => item.id)).toEqual([1]);
    expect(result.current.readItems().map(item => item.id)).toEqual([1]);
    expect(result.current.wrongPassphrase).toBe(false);

    vaultRepoMock.unlock.mockRejectedValueOnce(new VaultCryptoError(VAULT_ERROR.wrongPassphrase));
    const wrong = await renderHook(() => useVaultPersistence(1));
    await act(async () => {
      await wrong.result.current.unlock('bad');
    });
    expect(wrong.result.current.unlocked).toBe(false);
    expect(wrong.result.current.wrongPassphrase).toBe(true);
  });

  it('relocks and ignores mutations while the session is closed', async () => {
    vaultRepoMock.unlock.mockResolvedValue([record(1, 0)]);
    const { result } = await renderHook(() => useVaultPersistence(1));
    await act(async () => {
      await result.current.unlock('pw');
    });
    vaultRepoMock.saveUnlocked.mockClear();

    await act(async () => {
      result.current.relock();
    });
    expect(result.current.unlocked).toBe(false);
    expect(result.current.items).toEqual([]);
    expect(result.current.readItems()).toEqual([]);
    expect(result.current.wrongPassphrase).toBe(false);

    await act(async () => {
      await result.current.mutate(current => [...current, record(2, 1)]);
    });
    expect(vaultRepoMock.saveUnlocked).not.toHaveBeenCalled();
    expect(result.current.items).toEqual([]);
  });

  it('serializes overlapping writes and publishes the latest snapshot', async () => {
    vaultRepoMock.unlock.mockResolvedValue([record(1, 0)]);
    const { result } = await renderHook(() => useVaultPersistence(1));
    await act(async () => {
      await result.current.unlock('pw');
    });
    vaultRepoMock.saveUnlocked.mockClear();

    const firstSave = deferred();
    const secondSave = deferred();
    vaultRepoMock.saveUnlocked
      .mockImplementationOnce(() => firstSave.promise)
      .mockImplementationOnce(() => secondSave.promise);

    let firstMutation: Promise<void> | undefined;
    let secondMutation: Promise<void> | undefined;
    await act(async () => {
      firstMutation = result.current.mutate(current => [...current, record(2, 1)]);
      secondMutation = result.current.mutate(current => [...current, record(3, 2)]);
      await Promise.resolve();
    });
    expect(vaultRepoMock.saveUnlocked).toHaveBeenCalledTimes(1);
    expect(vaultRepoMock.saveUnlocked).toHaveBeenNthCalledWith(
      1,
      1,
      'pw',
      [record(1, 0), record(2, 1)],
    );

    await act(async () => {
      firstSave.resolve();
      await firstMutation;
    });
    expect(vaultRepoMock.saveUnlocked).toHaveBeenCalledTimes(2);
    expect(vaultRepoMock.saveUnlocked).toHaveBeenNthCalledWith(
      2,
      1,
      'pw',
      [record(1, 0), record(2, 1), record(3, 2)],
    );

    await act(async () => {
      secondSave.resolve();
      await secondMutation;
    });
    expect(result.current.items.map(item => item.id)).toEqual([1, 2, 3]);
  });

  it('rolls back an unsaved snapshot after a failed write and retries from it', async () => {
    vaultRepoMock.unlock.mockResolvedValue([record(1, 0)]);
    const { result } = await renderHook(() => useVaultPersistence(1));
    await act(async () => {
      await result.current.unlock('pw');
    });
    vaultRepoMock.saveUnlocked.mockRejectedValueOnce(new Error('disk full'));

    await act(async () => {
      await expect(
        result.current.mutate(current => current.map(item => ({ ...item, name: 'failed' }))),
      ).rejects.toThrow('disk full');
    });
    expect(result.current.items.map(item => item.name)).toEqual(['item-1']);
    expect(result.current.readItems().map(item => item.name)).toEqual(['item-1']);

    vaultRepoMock.saveUnlocked.mockResolvedValue(undefined);
    await act(async () => {
      await result.current.mutate(current => current.map(item => ({ ...item, name: 'retry' })));
    });
    expect(result.current.items.map(item => item.name)).toEqual(['retry']);
    expect(vaultRepoMock.saveUnlocked).toHaveBeenLastCalledWith(
      1,
      'pw',
      [expect.objectContaining({ name: 'retry' })],
    );
  });

  it('flushes queued writes for lock removal and passphrase changes', async () => {
    vaultRepoMock.removeLock.mockRejectedValueOnce(new VaultCryptoError(VAULT_ERROR.wrongPassphrase));
    const wrong = await renderHook(() => useVaultPersistence(1));
    let removed = true;
    await act(async () => {
      removed = await wrong.result.current.removeLock('nope');
    });
    expect(removed).toBe(false);
    expect(wrong.result.current.wrongPassphrase).toBe(true);
    expect(vaultRepoMock.removeLock).toHaveBeenCalledWith(1, 'nope');

    vaultRepoMock.unlock.mockResolvedValue([record(1, 0)]);
    const { result } = await renderHook(() => useVaultPersistence(1));
    await act(async () => {
      await result.current.unlock('pw');
    });
    vaultRepoMock.saveUnlocked.mockClear();

    const pendingSave = deferred();
    vaultRepoMock.saveUnlocked.mockImplementationOnce(() => pendingSave.promise);
    let passphraseChange: Promise<void> | undefined;
    await act(async () => {
      void result.current.mutate(current => current.map(item => ({ ...item, name: 'queued' })));
      await Promise.resolve();
    });
    expect(vaultRepoMock.saveUnlocked).toHaveBeenCalledTimes(1);

    await act(async () => {
      passphraseChange = result.current.changePassphrase('pw', 'new');
      await Promise.resolve();
    });
    expect(vaultRepoMock.changePassphrase).not.toHaveBeenCalled();

    await act(async () => {
      pendingSave.resolve();
      await passphraseChange;
    });
    expect(vaultRepoMock.changePassphrase).toHaveBeenCalledWith(1, 'pw', 'new');

    vaultRepoMock.saveUnlocked.mockResolvedValue(undefined);
    await act(async () => {
      await result.current.mutate(current => current.map(item => ({ ...item, name: 'after' })));
    });
    expect(vaultRepoMock.saveUnlocked).toHaveBeenLastCalledWith(
      1,
      'new',
      [expect.objectContaining({ name: 'after' })],
    );

    let removedOk = false;
    await act(async () => {
      removedOk = await result.current.removeLock('new');
    });
    expect(removedOk).toBe(true);
    expect(vaultRepoMock.removeLock).toHaveBeenCalledWith(1, 'new');
    expect(result.current.unlocked).toBe(false);
  });

  it('ignores an unlock that resolves after relock', async () => {
    let resolveUnlock!: (items: UnlockedItems) => void;
    vaultRepoMock.unlock.mockImplementationOnce(() => new Promise<UnlockedItems>(resolve => {
      resolveUnlock = resolve;
    }));
    const { result } = await renderHook(() => useVaultPersistence(1));

    let pending!: Promise<void>;
    await act(async () => {
      pending = result.current.unlock('pw');
    });
    await act(async () => {
      result.current.relock();
    });
    await act(async () => {
      resolveUnlock([record(1, 0)]);
      await pending;
    });

    expect(result.current.unlocked).toBe(false);
    expect(result.current.items).toEqual([]);
    expect(result.current.readItems()).toEqual([]);
  });

  it('ignores a passphrase change that settles after relock', async () => {
    vaultRepoMock.unlock.mockResolvedValueOnce([record(1, 0)]);
    const { result } = await renderHook(() => useVaultPersistence(1));
    await act(async () => {
      await result.current.unlock('pw');
    });
    vaultRepoMock.saveUnlocked.mockClear();
    let finishChange!: () => void;
    vaultRepoMock.changePassphrase.mockImplementationOnce(() => new Promise<void>(resolve => {
      finishChange = resolve;
    }));
    let change!: Promise<void>;
    await act(async () => {
      change = result.current.changePassphrase('pw', 'new');
    });
    await act(async () => {
      result.current.relock();
      finishChange();
      await change;
    });
    await act(async () => {
      await result.current.mutate(current => [...current, record(2, 1)]);
    });

    expect(vaultRepoMock.saveUnlocked).not.toHaveBeenCalled();
  });

  it('skips a queued save when rotation succeeds and the session relocks first', async () => {
    vaultRepoMock.unlock.mockResolvedValueOnce([record(1, 0)]);
    const { result } = await renderHook(() => useVaultPersistence(1));
    await act(async () => {
      await result.current.unlock('pw');
    });
    vaultRepoMock.saveUnlocked.mockClear();
    let finishChange!: () => void;
    vaultRepoMock.changePassphrase.mockImplementationOnce(() => new Promise<void>(resolve => {
      finishChange = resolve;
    }));
    let change!: Promise<void>;
    await act(async () => {
      change = result.current.changePassphrase('pw', 'new');
      await Promise.resolve();
    });
    let mutation!: Promise<void>;
    await act(async () => {
      mutation = result.current.mutate(current => [...current, record(2, 1)]);
    });
    await act(async () => {
      finishChange();
      result.current.relock();
      await change;
      await mutation;
    });

    expect(vaultRepoMock.saveUnlocked).not.toHaveBeenCalled();
  });

  it('ignores a wrong-passphrase rejection from an unlock that settles after relock', async () => {
    let rejectUnlock!: (error: unknown) => void;
    vaultRepoMock.unlock.mockImplementationOnce(() => new Promise<UnlockedItems>((_resolve, reject) => {
      rejectUnlock = reject;
    }));
    const { result } = await renderHook(() => useVaultPersistence(1));

    let pending!: Promise<void>;
    await act(async () => {
      pending = result.current.unlock('bad');
    });
    await act(async () => {
      result.current.relock();
    });
    await act(async () => {
      rejectUnlock(new VaultCryptoError(VAULT_ERROR.wrongPassphrase));
      await pending;
    });

    expect(result.current.wrongPassphrase).toBe(false);
  });

  it('seals a mutation queued during passphrase rotation with the new passphrase', async () => {
    vaultRepoMock.unlock.mockResolvedValueOnce([record(1, 0)]);
    const { result } = await renderHook(() => useVaultPersistence(1));
    await act(async () => {
      await result.current.unlock('pw');
    });
    vaultRepoMock.saveUnlocked.mockClear();
    let finishChange!: () => void;
    vaultRepoMock.changePassphrase.mockImplementationOnce(() => new Promise<void>(resolve => {
      finishChange = resolve;
    }));
    let change!: Promise<void>;
    await act(async () => {
      change = result.current.changePassphrase('pw', 'new');
    });
    let mutation!: Promise<void>;
    await act(async () => {
      mutation = result.current.mutate(current => [...current, record(2, 1)]);
    });
    await act(async () => {
      finishChange();
      await change;
      await mutation;
    });

    expect(vaultRepoMock.saveUnlocked).toHaveBeenCalledWith(
      1,
      'new',
      [record(1, 0), record(2, 1)],
    );
  });
});
