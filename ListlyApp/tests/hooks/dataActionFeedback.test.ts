import { describe, expect, it, vi } from 'vitest';
import { en } from '../../src/i18n/en';
import { CONFIRM_ACTIONS, DESTRUCTIVE_CONFIRMATION } from '../../src/constants/types';
import { BackupFileTooLargeError, BackupTooLargeError } from '../../src/utils/errors';
import { BACKUP_ERROR, BackupValidationError } from '../../src/database/backupFormat';
import {
  deleteAllConfirmConfig,
  deleteAllFailureAlert,
  exportDownloadedAlert,
  exportErrorAlert,
  exportFailureAlert,
  exportSuccessAlert,
  factoryResetConfirmConfig,
  factoryResetFailureAlert,
  importConfirmConfig,
  importPickFailureAlert,
  importRunFailureAlert,
  importSuccessAlert,
  refreshFailureAlert,
  typedConfirmConfig,
} from '../../src/hooks/dataActionFeedback';

describe('dataActionFeedback', () => {
  it('maps the export success, downloaded and failure alerts', () => {
    const onShare = vi.fn();
    const downloaded = exportDownloadedAlert(en, onShare);

    expect(exportSuccessAlert(en)).toEqual({
      title: en.settings_export_success_title,
      message: en.settings_export_success_message,
    });
    expect(downloaded.title).toBe(en.settings_export_downloaded_title);
    expect(downloaded.message).toBe(en.settings_export_downloaded_message);
    expect(downloaded.buttons.map(button => button.text)).toEqual([
      en.settings_export_share_action,
      en.settings_export_done_action,
    ]);
    downloaded.buttons[0].onPress?.();
    expect(onShare).toHaveBeenCalledTimes(1);

    expect(exportFailureAlert(new BackupTooLargeError(200, 100), en)).toEqual({
      title: en.settings_export_too_large_title,
      message: en.settings_export_too_large_message,
      shouldLog: false,
    });
    expect(exportFailureAlert(new Error('boom'), en)).toEqual({
      ...exportErrorAlert(en),
      shouldLog: true,
    });
  });

  it('maps export and import validation failures to the right alerts', () => {
    expect(importPickFailureAlert(new BackupFileTooLargeError(), en)).toEqual({
      title: en.settings_import_too_large_title,
      message: en.settings_import_too_large_message,
      shouldLog: false,
    });
    expect(importPickFailureAlert(new Error('boom'), en)).toEqual({
      title: en.settings_import_error_title,
      message: en.settings_import_error_message,
      shouldLog: true,
    });

    expect(importRunFailureAlert(new BackupValidationError(BACKUP_ERROR.tooLarge, 'x'), en))
      .toMatchObject({ title: en.settings_import_too_large_title, shouldLog: false });
    expect(importRunFailureAlert(new BackupValidationError(BACKUP_ERROR.newerVersion, 'x'), en))
      .toMatchObject({ title: en.settings_import_newer_title, message: en.settings_import_newer_message, shouldLog: false });
    expect(importRunFailureAlert(new BackupValidationError(BACKUP_ERROR.invalidFormat, 'x'), en))
      .toMatchObject({ title: en.settings_import_invalid_title, message: en.settings_import_invalid_message, shouldLog: false });
    expect(importRunFailureAlert(new Error('boom'), en)).toEqual({
      title: en.settings_import_error_title,
      message: en.settings_import_error_message,
      shouldLog: true,
    });
  });

  it('maps import results to success, missing-photo or refresh alerts', () => {
    expect(importSuccessAlert(en, true, true, 0)).toEqual({
      title: en.settings_import_success_title,
      message: en.settings_import_success_message,
    });
    expect(importSuccessAlert(en, true, true, 3)).toEqual({
      title: en.settings_import_success_title,
      message: en.settings_import_photos_missing(3),
    });
    expect(importSuccessAlert(en, false, true, 3)).toEqual(refreshFailureAlert(en));
    expect(importSuccessAlert(en, true, false, 0)).toEqual(refreshFailureAlert(en));
  });

  it('maps reset failures and the shared refresh failure', () => {
    expect(deleteAllFailureAlert(en)).toEqual({ title: en.settings_delete_all_error });
    expect(factoryResetFailureAlert(en)).toEqual({ title: en.settings_factory_reset_error });
    expect(refreshFailureAlert(en)).toEqual({
      title: en.settings_refresh_error_title,
      message: en.settings_refresh_error_message,
    });
  });

  it('builds the first confirmation configs for import, delete-all and reset', () => {
    const onCancel = vi.fn();
    const onConfirm = vi.fn();

    expect(importConfirmConfig(en, true, onCancel, onConfirm)).toEqual({
      title: en.settings_import_confirm_title,
      message: en.settings_import_confirm_message,
      cancelLabel: en.common_cancel,
      confirmLabel: en.settings_import_action,
      destructive: false,
      busy: true,
      onCancel,
      onConfirm,
    });
    expect(deleteAllConfirmConfig(en, false, onCancel, onConfirm)).toMatchObject({
      title: en.settings_delete_all_confirm_title,
      message: en.settings_delete_all_confirm_message,
      destructive: true,
      confirmLabel: en.settings_delete_confirm,
    });
    expect(factoryResetConfirmConfig(en, false, onCancel, onConfirm)).toMatchObject({
      title: en.settings_factory_reset_confirm_title,
      message: en.settings_factory_reset_confirm_message,
      destructive: true,
      confirmLabel: en.settings_delete_confirm,
    });
  });

  it('builds the typed confirmation config for delete-all and factory reset', () => {
    const onCancel = vi.fn();
    const onDeleteAll = vi.fn();
    const onFactoryReset = vi.fn();
    const common = {
      hint: en.settings_factory_reset_confirm_hint(DESTRUCTIVE_CONFIRMATION),
      confirmationText: DESTRUCTIVE_CONFIRMATION,
      cancelLabel: en.common_cancel,
      confirmLabel: en.settings_delete_confirm,
      busy: false,
      onCancel,
    };

    const deleteAll = typedConfirmConfig(
      CONFIRM_ACTIONS.deleteAll,
      en,
      false,
      onCancel,
      onDeleteAll,
      onFactoryReset,
    );
    expect(deleteAll).toEqual({
      ...common,
      title: en.settings_delete_all_confirm_title,
      message: en.settings_delete_all_confirm_message,
      onConfirm: onDeleteAll,
    });

    const reset = typedConfirmConfig(
      CONFIRM_ACTIONS.reset,
      en,
      false,
      onCancel,
      onDeleteAll,
      onFactoryReset,
    );
    expect(reset).toEqual({
      ...common,
      title: en.settings_factory_reset_confirm_title,
      message: en.settings_factory_reset_confirm_message,
      onConfirm: onFactoryReset,
    });
  });
});
