import { useCallback, useState } from 'react';
import { allInSet, toggleInSet, toggleSelectionSet } from '../utils/set';
import { reconcileSelectedIds } from '../utils/selectionReconcile';

/**
 * Single-key selection state shared by the list and photo screens: the select
 * mode flag, the selected keys, the select-all helpers and the reconciliation
 * used when a filter hides part of the selection. Keys can be numbers
 * (rows/lists) or strings (photo references).
 */
export function useSelectionSet<T>() {
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<T>>(() => new Set<T>());

  const toggleSelectMode = useCallback(() => {
    setSelectMode(previous => !previous);
    setSelectedIds(new Set<T>());
  }, []);

  const toggleItem = useCallback((id: T) => {
    setSelectedIds(previous => toggleInSet(previous, id));
  }, []);

  const setSelection = useCallback((ids: readonly T[]) => {
    setSelectedIds(new Set<T>(ids));
  }, []);

  const allSelected = useCallback(
    (ids: readonly T[]) => allInSet(selectedIds, ids),
    [selectedIds],
  );

  const toggleSelectAll = useCallback((ids: readonly T[]) => {
    setSelectedIds(previous => toggleSelectionSet(previous, ids));
  }, []);

  /** Drops the selected keys that are no longer visible (search/filter). */
  const reconcileSelection = useCallback((visibleIds: readonly T[]) => {
    setSelectedIds(previous => reconcileSelectedIds(previous, visibleIds));
  }, []);

  const exitSelectMode = useCallback(() => {
    setSelectedIds(new Set<T>());
    setSelectMode(false);
  }, []);

  return {
    selectMode,
    selectedIds,
    toggleSelectMode,
    toggleItem,
    setSelection,
    allSelected,
    toggleSelectAll,
    reconcileSelection,
    exitSelectMode,
  };
}
