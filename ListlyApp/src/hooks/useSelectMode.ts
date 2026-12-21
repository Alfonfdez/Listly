import { useRef, useState, useCallback } from 'react';
import { useSelectionSet } from './useSelectionSet';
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
  // Blocks a second confirm landing in the same tick before the modal closes.
  const confirmingRef = useRef(false);

  const closeDeleteConfirm = useCallback(() => setDeleteConfirmVisible(false), []);

  const confirmDelete = useCallback(async () => {
    if (confirmingRef.current) return;
    confirmingRef.current = true;
    setDeleteConfirmVisible(false);
    try {
      await deleteMany([...selectedIds]);
      exitSelectMode();
      await afterDelete?.();
    } catch (error) {
      logError(ERROR_SCOPE.deleteSelectedItems, error);
      exitSelectMode();
    } finally {
      confirmingRef.current = false;
    }
  }, [selectedIds, deleteMany, afterDelete, exitSelectMode]);

  return {
    ...selection,
    deleteConfirmVisible,
    openDeleteConfirm: useCallback(() => setDeleteConfirmVisible(true), []),
    closeDeleteConfirm,
    confirmDelete,
  };
}
