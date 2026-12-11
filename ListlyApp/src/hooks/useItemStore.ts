import { useCallback, useMemo } from 'react';
import { itemRepo } from '../database';
import type { Item } from '../database/types';
import { runSafelyAsync, ERROR_SCOPE } from '../utils/errors';
import type { useVaultSession } from './useVaultSession';

export interface ItemDraft {
  name: string;
  note: string | null;
  pictures: string | null;
  amount_minor: number | null;
  quantity: number;
}

export type ItemUpdate = ItemDraft;

type VaultSession = ReturnType<typeof useVaultSession>;

interface Options {
  listId: number;
  repoItems: Item[];
  refresh: () => Promise<boolean>;
  vault: VaultSession;
}

export function useItemStore({ listId, repoItems, refresh, vault }: Options) {
  const unlocked = vault.unlocked;
  const items = useMemo<Item[]>(
    () => (unlocked ? vault.items : repoItems),
    [unlocked, vault.items, repoItems],
  );

  /**
   * Background/optimistic repo actions (toggle, batch, reorder): a failure is
   * logged and the UI continues with whatever the next refresh returns.
   * Edits and deletes use the strict paths below so the form can stay open.
   */
  const runRepo = useCallback(
    async (action: Promise<unknown>, scope: Parameters<typeof runSafelyAsync>[1]) => {
      await runSafelyAsync(action, scope);
      await refresh();
    },
    [refresh],
  );

  const add = useCallback(
    async (data: ItemDraft): Promise<Item | null> => {
      if (unlocked) {
        // Let the form keep the draft when the encrypted save fails.
        return vault.addItem(data);
      }
      const created = await itemRepo.create({ list_id: listId, checked: 0, ...data });
      await refresh();
      return created;
    },
    [unlocked, vault, listId, refresh],
  );

  const update = useCallback(
    async (id: number, data: ItemUpdate) => {
      if (unlocked) {
        // The item form catches this and stays open.
        await vault.updateItem(id, data);
        return;
      }
      // Repo failures must propagate so the edit form keeps its draft and stays
      // open; ItemFormModal logs the error.
      await itemRepo.update(id, data);
      await refresh();
    },
    [unlocked, vault, refresh],
  );

  const remove = useCallback(
    async (id: number) => {
      if (unlocked) {
        // The edit modal catches this and stays open.
        await vault.deleteItem(id);
        return;
      }
      // Same strict path: a failed delete must not close the modal as if it had
      // succeeded; useItemEditing logs the error.
      await itemRepo.delete(id);
      await refresh();
    },
    [unlocked, vault, refresh],
  );

  // `removeMany` is called by `useSelectMode`, which refreshes afterwards.
  const removeMany = useCallback(
    async (ids: number[]) => {
      if (unlocked) {
        await runSafelyAsync(vault.deleteMany(ids), ERROR_SCOPE.saveLockedList);
        return;
      }
      await itemRepo.deleteMany(ids);
    },
    [unlocked, vault],
  );

  const toggle = useCallback(
    async (id: number) => {
      if (unlocked) {
        await runSafelyAsync(vault.toggleItem(id), ERROR_SCOPE.saveLockedList);
        return;
      }
      await runRepo(itemRepo.toggle(id), ERROR_SCOPE.toggleItem);
    },
    [unlocked, vault, runRepo],
  );

  const setAllChecked = useCallback(
    async (checked: boolean) => {
      if (unlocked) {
        await runSafelyAsync(vault.setAllChecked(checked), ERROR_SCOPE.saveLockedList);
        return;
      }
      await runRepo(
        itemRepo.setAllChecked(listId, checked),
        checked ? ERROR_SCOPE.completeAllItems : ERROR_SCOPE.uncompleteAllItems,
      );
    },
    [unlocked, vault, runRepo, listId],
  );

  const deleteCompleted = useCallback(
    async () => {
      if (unlocked) {
        await runSafelyAsync(vault.deleteCompleted(), ERROR_SCOPE.saveLockedList);
        return;
      }
      await runRepo(itemRepo.deleteCompleted(listId), ERROR_SCOPE.clearCompletedItems);
    },
    [unlocked, vault, runRepo, listId],
  );

  const reorder = useCallback(
    async (orderedIds: number[]) => {
      if (unlocked) {
        await runSafelyAsync(vault.reorder(orderedIds), ERROR_SCOPE.saveLockedList);
        return;
      }
      await runRepo(itemRepo.reorder(listId, orderedIds), ERROR_SCOPE.reorderItems);
    },
    [unlocked, vault, runRepo, listId],
  );

  return { unlocked, items, add, update, remove, removeMany, toggle, setAllChecked, deleteCompleted, reorder };
}
