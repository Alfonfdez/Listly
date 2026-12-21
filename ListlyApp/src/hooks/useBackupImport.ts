import { useCallback, useRef, useState } from 'react';
import type { Translations } from '../i18n/en';
import { logError, ERROR_SCOPE } from '../utils/errors';
import { importBackup } from '../database/backupService';
import { pickBackupFile } from '../utils/backupIO';
import {
  importPickFailureAlert,
  importRunFailureAlert,
  importSuccessAlert,
  showAlert,
} from './dataActionFeedback';

interface Options {
  labels: Translations;
  busy: boolean;
  setBusy: (busy: boolean) => void;
  refresh: () => Promise<boolean>;
  reload: () => Promise<boolean>;
  clearListItemsCache: () => void;
  openImportConfirm: () => void;
  closeConfirm: () => void;
}

/** Backup import workflow: file picking, confirmation handoff and import execution. */
export function useBackupImport({
  labels,
  busy,
  setBusy,
  refresh,
  reload,
  clearListItemsCache,
  openImportConfirm,
  closeConfirm,
}: Options) {
  const [pendingImport, setPendingImport] = useState<string | null>(null);
  // Blocks a second confirm landing in the same tick before `busy` renders.
  const runningRef = useRef(false);

  const handleImport = useCallback(async () => {
    try {
      const json = await pickBackupFile();
      if (!json) return;
      setPendingImport(json);
      openImportConfirm();
    } catch (error) {
      const failure = importPickFailureAlert(error, labels);
      if (failure.shouldLog) logError(ERROR_SCOPE.importBackup, error);
      showAlert(failure);
    }
  }, [labels, openImportConfirm]);

  const runImport = useCallback(async () => {
    if (!pendingImport || busy || runningRef.current) return;
    runningRef.current = true;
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
      runningRef.current = false;
      setPendingImport(null);
      closeConfirm();
      setBusy(false);
    }
  }, [pendingImport, busy, refresh, reload, clearListItemsCache, labels, setBusy, closeConfirm]);

  const clearPendingImport = useCallback(() => setPendingImport(null), []);

  return { handleImport, runImport, clearPendingImport };
}
