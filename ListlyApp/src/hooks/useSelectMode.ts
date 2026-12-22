import { useState, useCallback } from 'react';
import { useSelectionSet } from './useSelectionSet';
import { useBusyGuard } from './useBusyGuard';
import { logError, ERROR_SCOPE } from '../utils/errors';

interface Options {
  deleteMany: (ids: number[]) => Promise<void>;
  /** Runs after a successful delete; its result is ignored. */
  afterDelete?: () => void | Promise<unknown>;
}

export function useSelectMode({ deleteMany, afterDelete }: Options) {
  const selection = useSelectionSet<number>();
  const { selectedIds, exitSelectMode } = selection;
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
  const { isBusy, run } = useBusyGuard();

  const closeDeleteConfirm = useCallback(() => setDeleteConfirmVisible(false), []);

  const confirmDelete = useCallback(async () => {
    if (isBusy()) return;
    setDeleteConfirmVisible(false);
    await run(async () => {
      try {
        await deleteMany([...selectedIds]);
        exitSelectMode();
        await afterDelete?.();
      } catch (error) {
        logError(ERROR_SCOPE.deleteSelectedItems, error);
        exitSelectMode();
      }
    });
  }, [selectedIds, deleteMany, afterDelete, exitSelectMode, isBusy, run]);

  return {
    ...selection,
    deleteConfirmVisible,
    openDeleteConfirm: useCallback(() => setDeleteConfirmVisible(true), []),
    closeDeleteConfirm,
    confirmDelete,
  };
}
