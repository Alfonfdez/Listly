import { useCallback, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from './useLabels';
import { CONFIRM_ACTIONS, type ConfirmAction } from '../constants/types';
import { logError, ERROR_SCOPE } from '../utils/errors';
import { importBackup } from '../database/backupService';
import { pickBackupFile } from '../utils/backupIO';
import {
  deleteAllConfirmConfig,
  factoryResetConfirmConfig,
  importConfirmConfig,
  importPickFailureAlert,
  importRunFailureAlert,
  importSuccessAlert,
  showAlert,
  typedConfirmConfig,
  type ConfirmConfig,
  type TypedAction,
  type TypedConfirmConfig,
} from './dataActionFeedback';
import { useBackupExport } from './useBackupExport';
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

  const [pendingImport, setPendingImport] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [typedAction, setTypedAction] = useState<TypedAction | null>(null);
  const [busy, setBusy] = useState(false);

  const handleImport = useCallback(async () => {
    try {
      const json = await pickBackupFile();
      if (!json) return;
      setPendingImport(json);
      setConfirmAction(CONFIRM_ACTIONS.import);
    } catch (error) {
      const failure = importPickFailureAlert(error, labels);
      if (failure.shouldLog) logError(ERROR_SCOPE.importBackup, error);
      showAlert(failure);
    }
  }, [labels]);

  const runImport = useCallback(async () => {
    if (!pendingImport || busy) return;
    setBusy(true);
    try {
      const result = await importBackup(pendingImport);
      // A backup can reuse list ids from the current install: drop the cached
      // rows (and photos) before the refresh loads the imported data.
      clearListItemsCache();
      // The data is already applied: a failed reload must not be reported as a
      // failed import, or the user retries an import that actually landed.
      const refreshed = await refresh();
      const reloaded = await reload();
      showAlert(importSuccessAlert(labels, refreshed, reloaded, result.missingPhotos));
    } catch (error) {
      const failure = importRunFailureAlert(error, labels);
      if (failure.shouldLog) logError(ERROR_SCOPE.importBackup, error);
      showAlert(failure);
    } finally {
      setPendingImport(null);
      setConfirmAction(null);
      setBusy(false);
    }
  }, [pendingImport, busy, refresh, reload, clearListItemsCache, labels]);

  const runDeleteAll = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    try {
      await runResetDeleteAll();
    } finally {
      setConfirmAction(null);
      setTypedAction(null);
      setBusy(false);
    }
  }, [busy, runResetDeleteAll]);

  const runFactoryReset = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    try {
      await runResetFactoryReset();
    } finally {
      setTypedAction(null);
      setBusy(false);
    }
  }, [busy, runResetFactoryReset]);

  const cancelConfirm = useCallback(() => {
    setConfirmAction(null);
    setPendingImport(null);
  }, []);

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
