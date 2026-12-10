import { useCallback, useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import { useApp } from '../../context/AppContext';
import { useConfig } from '../../context/ConfigContext';
import { useLabels } from '../../hooks/useLabels';
import { CONFIRM_ACTIONS, DESTRUCTIVE_CONFIRMATION, type ConfirmAction } from '../../constants/types';
import { ShareResult } from '../../constants/shareResult';
import { isAndroidPlatform } from '../../utils/platform';
import { logError, ERROR_SCOPE, BackupFileTooLargeError, BackupTooLargeError } from '../../utils/errors';
import { clearDataKeepSettings, resetDatabase } from '../../database/database';
import { BackupValidationError, exportBackup, importBackup } from '../../database/backupService';
import { pickBackupFile, saveBackupFile, saveBackupToDownloads } from '../../utils/backupIO';
import ScreenShell from '../../components/ScreenShell';
import ConfirmModal from '../../components/ConfirmModal';
import ConfirmWithTextModal from '../../components/settings/ConfirmWithTextModal';
import SettingsSection from '../../components/settings/SettingsSection';
import SettingsRow from '../../components/settings/SettingsRow';
import { settingsStyles } from '../../components/settings/settingsStyles';
import { ICONS } from '../../constants/icons';

export default function DataScreen() {
  const { activeColors: c, reload } = useConfig();
  const { refresh, clearListItemsCache } = useApp();
  const labels = useLabels();

  const [pendingImport, setPendingImport] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [typedDeleteAllVisible, setTypedDeleteAllVisible] = useState(false);
  const [typedResetVisible, setTypedResetVisible] = useState(false);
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

  const isTooLarge = useCallback(
    (error: unknown): boolean =>
      error instanceof BackupFileTooLargeError
      || (error instanceof BackupValidationError && error.code === 'too_large'),
    [],
  );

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
  }, [isTooLarge, labels]);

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
          error.code === 'newer_version'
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
  }, [pendingImport, busy, refresh, reload, clearListItemsCache, isTooLarge, labels]);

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
      setTypedDeleteAllVisible(false);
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
      setTypedResetVisible(false);
      setBusy(false);
    }
  }, [busy, refresh, reload, clearListItemsCache, labels]);

  const confirmContent =
    confirmAction === CONFIRM_ACTIONS.import
      ? {
        title: labels.settings_import_confirm_title,
        message: labels.settings_import_confirm_message,
        confirmLabel: labels.settings_import_action,
        destructive: false,
        onConfirm: () => void runImport(),
      }
      : confirmAction === CONFIRM_ACTIONS.deleteAll
        ? {
          title: labels.settings_delete_all_confirm_title,
          message: labels.settings_delete_all_confirm_message,
          confirmLabel: labels.settings_delete_confirm,
          destructive: true,
          onConfirm: () => {
            setConfirmAction(null);
            setTypedDeleteAllVisible(true);
          },
        }
        : confirmAction === CONFIRM_ACTIONS.reset
          ? {
            title: labels.settings_factory_reset_confirm_title,
            message: labels.settings_factory_reset_confirm_message,
            confirmLabel: labels.settings_delete_confirm,
            destructive: true,
            onConfirm: () => {
              setConfirmAction(null);
              setTypedResetVisible(true);
            },
          }
          : null;

  return (
    <ScreenShell>
      <ScrollView style={settingsStyles.container} contentContainerStyle={settingsStyles.content}>
        <SettingsSection title={labels.settings_data} card={false}>
          <SettingsRow
            label={labels.settings_export_data}
            icon={ICONS.share}
            onPress={() => void handleExport()}
          />
          <SettingsRow
            label={labels.settings_import_data}
            icon={ICONS.download}
            onPress={() => void handleImport()}
          />
          <SettingsRow
            label={labels.settings_delete_all}
            description={labels.settings_delete_all_description}
            icon={ICONS.delete}
            iconColor={c.red}
            labelColor={c.red}
            showChevron={false}
            onPress={() => setConfirmAction(CONFIRM_ACTIONS.deleteAll)}
          />
          <SettingsRow
            label={labels.settings_factory_reset}
            description={labels.settings_factory_reset_description}
            icon={ICONS.refresh}
            iconColor={c.red}
            labelColor={c.red}
            showChevron={false}
            onPress={() => setConfirmAction(CONFIRM_ACTIONS.reset)}
          />
        </SettingsSection>
      </ScrollView>

      {confirmAction !== null ? (
        <ConfirmModal
          visible
          title={confirmContent?.title ?? ''}
          message={confirmContent?.message}
          cancelLabel={labels.common_cancel}
          confirmLabel={confirmContent?.confirmLabel ?? ''}
          destructive={confirmContent?.destructive}
          busy={busy}
          onCancel={() => {
            setConfirmAction(null);
            setPendingImport(null);
          }}
          onConfirm={() => confirmContent?.onConfirm()}
        />
      ) : null}

      {typedDeleteAllVisible ? (
        <ConfirmWithTextModal
          visible
          title={labels.settings_delete_all_confirm_title}
          message={labels.settings_delete_all_confirm_message}
          hint={labels.settings_factory_reset_confirm_hint(DESTRUCTIVE_CONFIRMATION)}
          confirmationText={DESTRUCTIVE_CONFIRMATION}
          cancelLabel={labels.common_cancel}
          confirmLabel={labels.settings_delete_confirm}
          busy={busy}
          onCancel={() => setTypedDeleteAllVisible(false)}
          onConfirm={() => void runDeleteAll()}
        />
      ) : null}

      {typedResetVisible ? (
        <ConfirmWithTextModal
          visible
          title={labels.settings_factory_reset_confirm_title}
          message={labels.settings_factory_reset_confirm_message}
          hint={labels.settings_factory_reset_confirm_hint(DESTRUCTIVE_CONFIRMATION)}
          confirmationText={DESTRUCTIVE_CONFIRMATION}
          cancelLabel={labels.common_cancel}
          confirmLabel={labels.settings_delete_confirm}
          busy={busy}
          onCancel={() => setTypedResetVisible(false)}
          onConfirm={() => void runFactoryReset()}
        />
      ) : null}
    </ScreenShell>
  );
}
