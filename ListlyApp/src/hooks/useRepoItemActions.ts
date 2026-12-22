import { useCallback } from 'react';
import { itemRepo } from '../database';
import { runSafelyAsync, ERROR_SCOPE } from '../utils/errors';
import type { ItemDraft, ItemUpdate } from './useItemStore';

interface Options {
  listId: number;
  refresh: () => Promise<boolean>;
}

/** Repository-backed item mutations for an unlocked (plaintext) list. */
export function useRepoItemActions({ listId, refresh }: Options) {
  const runRepo = useCallback(
    async (action: Promise<unknown>, scope: Parameters<typeof runSafelyAsync>[1]) => {
      await runSafelyAsync(action, scope);
      await refresh();
    },
    [refresh],
  );

  const add = useCallback(
    async (data: ItemDraft) => {
      const created = await itemRepo.create({ list_id: listId, checked: 0, ...data });
      await refresh();
      return created;
    },
    [listId, refresh],
  );

  const update = useCallback(
    async (id: number, data: ItemUpdate) => {
      // Repo failures must propagate so the edit form keeps its draft and stays
      // open; ItemFormModal logs the error.
      await itemRepo.update(id, data);
      await refresh();
    },
    [refresh],
  );

  const remove = useCallback(
    async (id: number) => {
      // Same strict path: a failed delete must not close the modal as if it had
      // succeeded; useItemEditing logs the error.
      await itemRepo.delete(id);
      await refresh();
    },
    [refresh],
  );

  // `removeMany` is called by `useSelectMode`, which refreshes afterwards.
  const removeMany = useCallback(async (ids: number[]) => {
    await itemRepo.deleteMany(ids);
  }, []);

  const toggle = useCallback(
    async (id: number) => {
      await runRepo(itemRepo.toggle(id), ERROR_SCOPE.toggleItem);
    },
    [runRepo],
  );

  const setAllChecked = useCallback(
    async (checked: boolean) => {
      await runRepo(
        itemRepo.setAllChecked(listId, checked),
        checked ? ERROR_SCOPE.completeAllItems : ERROR_SCOPE.uncompleteAllItems,
      );
    },
    [runRepo, listId],
  );

  const deleteCompleted = useCallback(
    async () => {
      await runRepo(itemRepo.deleteCompleted(listId), ERROR_SCOPE.clearCompletedItems);
    },
    [runRepo, listId],
  );

  const reorder = useCallback(
    async (orderedIds: number[]) => {
      await runRepo(itemRepo.reorder(listId, orderedIds), ERROR_SCOPE.reorderItems);
    },
    [runRepo, listId],
  );

  return { add, update, remove, removeMany, toggle, setAllChecked, deleteCompleted, reorder };
}
