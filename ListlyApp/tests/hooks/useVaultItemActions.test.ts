import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react-native';
import { useVaultItemActions } from '../../src/hooks/useVaultItemActions';
import type { ItemDraft } from '../../src/hooks/useItemStore';
import type { Item } from '../../src/database/types';

const DRAFT: ItemDraft = {
  name: 'New',
  note: null,
  pictures: null,
  amount_minor: null,
  quantity: 0,
};

function item(id: number): Item {
  return {
    id,
    list_id: 10,
    name: `item-${id}`,
    checked: 0,
    note: null,
    position: 0,
    created_at: 'x',
    updated_at: 'x',
    pictures: null,
    amount_minor: null,
    quantity: 0,
  };
}

function vaultStub() {
  return {
    unlocked: true,
    items: [],
    addItem: vi.fn(async (_data: ItemDraft) => item(-1)),
    updateItem: vi.fn(async (_id: number, _data: ItemDraft) => {}),
    deleteItem: vi.fn(async (_id: number) => {}),
    deleteMany: vi.fn(async (_ids: number[]) => {}),
    toggleItem: vi.fn(async (_id: number) => {}),
    setAllChecked: vi.fn(async (_checked: boolean) => {}),
    deleteCompleted: vi.fn(async () => {}),
    reorder: vi.fn(async (_orderedIds: number[]) => {}),
  };
}

type Vault = Parameters<typeof useVaultItemActions>[0];

describe('useVaultItemActions', () => {
  let vault: ReturnType<typeof vaultStub>;

  beforeEach(() => {
    vault = vaultStub();
  });

  it('delegates add/update/remove and propagates failures', async () => {
    const created = item(-1);
    vault.addItem.mockResolvedValueOnce(created);
    const { result } = await renderHook(() => useVaultItemActions(vault as unknown as Vault));

    await expect(result.current.add(DRAFT)).resolves.toBe(created);
    await result.current.update(1, { ...DRAFT, name: 'Edited' });
    await result.current.remove(1);
    expect(vault.addItem).toHaveBeenCalledWith(DRAFT);
    expect(vault.updateItem).toHaveBeenCalledWith(1, expect.objectContaining({ name: 'Edited' }));
    expect(vault.deleteItem).toHaveBeenCalledWith(1);

    vault.addItem.mockRejectedValueOnce(new Error('add failed'));
    vault.updateItem.mockRejectedValueOnce(new Error('update failed'));
    vault.deleteItem.mockRejectedValueOnce(new Error('delete failed'));
    await expect(result.current.add(DRAFT)).rejects.toThrow('add failed');
    await expect(result.current.update(1, DRAFT)).rejects.toThrow('update failed');
    await expect(result.current.remove(1)).rejects.toThrow('delete failed');
  });

  it('delegates removeMany and toggle', async () => {
    const { result } = await renderHook(() => useVaultItemActions(vault as unknown as Vault));

    await result.current.removeMany([1, 2]);
    await result.current.toggle(5);
    expect(vault.deleteMany).toHaveBeenCalledWith([1, 2]);
    expect(vault.toggleItem).toHaveBeenCalledWith(5);
  });

  it('delegates setAllChecked, deleteCompleted and reorder', async () => {
    const { result } = await renderHook(() => useVaultItemActions(vault as unknown as Vault));

    await result.current.setAllChecked(true);
    await result.current.setAllChecked(false);
    await result.current.deleteCompleted();
    await result.current.reorder([3, 2, 1]);
    expect(vault.setAllChecked).toHaveBeenNthCalledWith(1, true);
    expect(vault.setAllChecked).toHaveBeenNthCalledWith(2, false);
    expect(vault.deleteCompleted).toHaveBeenCalledTimes(1);
    expect(vault.reorder).toHaveBeenCalledWith([3, 2, 1]);
  });

  it('logs safe failures instead of rejecting', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    vault.toggleItem.mockRejectedValueOnce(new Error('save failed'));
    vault.deleteMany.mockRejectedValueOnce(new Error('delete failed'));
    const { result } = await renderHook(() => useVaultItemActions(vault as unknown as Vault));

    await expect(result.current.toggle(5)).resolves.toBeUndefined();
    await expect(result.current.removeMany([1])).resolves.toBeUndefined();
    expect(errorSpy).toHaveBeenCalledTimes(2);
    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('save locked list'));
    errorSpy.mockRestore();
  });

  it('uses updated vault methods after rerender', async () => {
    const next = vaultStub();
    const { result, rerender } = await renderHook(
      (props: { vault: Vault }) => useVaultItemActions(props.vault),
      { initialProps: { vault: vault as unknown as Vault } },
    );

    await result.current.toggle(1);
    expect(vault.toggleItem).toHaveBeenCalledWith(1);

    await rerender({ vault: next as unknown as Vault });
    await result.current.toggle(2);
    await result.current.update(2, DRAFT);
    expect(next.toggleItem).toHaveBeenCalledWith(2);
    expect(next.updateItem).toHaveBeenCalledWith(2, DRAFT);
    expect(vault.toggleItem).toHaveBeenCalledTimes(1);
  });
});
