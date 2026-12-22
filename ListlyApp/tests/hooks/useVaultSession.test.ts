import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useVaultSession } from '../../src/hooks/useVaultSession';
import { DuplicateItemNameError } from '../../src/constants/domainErrors';
import type { UnlockedItems } from '../../src/database/repositories/vaultRepo';
import { VaultCryptoError, VAULT_ERROR } from '../../src/utils/vaultCrypto';

const vaultRepoMock = vi.hoisted(() => ({
  unlock: vi.fn(),
  saveUnlocked: vi.fn(async (_listId: number, _passphrase: string, _items: UnlockedItems) => {}),
  removeLock: vi.fn(async () => {}),
  changePassphrase: vi.fn(async () => {}),
}));

const itemPhotoMock = vi.hoisted(() => ({
  deletePhotosIfUnreferenced: vi.fn(async (_uris: string[]) => 0),
}));

vi.mock('../../src/database', () => ({
  vaultRepo: vaultRepoMock,
  itemPhotoRepo: itemPhotoMock,
}));

function record(
  id: number,
  position: number,
  overrides: Partial<UnlockedItems[number]> = {},
): UnlockedItems[number] {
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
    ...overrides,
  };
}

describe('useVaultSession', () => {
  beforeEach(() => {
    Object.values(vaultRepoMock).forEach((fn) => fn.mockClear());
    vaultRepoMock.saveUnlocked.mockResolvedValue(undefined);
    itemPhotoMock.deletePhotosIfUnreferenced.mockClear();
    itemPhotoMock.deletePhotosIfUnreferenced.mockResolvedValue(0);
  });

  it('assigns a new item id below the existing ones so it never collides', async () => {
    vaultRepoMock.unlock.mockResolvedValue([record(-1, 0)]);
    const { result } = await renderHook(() => useVaultSession(1));

    await act(async () => {
      await result.current.unlock('pw');
    });
    await act(async () => {
      await result.current.addItem({ name: 'new', note: null, pictures: null, amount_minor: null, quantity: 0 });
    });

    const ids = result.current.items.map((item) => item.id);
    expect(ids).toEqual([-1, -2]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(vaultRepoMock.saveUnlocked).toHaveBeenCalledWith(
      1,
      'pw',
      expect.arrayContaining([expect.objectContaining({ id: -2, name: 'new', position: 1 })]),
    );
  });

  it('keeps both changes when two toggles overlap', async () => {
    vaultRepoMock.unlock.mockResolvedValue([record(1, 0), record(2, 1)]);
    const { result } = await renderHook(() => useVaultSession(1));
    await act(async () => {
      await result.current.unlock('pw');
    });
    vaultRepoMock.saveUnlocked.mockClear();

    await act(async () => {
      const first = result.current.toggleItem(1);
      const second = result.current.toggleItem(2);
      await Promise.all([first, second]);
    });

    const saved = vaultRepoMock.saveUnlocked.mock.calls.at(-1)?.[2] as UnlockedItems;
    expect(saved.map((item) => item.checked)).toEqual([1, 1]);
  });

  it('gives overlapping adds distinct temp ids', async () => {
    vaultRepoMock.unlock.mockResolvedValue([]);
    const { result } = await renderHook(() => useVaultSession(1));
    await act(async () => {
      await result.current.unlock('pw');
    });
    vaultRepoMock.saveUnlocked.mockClear();

    await act(async () => {
      const first = result.current.addItem({ name: 'a', note: null, pictures: null, amount_minor: null, quantity: 0 });
      const second = result.current.addItem({ name: 'b', note: null, pictures: null, amount_minor: null, quantity: 0 });
      await Promise.all([first, second]);
    });

    const saved = vaultRepoMock.saveUnlocked.mock.calls.at(-1)?.[2] as UnlockedItems;
    expect(saved.map((item) => item.id)).toEqual([-1, -2]);
  });

  it('does not publish a failed save and retries from the saved snapshot', async () => {
    vaultRepoMock.unlock.mockResolvedValue([record(1, 0)]);
    const { result } = await renderHook(() => useVaultSession(1));
    await act(async () => {
      await result.current.unlock('pw');
    });
    vaultRepoMock.saveUnlocked.mockRejectedValueOnce(new Error('disk full'));

    await act(async () => {
      await expect(result.current.toggleItem(1)).rejects.toThrow('disk full');
    });
    expect(result.current.items.map((item) => item.checked)).toEqual([0]);

    vaultRepoMock.saveUnlocked.mockResolvedValue(undefined);
    await act(async () => {
      await result.current.addItem({ name: 'new', note: null, pictures: null, amount_minor: null, quantity: 0 });
    });
    expect(result.current.items.map((item) => item.name)).toEqual(['item-1', 'new']);
  });

  it('keeps items missing from a partial reorder', async () => {
    vaultRepoMock.unlock.mockResolvedValue([record(1, 0), record(2, 1), record(3, 2)]);
    const { result } = await renderHook(() => useVaultSession(1));
    await act(async () => {
      await result.current.unlock('pw');
    });
    vaultRepoMock.saveUnlocked.mockClear();

    await act(async () => {
      await result.current.reorder([2, 1]);
    });

    const saved = vaultRepoMock.saveUnlocked.mock.calls.at(-1)?.[2] as UnlockedItems;
    expect(saved.map((item) => item.id)).toEqual([2, 1, 3]);
    expect(saved.map((item) => item.position)).toEqual([0, 1, 2]);
  });

  it('flags a wrong passphrase when removing the lock without throwing', async () => {
    vaultRepoMock.removeLock.mockRejectedValueOnce(new VaultCryptoError(VAULT_ERROR.wrongPassphrase));
    const { result } = await renderHook(() => useVaultSession(1));

    let removed = true;
    await act(async () => {
      removed = await result.current.removeLock('nope');
    });

    expect(removed).toBe(false);
    expect(result.current.wrongPassphrase).toBe(true);
    expect(vaultRepoMock.removeLock).toHaveBeenCalledWith(1, 'nope');
  });

  it('rejects duplicate names on add and update without saving', async () => {
    vaultRepoMock.unlock.mockResolvedValue([record(1, 0), record(2, 1)]);
    const { result } = await renderHook(() => useVaultSession(1));
    await act(async () => {
      await result.current.unlock('pw');
    });
    vaultRepoMock.saveUnlocked.mockClear();

    await act(async () => {
      await expect(result.current.addItem({
        name: 'ITEM-1',
        note: null,
        pictures: null,
        amount_minor: null,
        quantity: 0,
      })).rejects.toBeInstanceOf(DuplicateItemNameError);
    });
    await act(async () => {
      await expect(result.current.updateItem(2, { name: 'item-1' }))
        .rejects.toBeInstanceOf(DuplicateItemNameError);
    });
    await act(async () => {
      await result.current.updateItem(1, { name: 'item-1' });
    });

    expect(vaultRepoMock.saveUnlocked).toHaveBeenCalledTimes(1);
    expect(result.current.items.map(item => item.name)).toEqual(['item-1', 'item-2']);
  });

  it('removes the lock on a correct passphrase', async () => {
    vaultRepoMock.unlock.mockResolvedValue([record(1, 0)]);
    const { result } = await renderHook(() => useVaultSession(1));
    await act(async () => {
      await result.current.unlock('pw');
    });

    let removed = false;
    await act(async () => {
      removed = await result.current.removeLock('pw');
    });

    expect(removed).toBe(true);
    expect(result.current.unlocked).toBe(false);
    expect(result.current.wrongPassphrase).toBe(false);
  });

  it('releases legacy vault item photos after a successful delete', async () => {
    const photo = 'file:///item_photo_1700000000000_1.jpg';
    vaultRepoMock.unlock.mockResolvedValue([
      record(1, 0, { pictures: JSON.stringify([photo]) }),
      record(2, 1),
    ]);
    const { result } = await renderHook(() => useVaultSession(1));
    await act(async () => {
      await result.current.unlock('pw');
    });

    await act(async () => {
      await result.current.deleteItem(1);
    });

    expect(vaultRepoMock.saveUnlocked).toHaveBeenCalled();
    expect(itemPhotoMock.deletePhotosIfUnreferenced).toHaveBeenCalledWith([photo]);
  });

  it('keeps vault item photos when the delete save fails and skips still-referenced ones', async () => {
    const photoA = 'file:///item_photo_1700000000000_1.jpg';
    const photoB = 'file:///item_photo_1700000000001_2.jpg';
    vaultRepoMock.unlock.mockResolvedValue([
      record(1, 0, { pictures: JSON.stringify([photoA, photoB]) }),
      record(2, 1, { pictures: JSON.stringify([photoB]) }),
    ]);
    const { result } = await renderHook(() => useVaultSession(1));
    await act(async () => {
      await result.current.unlock('pw');
    });

    vaultRepoMock.saveUnlocked.mockRejectedValueOnce(new Error('disk full'));
    await act(async () => {
      await expect(result.current.deleteItem(1)).rejects.toThrow('disk full');
    });
    expect(itemPhotoMock.deletePhotosIfUnreferenced).not.toHaveBeenCalled();

    await act(async () => {
      await result.current.deleteItem(1);
    });
    expect(itemPhotoMock.deletePhotosIfUnreferenced).toHaveBeenCalledWith([photoA]);
  });

  it('releases removed photos for deleteMany and deleteCompleted', async () => {
    const photoA = 'file:///item_photo_1700000000000_1.jpg';
    const photoB = 'file:///item_photo_1700000000001_2.jpg';
    vaultRepoMock.unlock.mockResolvedValue([
      record(1, 0, { checked: 1, pictures: JSON.stringify([photoA]) }),
      record(2, 1, { checked: 0 }),
      record(3, 2, { checked: 1, pictures: JSON.stringify([photoB]) }),
    ]);
    const { result } = await renderHook(() => useVaultSession(1));
    await act(async () => {
      await result.current.unlock('pw');
    });

    await act(async () => {
      await result.current.deleteMany([1, 3]);
    });
    expect(itemPhotoMock.deletePhotosIfUnreferenced).toHaveBeenCalledWith([photoA, photoB]);

    itemPhotoMock.deletePhotosIfUnreferenced.mockClear();
    vaultRepoMock.unlock.mockResolvedValue([
      record(1, 0, { checked: 1, pictures: JSON.stringify([photoA]) }),
      record(2, 1, { checked: 0 }),
    ]);
    const completed = await renderHook(() => useVaultSession(1));
    await act(async () => {
      await completed.result.current.unlock('pw');
    });
    await act(async () => {
      await completed.result.current.deleteCompleted();
    });
    expect(itemPhotoMock.deletePhotosIfUnreferenced).toHaveBeenCalledWith([photoA]);
  });

  it('logs a vault photo cleanup failure without failing the delete', async () => {
    const photo = 'file:///item_photo_1700000000000_1.jpg';
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    vaultRepoMock.unlock.mockResolvedValue([record(1, 0, { pictures: JSON.stringify([photo]) })]);
    const { result } = await renderHook(() => useVaultSession(1));
    await act(async () => {
      await result.current.unlock('pw');
    });
    itemPhotoMock.deletePhotosIfUnreferenced.mockRejectedValueOnce(new Error('cleanup failed'));

    await act(async () => {
      await expect(result.current.deleteItem(1)).resolves.toBeUndefined();
    });

    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('Failed to delete photos'));
    expect(result.current.items).toEqual([]);
    errorSpy.mockRestore();
  });
});
