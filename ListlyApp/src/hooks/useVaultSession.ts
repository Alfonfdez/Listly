import { useCallback } from 'react';
import { dbTimestamp } from '../utils/formatters';
import {
  addVaultItem,
  removeCompletedVaultItems,
  removeVaultItem,
  removeVaultItems,
  reorderVaultItems,
  setVaultAllChecked,
  toggleVaultItem,
  updateVaultItem,
  type VaultItemData,
  type VaultItemUpdate,
} from '../utils/vaultItems';
import { useVaultPersistence } from './useVaultPersistence';

export function useVaultSession(listId: number) {
  const {
    unlocked,
    items,
    wrongPassphrase,
    unlock,
    relock,
    removeLock,
    changePassphrase,
    mutate,
    readItems,
    persist,
  } = useVaultPersistence(listId);

  const addItem = useCallback(
    async (data: VaultItemData) => {
      const stamp = dbTimestamp();
      const { items: next, item } = addVaultItem(readItems(), listId, data, stamp);
      await persist(next);
      return item;
    },
    [listId, readItems, persist],
  );

  const updateItem = useCallback(
    async (id: number, data: VaultItemUpdate) => {
      await mutate(current => updateVaultItem(current, id, data, dbTimestamp()));
    },
    [mutate],
  );

  const deleteItem = useCallback(
    async (id: number) => {
      await mutate(current => removeVaultItem(current, id));
    },
    [mutate],
  );

  const deleteMany = useCallback(
    async (ids: number[]) => {
      await mutate(current => removeVaultItems(current, ids));
    },
    [mutate],
  );

  const toggleItem = useCallback(
    async (id: number) => {
      await mutate(current => toggleVaultItem(current, id, dbTimestamp()));
    },
    [mutate],
  );

  const setAllChecked = useCallback(
    async (checked: boolean) => {
      await mutate(current => setVaultAllChecked(current, checked, dbTimestamp()));
    },
    [mutate],
  );

  const deleteCompleted = useCallback(
    async () => {
      await mutate(current => removeCompletedVaultItems(current));
    },
    [mutate],
  );

  const reorder = useCallback(
    async (orderedIds: number[]) => {
      const stamp = dbTimestamp();
      await mutate(current => reorderVaultItems(current, orderedIds, stamp));
    },
    [mutate],
  );

  return {
    unlocked,
    items,
    wrongPassphrase,
    unlock,
    relock,
    removeLock,
    changePassphrase,
    addItem,
    updateItem,
    deleteItem,
    deleteMany,
    toggleItem,
    setAllChecked,
    deleteCompleted,
    reorder,
  };
}
