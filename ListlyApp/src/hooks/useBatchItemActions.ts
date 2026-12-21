import { useCallback, useRef, useState } from 'react';

interface Options {
  setAllChecked: (checked: boolean) => Promise<void>;
  deleteCompleted: () => Promise<void>;
}

export function useBatchItemActions({ setAllChecked, deleteCompleted }: Options) {
  const [clearCompletedVisible, setClearCompletedVisible] = useState(false);
  // Blocks a second confirm landing in the same tick before the modal closes.
  const clearingRef = useRef(false);

  const completeAll = useCallback(() => setAllChecked(true), [setAllChecked]);
  const uncompleteAll = useCallback(() => setAllChecked(false), [setAllChecked]);
  const clearCompleted = useCallback(async () => {
    if (clearingRef.current) return;
    clearingRef.current = true;
    setClearCompletedVisible(false);
    try {
      await deleteCompleted();
    } finally {
      clearingRef.current = false;
    }
  }, [deleteCompleted]);

  return {
    clearCompletedVisible,
    openClearCompleted: () => setClearCompletedVisible(true),
    closeClearCompleted: () => setClearCompletedVisible(false),
    completeAll,
    uncompleteAll,
    clearCompleted,
  };
}
