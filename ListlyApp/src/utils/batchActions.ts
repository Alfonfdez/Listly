import { ICONS } from '../constants/icons';
import { ACTION_TONES, type BatchActionTone, type IconName } from '../constants/types';
import type { Translations } from '../i18n/en';

export interface BatchAction {
  key: 'complete' | 'uncomplete' | 'clear';
  icon: IconName;
  label: string;
  accessibilityLabel: string;
  disabled: boolean;
  tone: BatchActionTone;
  onPress: () => void;
}

/** Builds the sort-toolbar bulk actions for the current completion counts. */
export function buildBatchActions({
  done,
  total,
  labels,
  onCompleteAll,
  onUncompleteAll,
  onClearCompleted,
}: {
  done: number;
  total: number;
  labels: Pick<
    Translations,
    | 'item_complete_all'
    | 'item_complete_all_a11y'
    | 'item_uncomplete_all'
    | 'item_uncomplete_all_a11y'
    | 'item_clear_completed'
    | 'item_clear_completed_a11y'
  >;
  onCompleteAll: () => void;
  onUncompleteAll: () => void;
  onClearCompleted: () => void;
}): BatchAction[] {
  return [
    {
      key: 'complete',
      icon: ICONS.completeAll,
      label: labels.item_complete_all,
      accessibilityLabel: labels.item_complete_all_a11y,
      disabled: done === total,
      tone: ACTION_TONES.primary,
      onPress: onCompleteAll,
    },
    {
      key: 'uncomplete',
      icon: ICONS.uncompleteAll,
      label: labels.item_uncomplete_all,
      accessibilityLabel: labels.item_uncomplete_all_a11y,
      disabled: done === 0,
      tone: ACTION_TONES.primary,
      onPress: onUncompleteAll,
    },
    {
      key: 'clear',
      icon: ICONS.clearCompleted,
      label: labels.item_clear_completed,
      accessibilityLabel: labels.item_clear_completed_a11y,
      disabled: done === 0,
      tone: ACTION_TONES.danger,
      onPress: onClearCompleted,
    },
  ];
}
