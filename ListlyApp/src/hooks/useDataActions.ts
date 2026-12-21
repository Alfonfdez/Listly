import { useCallback, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from './useLabels';
import { CONFIRM_ACTIONS, type ConfirmAction } from '../constants/types';
import {
  deleteAllConfirmConfig,
  factoryResetConfirmConfig,
  importConfirmConfig,
  typedConfirmConfig,
  type ConfirmConfig,
  type TypedAction,
  type TypedConfirmConfig,
} from './dataActionFeedback';
import { useBackupExport } from './useBackupExport';
import { useBackupImport } from './useBackupImport';
import { useDataResetActions } from './useDataResetActions';

/**
 * Data screen workflows: export/import, delete-all, factory reset and their
 * confirmation modal state. The screen only renders the rows and modals.
 */
export function useDataActions() {
  const { reload } = useConfig();
  const { refresh, clearListItemsCache } = useApp();
  const labels = useLabels();
  const { handleExport } = useBackupExport({ labels });
  const {
    runDeleteAll: runResetDeleteAll,
    runFactoryReset: runResetFactoryReset,
  } = useDataResetActions({ refresh, reload, clearListItemsCache, labels });

  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [typedAction, setTypedAction] = useState<TypedAction | null>(null);
  const [busy, setBusy] = useState(false);
  // Shared by reset actions and import so a same-tick confirm cannot start two
  // workflows before the `busy` state renders.
  const busyRef = useRef(false);
  const setBusyState = useCallback((next: boolean) => {
    busyRef.current = next;
    setBusy(next);
  }, []);

  const closeConfirm = useCallback(() => setConfirmAction(null), []);
  const openImportConfirm = useCallback(() => setConfirmAction(CONFIRM_ACTIONS.import), []);

  const { handleImport, runImport, clearPendingImport } = useBackupImport({
    labels,
    busy,
    setBusy: setBusyState,
    refresh,
    reload,
    clearListItemsCache,
    openImportConfirm,
    closeConfirm,
  });

  const runDeleteAll = useCallback(async () => {
    if (busyRef.current) return;
    setBusyState(true);
    try {
      await runResetDeleteAll();
    } finally {
      closeConfirm();
      setTypedAction(null);
      setBusyState(false);
    }
  }, [runResetDeleteAll, closeConfirm, setBusyState]);

  const runFactoryReset = useCallback(async () => {
    if (busyRef.current) return;
    setBusyState(true);
    try {
      await runResetFactoryReset();
    } finally {
      setTypedAction(null);
      setBusyState(false);
    }
  }, [runResetFactoryReset, setBusyState]);

  const cancelConfirm = useCallback(() => {
    closeConfirm();
    clearPendingImport();
  }, [closeConfirm, clearPendingImport]);

  const openConfirm = useCallback((action: ConfirmAction) => {
    setConfirmAction(action);
  }, []);

  const confirm = useMemo<ConfirmConfig | null>(() => {
    if (confirmAction === null) return null;
    switch (confirmAction) {
      case CONFIRM_ACTIONS.import:
        return importConfirmConfig(labels, busy, cancelConfirm, () => {
          void runImport();
        });
      case CONFIRM_ACTIONS.deleteAll:
        return deleteAllConfirmConfig(labels, busy, cancelConfirm, () => {
          setConfirmAction(null);
          setTypedAction(CONFIRM_ACTIONS.deleteAll);
        });
      case CONFIRM_ACTIONS.reset:
        return factoryResetConfirmConfig(labels, busy, cancelConfirm, () => {
          setConfirmAction(null);
          setTypedAction(CONFIRM_ACTIONS.reset);
        });
    }
  }, [confirmAction, labels, busy, cancelConfirm, runImport]);

  const typedConfirm = useMemo<TypedConfirmConfig | null>(() => {
    if (typedAction === null) return null;
    return typedConfirmConfig(
      typedAction,
      labels,
      busy,
      () => setTypedAction(null),
      () => {
        void runDeleteAll();
      },
      () => {
        void runFactoryReset();
      },
    );
  }, [typedAction, labels, busy, runDeleteAll, runFactoryReset]);

  return { busy, handleExport, handleImport, openConfirm, confirm, typedConfirm };
}
