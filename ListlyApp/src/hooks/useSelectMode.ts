import { useState, useCallback } from 'react';
import { toggleInSet } from '../utils/set';
import { logError, ERROR_SCOPE } from '../utils/errors';

interface Options {
  deleteMany: (ids: number[]) => Promise<void>;
  /** Runs after a successful delete; its result is ignored. */
  afterDelete?: () => void | Promise<unknown>;
}

export function useSelectMode({ deleteMany, afterDelete }: Options) {
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<number>>(new Set());
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);

  const toggleSelectMode = useCallback(() => {
    setSelectMode(prev => {
      if (prev) setSelectedIds(new Set());
      return !prev;
    });
  }, []);

  const toggleItem = useCallback((id: number) => {
    setSelectedIds(prev => toggleInSet(prev, id));
  }, []);

  const allSelected = useCallback(
    (ids: readonly number[]) => ids.length > 0 && ids.every(id => selectedIds.has(id)),
    [selectedIds],
  );

  const setSelection = useCallback((ids: readonly number[]) => {
    setSelectedIds(new Set(ids));
  }, []);

  const toggleSelectAll = useCallback((ids: readonly number[]) => {
    setSelectedIds(prev => (
      ids.length > 0 && ids.every(id => prev.has(id)) ? new Set() : new Set(ids)
    ));
  }, []);

  const exitSelectMode = useCallback(() => {
    setSelectedIds(new Set());
    setSelectMode(false);
  }, []);

  const closeDeleteConfirm = useCallback(() => setDeleteConfirmVisible(false), []);

  const confirmDelete = useCallback(async () => {
    setDeleteConfirmVisible(false);
    try {
      await deleteMany([...selectedIds]);
      exitSelectMode();
      await afterDelete?.();
    } catch (error) {
      logError(ERROR_SCOPE.deleteSelectedItems, error);
      exitSelectMode();
    }
  }, [selectedIds, deleteMany, afterDelete, exitSelectMode]);

  return {
    selectMode,
    selectedIds,
    deleteConfirmVisible,
    toggleSelectMode,
    toggleItem,
    allSelected,
    setSelection,
    toggleSelectAll,
    exitSelectMode,
    openDeleteConfirm: useCallback(() => setDeleteConfirmVisible(true), []),
    closeDeleteConfirm,
    confirmDelete,
  };
}
