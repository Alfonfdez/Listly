import { useCallback, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from './useLabels';
import { CONFIRM_ACTIONS, DESTRUCTIVE_CONFIRMATION, type ConfirmAction } from '../constants/types';
import { ShareResult } from '../constants/shareResult';
import { isAndroidPlatform } from '../utils/platform';
import { logError, ERROR_SCOPE, BackupFileTooLargeError, BackupTooLargeError } from '../utils/errors';
import { clearDataKeepSettings, resetDatabase } from '../database/database';
import { BackupValidationError, exportBackup, importBackup } from '../database/backupService';
import { BACKUP_ERROR } from '../database/backup';
import { pickBackupFile, saveBackupFile, saveBackupToDownloads } from '../utils/backupIO';

type TypedAction = typeof CONFIRM_ACTIONS.deleteAll | typeof CONFIRM_ACTIONS.reset;

interface ConfirmConfig {
  title: string;
  message: string;
  cancelLabel: string;
  confirmLabel: string;
  destructive: boolean;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

interface TypedConfirmConfig {
  title: string;
  message: string;
  hint: string;
  confirmationText: string;
  cancelLabel: string;
  confirmLabel: string;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

function isTooLarge(error: unknown): boolean {
  return error instanceof BackupFileTooLargeError
    || (error instanceof BackupValidationError && error.code === BACKUP_ERROR.tooLarge);
}

/**
 * Data screen workflows: export/import, delete-all, factory reset and their
 * confirmation modal state. The screen only renders the rows and modals.
 */
export function useDataActions() {
  const { reload } = useConfig();
  const { refresh, clearListItemsCache } = useApp();
  const labels = useLabels();

  const [pendingImport, setPendingImport] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [typedAction, setTypedAction] = useState<TypedAction | null>(null);
  const [busy, setBusy] = useState(false);

  const runShareFlow = useCallback(
    async (json: string) => {
      const result = await saveBackupFile(json);
      if (result === ShareResult.SAVED) {
        Alert.alert(labels.settings_export_success_title, labels.settings_export_success_message);
      }
    },
    [labels],
  );

  const handleExport = useCallback(async () => {
    try {
      const json = await exportBackup();
      if (isAndroidPlatform()) {
        const savedToDownloads = await saveBackupToDownloads(json);
        if (!savedToDownloads) {
          await runShareFlow(json);
          return;
        }
        Alert.alert(labels.settings_export_downloaded_title, labels.settings_export_downloaded_message, [
          {
            text: labels.settings_export_share_action,
            onPress: () => {
              runShareFlow(json).catch((error) => {
                logError(ERROR_SCOPE.exportBackup, error);
                Alert.alert(labels.settings_export_error_title, labels.settings_export_error_message);
              });
            },
          },
          { text: labels.settings_export_done_action },
        ]);
        return;
      }
      await runShareFlow(json);
    } catch (error) {
      if (error instanceof BackupTooLargeError) {
        Alert.alert(labels.settings_export_too_large_title, labels.settings_export_too_large_message);
        return;
      }
      logError(ERROR_SCOPE.exportBackup, error);
      Alert.alert(labels.settings_export_error_title, labels.settings_export_error_message);
    }
  }, [labels, runShareFlow]);

  const handleImport = useCallback(async () => {
    try {
      const json = await pickBackupFile();
      if (!json) return;
      setPendingImport(json);
      setConfirmAction(CONFIRM_ACTIONS.import);
    } catch (error) {
      if (isTooLarge(error)) {
        Alert.alert(labels.settings_import_too_large_title, labels.settings_import_too_large_message);
        return;
      }
      logError(ERROR_SCOPE.importBackup, error);
      Alert.alert(labels.settings_import_error_title, labels.settings_import_error_message);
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
      if (refreshed === false || reloaded === false) {
        Alert.alert(labels.settings_refresh_error_title, labels.settings_refresh_error_message);
      } else if (result.missingPhotos > 0) {
        Alert.alert(
          labels.settings_import_success_title,
          labels.settings_import_photos_missing(result.missingPhotos),
        );
      } else {
        Alert.alert(labels.settings_import_success_title, labels.settings_import_success_message);
      }
    } catch (error) {
      if (isTooLarge(error)) {
        Alert.alert(labels.settings_import_too_large_title, labels.settings_import_too_large_message);
      } else if (error instanceof BackupValidationError) {
        const [title, message] =
          error.code === BACKUP_ERROR.newerVersion
            ? [labels.settings_import_newer_title, labels.settings_import_newer_message]
            : [labels.settings_import_invalid_title, labels.settings_import_invalid_message];
        Alert.alert(title, message);
      } else {
        logError(ERROR_SCOPE.importBackup, error);
        Alert.alert(labels.settings_import_error_title, labels.settings_import_error_message);
      }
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
      try {
        await clearDataKeepSettings();
      } catch (error) {
        // The wipe itself failed: nothing changed, so the data error is the truth.
        logError(ERROR_SCOPE.deleteAllData, error);
        Alert.alert(labels.settings_delete_all_error);
        return;
      }
      clearListItemsCache();
      // The rows are gone; a failed read only means the screen is stale.
      if ((await refresh()) === false) {
        Alert.alert(labels.settings_refresh_error_title, labels.settings_refresh_error_message);
      }
    } finally {
      setConfirmAction(null);
      setTypedAction(null);
      setBusy(false);
    }
  }, [busy, refresh, clearListItemsCache, labels]);

  const runFactoryReset = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    try {
      try {
        await resetDatabase();
      } catch (error) {
        logError(ERROR_SCOPE.factoryReset, error);
        Alert.alert(labels.settings_factory_reset_error);
        return;
      }
      clearListItemsCache();
      const refreshed = await refresh();
      const reloaded = await reload();
      if (refreshed === false || reloaded === false) {
        Alert.alert(labels.settings_refresh_error_title, labels.settings_refresh_error_message);
      }
    } finally {
      setTypedAction(null);
      setBusy(false);
    }
  }, [busy, refresh, reload, clearListItemsCache, labels]);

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
        return {
          title: labels.settings_import_confirm_title,
          message: labels.settings_import_confirm_message,
          cancelLabel: labels.common_cancel,
          confirmLabel: labels.settings_import_action,
          destructive: false,
          busy,
          onCancel: cancelConfirm,
          onConfirm: () => { void runImport(); },
        };
      case CONFIRM_ACTIONS.deleteAll:
        return {
          title: labels.settings_delete_all_confirm_title,
          message: labels.settings_delete_all_confirm_message,
          cancelLabel: labels.common_cancel,
          confirmLabel: labels.settings_delete_confirm,
          destructive: true,
          busy,
          onCancel: cancelConfirm,
          onConfirm: () => {
            setConfirmAction(null);
            setTypedAction(CONFIRM_ACTIONS.deleteAll);
          },
        };
      case CONFIRM_ACTIONS.reset:
        return {
          title: labels.settings_factory_reset_confirm_title,
          message: labels.settings_factory_reset_confirm_message,
          cancelLabel: labels.common_cancel,
          confirmLabel: labels.settings_delete_confirm,
          destructive: true,
          busy,
          onCancel: cancelConfirm,
          onConfirm: () => {
            setConfirmAction(null);
            setTypedAction(CONFIRM_ACTIONS.reset);
          },
        };
    }
  }, [confirmAction, labels, busy, cancelConfirm, runImport]);

  const typedConfirm = useMemo<TypedConfirmConfig | null>(() => {
    if (typedAction === null) return null;
    const hint = labels.settings_factory_reset_confirm_hint(DESTRUCTIVE_CONFIRMATION);
    const common = {
      hint,
      confirmationText: DESTRUCTIVE_CONFIRMATION,
      cancelLabel: labels.common_cancel,
      confirmLabel: labels.settings_delete_confirm,
      busy,
      onCancel: () => setTypedAction(null),
    };
    if (typedAction === CONFIRM_ACTIONS.deleteAll) {
      return {
        ...common,
        title: labels.settings_delete_all_confirm_title,
        message: labels.settings_delete_all_confirm_message,
        onConfirm: () => { void runDeleteAll(); },
      };
    }
    return {
      ...common,
      title: labels.settings_factory_reset_confirm_title,
      message: labels.settings_factory_reset_confirm_message,
      onConfirm: () => { void runFactoryReset(); },
    };
  }, [typedAction, labels, busy, runDeleteAll, runFactoryReset]);

  return { busy, handleExport, handleImport, openConfirm, confirm, typedConfirm };
}
