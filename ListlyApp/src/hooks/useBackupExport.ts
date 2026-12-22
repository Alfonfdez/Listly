import { useCallback } from 'react';
import { Alert } from 'react-native';
import type { Translations } from '../i18n/en';
import { useBusyGuard } from './useBusyGuard';
import { ShareResult } from '../constants/shareResult';
import { isAndroidPlatform } from '../utils/platform';
import { logError, ERROR_SCOPE } from '../utils/errors';
import { exportBackup } from '../database/backupService';
import { saveBackupFile, saveBackupToDownloads } from '../utils/backupIO';
import {
  exportDownloadedAlert,
  exportErrorAlert,
  exportFailureAlert,
  exportSuccessAlert,
  showAlert,
} from './dataActionFeedback';

interface Options {
  labels: Translations;
}

/** Backup export workflow (share sheet or Android Downloads). */
export function useBackupExport({ labels }: Options) {
  const { run } = useBusyGuard();
  const runShareFlow = useCallback(
    async (json: string) => {
      const result = await saveBackupFile(json);
      if (result === ShareResult.SAVED) showAlert(exportSuccessAlert(labels));
    },
    [labels],
  );

  const handleExport = useCallback(async () => {
    await run(async () => {
      try {
        const json = await exportBackup();
        if (isAndroidPlatform()) {
          const savedToDownloads = await saveBackupToDownloads(json);
          if (!savedToDownloads) {
            await runShareFlow(json);
            return;
          }
          const downloaded = exportDownloadedAlert(labels, () => {
            void run(async () => {
              try {
                await runShareFlow(json);
              } catch (error) {
                logError(ERROR_SCOPE.exportBackup, error);
                showAlert(exportErrorAlert(labels));
              }
            });
          });
          Alert.alert(downloaded.title, downloaded.message, downloaded.buttons);
          return;
        }
        await runShareFlow(json);
      } catch (error) {
        const failure = exportFailureAlert(error, labels);
        if (failure.shouldLog) logError(ERROR_SCOPE.exportBackup, error);
        showAlert(failure);
      }
    });
  }, [labels, runShareFlow, run]);

  return { handleExport };
}
