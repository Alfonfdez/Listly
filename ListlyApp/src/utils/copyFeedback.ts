import type { Translations } from '../i18n/en';
import { COPY_ACTIONS, type CopyAction } from '../constants/types';

/** Text shown in the list header feedback line for copy/notice state. */
export function resolveCopyFeedbackText({
  copiedAction,
  copiedToName,
  notice,
  labels,
}: {
  copiedAction: CopyAction | null;
  copiedToName: string | null;
  notice?: string;
  labels: Translations;
}): string {
  if (notice) return notice;
  if (copiedAction === COPY_ACTIONS.toList && copiedToName) {
    return labels.list_copied_to(copiedToName);
  }
  if (copiedAction === COPY_ACTIONS.all) return labels.list_copied_notes;
  return labels.list_copied_names;
}
