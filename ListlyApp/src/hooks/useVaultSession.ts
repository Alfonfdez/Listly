import { useCallback } from 'react';
import { dbTimestamp } from '../utils/formatters';
import { DuplicateItemNameError } from '../constants/domainErrors';
import { uniqueNormalizedNames } from '../utils/validation';
import { ERROR_SCOPE, logError } from '../utils/errors';
import { isOn } from '../utils/flags';
import { itemPhotoRepo } from '../database';
import type { UnlockedItems, VaultItemRecord } from '../database/repositories/vaultRepo';
import {
  addVaultItem,
  releasedVaultPhotos,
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

  const assertUniqueName = useCallback((current: UnlockedItems, name: string, excludeId?: number) => {
    const existing = uniqueNormalizedNames(
      current.filter(item => item.id !== excludeId).map(item => item.name),
    );
    if (existing.has(name.trim().toLowerCase())) throw new DuplicateItemNameError();
  }, []);

  const addItem = useCallback(
    async (data: VaultItemData) => {
      const current = readItems();
      assertUniqueName(current, data.name);
      const stamp = dbTimestamp();
      const { items: next, item } = addVaultItem(current, listId, data, stamp);
      await persist(next);
      return item;
    },
    [listId, readItems, persist, assertUniqueName],
  );

  const updateItem = useCallback(
    async (id: number, data: VaultItemUpdate) => {
      await mutate(current => {
        if (data.name !== undefined) assertUniqueName(current, data.name, id);
        return updateVaultItem(current, id, data, dbTimestamp());
      });
    },
    [mutate, assertUniqueName],
  );

  const releasePhotos = useCallback(async (
    removed: readonly VaultItemRecord[],
    remaining: readonly VaultItemRecord[],
  ) => {
    const uris = releasedVaultPhotos(removed, remaining);
    if (uris.length === 0) return;
    try {
      await itemPhotoRepo.deletePhotosIfUnreferenced(uris);
    } catch (error) {
      // The vault row is already deleted; a cleanup failure must not undo it.
      logError(ERROR_SCOPE.deletePhotos, error);
    }
  }, []);

  const deleteMatching = useCallback(async (
    shouldRemove: (item: VaultItemRecord) => boolean,
    nextOf: (current: UnlockedItems) => UnlockedItems,
  ) => {
    const current = readItems();
    const removed = current.filter(shouldRemove);
    const next = nextOf(current);
    await persist(next);
    await releasePhotos(removed, next);
  }, [readItems, persist, releasePhotos]);

  const deleteItem = useCallback(
    async (id: number) => {
      await deleteMatching(
        item => item.id === id,
        current => removeVaultItem(current, id),
      );
    },
    [deleteMatching],
  );

  const deleteMany = useCallback(
    async (ids: number[]) => {
      await deleteMatching(
        item => ids.includes(item.id),
        current => removeVaultItems(current, ids),
      );
    },
    [deleteMatching],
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
      await deleteMatching(
        item => isOn(item.checked),
        removeCompletedVaultItems,
      );
    },
    [deleteMatching],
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
