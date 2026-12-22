import { useCallback } from 'react';
import { runSafelyAsync, ERROR_SCOPE } from '../utils/errors';
import type { useVaultSession } from './useVaultSession';
import type { ItemDraft, ItemUpdate } from './useItemStore';

type VaultSession = ReturnType<typeof useVaultSession>;

/** Vault-backed item mutations for an unlocked (locked-list) list. */
export function useVaultItemActions(vault: VaultSession) {
  const add = useCallback(
    async (data: ItemDraft) => vault.addItem(data),
    [vault],
  );

  const update = useCallback(
    async (id: number, data: ItemUpdate) => {
      // The item form catches this and stays open.
      await vault.updateItem(id, data);
    },
    [vault],
  );

  const remove = useCallback(
    async (id: number) => {
      // The edit modal catches this and stays open.
      await vault.deleteItem(id);
    },
    [vault],
  );

  const removeMany = useCallback(
    async (ids: number[]) => {
      await runSafelyAsync(vault.deleteMany(ids), ERROR_SCOPE.saveLockedList);
    },
    [vault],
  );

  const toggle = useCallback(
    async (id: number) => {
      await runSafelyAsync(vault.toggleItem(id), ERROR_SCOPE.saveLockedList);
    },
    [vault],
  );

  const setAllChecked = useCallback(
    async (checked: boolean) => {
      await runSafelyAsync(vault.setAllChecked(checked), ERROR_SCOPE.saveLockedList);
    },
    [vault],
  );

  const deleteCompleted = useCallback(
    async () => {
      await runSafelyAsync(vault.deleteCompleted(), ERROR_SCOPE.saveLockedList);
    },
    [vault],
  );

  const reorder = useCallback(
    async (orderedIds: number[]) => {
      await runSafelyAsync(vault.reorder(orderedIds), ERROR_SCOPE.saveLockedList);
    },
    [vault],
  );

  return { add, update, remove, removeMany, toggle, setAllChecked, deleteCompleted, reorder };
}
