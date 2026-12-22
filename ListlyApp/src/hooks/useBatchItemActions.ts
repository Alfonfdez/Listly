import { useCallback, useState } from 'react';
import { useBusyGuard } from './useBusyGuard';

interface Options {
  setAllChecked: (checked: boolean) => Promise<void>;
  deleteCompleted: () => Promise<void>;
}

export function useBatchItemActions({ setAllChecked, deleteCompleted }: Options) {
  const [clearCompletedVisible, setClearCompletedVisible] = useState(false);
  const { run } = useBusyGuard();

  const completeAll = useCallback(() => setAllChecked(true), [setAllChecked]);
  const uncompleteAll = useCallback(() => setAllChecked(false), [setAllChecked]);
  const clearCompleted = useCallback(async () => {
    await run(async () => {
      setClearCompletedVisible(false);
      await deleteCompleted();
    });
  }, [deleteCompleted, run]);

  return {
    clearCompletedVisible,
    openClearCompleted: () => setClearCompletedVisible(true),
    closeClearCompleted: () => setClearCompletedVisible(false),
    completeAll,
    uncompleteAll,
    clearCompleted,
  };
}
