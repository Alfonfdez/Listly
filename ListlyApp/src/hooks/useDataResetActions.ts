import { useCallback } from 'react';
import type { Translations } from '../i18n/en';
import { clearDataKeepSettings, resetDatabase } from '../database/database';
import { logError, ERROR_SCOPE } from '../utils/errors';
import {
  deleteAllFailureAlert,
  factoryResetFailureAlert,
  refreshFailureAlert,
  showAlert,
} from './dataActionFeedback';

interface Options {
  refresh: () => Promise<boolean>;
  reload: () => Promise<boolean>;
  clearListItemsCache: () => void;
  labels: Translations;
}

/** Delete-all and factory-reset workflows; confirmation/busy state stays in the facade. */
export function useDataResetActions({ refresh, reload, clearListItemsCache, labels }: Options) {
  const runDeleteAll = useCallback(async () => {
    try {
      await clearDataKeepSettings();
    } catch (error) {
      // The wipe itself failed: nothing changed, so the data error is the truth.
      logError(ERROR_SCOPE.deleteAllData, error);
      showAlert(deleteAllFailureAlert(labels));
      return;
    }
    clearListItemsCache();
    // The rows are gone; a failed read only means the screen is stale.
    if ((await refresh()) === false) {
      showAlert(refreshFailureAlert(labels));
    }
  }, [refresh, clearListItemsCache, labels]);

  const runFactoryReset = useCallback(async () => {
    try {
      await resetDatabase();
    } catch (error) {
      logError(ERROR_SCOPE.factoryReset, error);
      showAlert(factoryResetFailureAlert(labels));
      return;
    }
    clearListItemsCache();
    const refreshed = await refresh();
    const reloaded = await reload();
    if (refreshed === false || reloaded === false) {
      showAlert(refreshFailureAlert(labels));
    }
  }, [refresh, reload, clearListItemsCache, labels]);

  return { runDeleteAll, runFactoryReset };
}
