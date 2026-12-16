import type { Translations } from '../i18n/en';
import { CONFIRM_ACTIONS, DESTRUCTIVE_CONFIRMATION } from '../constants/types';

export type TypedAction = typeof CONFIRM_ACTIONS.deleteAll | typeof CONFIRM_ACTIONS.reset;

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
