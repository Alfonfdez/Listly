import { Alert, type AlertButton } from 'react-native';
import type { Translations } from '../i18n/en';
import { CONFIRM_ACTIONS, DESTRUCTIVE_CONFIRMATION } from '../constants/types';
import { BackupFileTooLargeError, BackupTooLargeError } from '../utils/errors';
import { BACKUP_ERROR, BackupValidationError } from '../database/backupFormat';

export type TypedAction = typeof CONFIRM_ACTIONS.deleteAll | typeof CONFIRM_ACTIONS.reset;

export interface AlertDescriptor {
  title: string;
  message?: string;
}

export interface AlertWithLog extends AlertDescriptor {
  shouldLog: boolean;
}

export interface AlertButtonsDescriptor extends AlertDescriptor {
  message: string;
  buttons: AlertButton[];
}

export interface ConfirmConfig {
  title: string;
  message: string;
  cancelLabel: string;
  confirmLabel: string;
  destructive: boolean;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export interface TypedConfirmConfig {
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

export function showAlert(alert: AlertDescriptor): void {
  if (alert.message === undefined) Alert.alert(alert.title);
  else Alert.alert(alert.title, alert.message);
}

export function isTooLargeBackupError(error: unknown): boolean {
  return error instanceof BackupFileTooLargeError
    || (error instanceof BackupValidationError && error.code === BACKUP_ERROR.tooLarge);
}

export function exportSuccessAlert(labels: Translations): AlertDescriptor {
  return {
    title: labels.settings_export_success_title,
    message: labels.settings_export_success_message,
  };
}

export function exportErrorAlert(labels: Translations): AlertDescriptor {
  return {
    title: labels.settings_export_error_title,
    message: labels.settings_export_error_message,
  };
}

export function exportFailureAlert(error: unknown, labels: Translations): AlertWithLog {
  if (error instanceof BackupTooLargeError) {
    return {
      title: labels.settings_export_too_large_title,
      message: labels.settings_export_too_large_message,
      shouldLog: false,
    };
  }
  return { ...exportErrorAlert(labels), shouldLog: true };
}

export function exportDownloadedAlert(labels: Translations, onShare: () => void): AlertButtonsDescriptor {
  return {
    title: labels.settings_export_downloaded_title,
    message: labels.settings_export_downloaded_message,
    buttons: [
      { text: labels.settings_export_share_action, onPress: onShare },
      { text: labels.settings_export_done_action },
    ],
  };
}

export function importPickFailureAlert(error: unknown, labels: Translations): AlertWithLog {
  if (isTooLargeBackupError(error)) {
    return {
      title: labels.settings_import_too_large_title,
      message: labels.settings_import_too_large_message,
      shouldLog: false,
    };
  }
  return {
    title: labels.settings_import_error_title,
    message: labels.settings_import_error_message,
    shouldLog: true,
  };
}

export function importRunFailureAlert(error: unknown, labels: Translations): AlertWithLog {
  if (isTooLargeBackupError(error)) {
    return {
      title: labels.settings_import_too_large_title,
      message: labels.settings_import_too_large_message,
      shouldLog: false,
    };
  }
  if (error instanceof BackupValidationError) {
    return error.code === BACKUP_ERROR.newerVersion
      ? {
        title: labels.settings_import_newer_title,
        message: labels.settings_import_newer_message,
        shouldLog: false,
      }
      : {
        title: labels.settings_import_invalid_title,
        message: labels.settings_import_invalid_message,
        shouldLog: false,
      };
  }
  return {
    title: labels.settings_import_error_title,
    message: labels.settings_import_error_message,
    shouldLog: true,
  };
}

export function importSuccessAlert(
  labels: Translations,
  refreshed: boolean,
  reloaded: boolean,
  missingPhotos: number,
): AlertDescriptor {
  if (refreshed === false || reloaded === false) {
    return {
      title: labels.settings_refresh_error_title,
      message: labels.settings_refresh_error_message,
    };
  }
  if (missingPhotos > 0) {
    return {
      title: labels.settings_import_success_title,
      message: labels.settings_import_photos_missing(missingPhotos),
    };
  }
  return {
    title: labels.settings_import_success_title,
    message: labels.settings_import_success_message,
  };
}

export function refreshFailureAlert(labels: Translations): AlertDescriptor {
  return {
    title: labels.settings_refresh_error_title,
    message: labels.settings_refresh_error_message,
  };
}

export function deleteAllFailureAlert(labels: Translations): AlertDescriptor {
  return { title: labels.settings_delete_all_error };
}

export function factoryResetFailureAlert(labels: Translations): AlertDescriptor {
  return { title: labels.settings_factory_reset_error };
}

export function importConfirmConfig(
  labels: Translations,
  busy: boolean,
  onCancel: () => void,
  onConfirm: () => void,
): ConfirmConfig {
  return {
    title: labels.settings_import_confirm_title,
    message: labels.settings_import_confirm_message,
    cancelLabel: labels.common_cancel,
    confirmLabel: labels.settings_import_action,
    destructive: false,
    busy,
    onCancel,
    onConfirm,
  };
}

export function deleteAllConfirmConfig(
  labels: Translations,
  busy: boolean,
  onCancel: () => void,
  onConfirm: () => void,
): ConfirmConfig {
  return {
    title: labels.settings_delete_all_confirm_title,
    message: labels.settings_delete_all_confirm_message,
    cancelLabel: labels.common_cancel,
    confirmLabel: labels.settings_delete_confirm,
    destructive: true,
    busy,
    onCancel,
    onConfirm,
  };
}

export function factoryResetConfirmConfig(
  labels: Translations,
  busy: boolean,
  onCancel: () => void,
  onConfirm: () => void,
): ConfirmConfig {
  return {
    title: labels.settings_factory_reset_confirm_title,
    message: labels.settings_factory_reset_confirm_message,
    cancelLabel: labels.common_cancel,
    confirmLabel: labels.settings_delete_confirm,
    destructive: true,
    busy,
    onCancel,
    onConfirm,
  };
}

export function typedConfirmConfig(
  action: TypedAction,
  labels: Translations,
  busy: boolean,
  onCancel: () => void,
  onDeleteAll: () => void,
  onFactoryReset: () => void,
): TypedConfirmConfig {
  const common = {
    hint: labels.settings_factory_reset_confirm_hint(DESTRUCTIVE_CONFIRMATION),
    confirmationText: DESTRUCTIVE_CONFIRMATION,
    cancelLabel: labels.common_cancel,
    confirmLabel: labels.settings_delete_confirm,
    busy,
    onCancel,
  };
  if (action === CONFIRM_ACTIONS.deleteAll) {
    return {
      ...common,
      title: labels.settings_delete_all_confirm_title,
      message: labels.settings_delete_all_confirm_message,
      onConfirm: onDeleteAll,
    };
  }
  return {
    ...common,
    title: labels.settings_factory_reset_confirm_title,
    message: labels.settings_factory_reset_confirm_message,
    onConfirm: onFactoryReset,
  };
}
