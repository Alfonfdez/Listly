import { useCallback, useState } from 'react';
import * as Clipboard from 'expo-clipboard';
import { itemRepo } from '../database';
import { logError, ERROR_SCOPE } from '../utils/errors';
import { buildListCopyText } from '../utils/copyList';
import { resolveListAmountFormat } from '../utils/numeric';
import { useLabels } from './useLabels';
import { useAmountFormat } from './useAmountFormat';
import { useTransientValue } from './useTransientValue';
import { LIST_KINDS, COPY_ACTIONS, type CopyAction } from '../constants/types';
import type { Item, ListWithCounts } from '../database/types';

interface Options {
  list: ListWithCounts | undefined;
  items: Item[];
  refresh: () => Promise<boolean>;
}

interface CopyFeedback {
  action: CopyAction;
  targetName: string | null;
}

export function useClipboardCopy({ list, items, refresh }: Options) {
  const labels = useLabels();
  const globalFormat = useAmountFormat();
  const { value: feedback, show: showFeedback } = useTransientValue<CopyFeedback>();
  const copiedAction = feedback?.action ?? null;
  const copiedToName = feedback?.targetName ?? null;
  const [copyPickerVisible, setCopyPickerVisible] = useState(false);

  const startFeedback = useCallback((action: CopyAction, targetName: string | null = null) => {
    showFeedback({ action, targetName });
  }, [showFeedback]);

  const copyList = useCallback(
    (withNotes: boolean) => {
      if (!list) return;
      const text = buildListCopyText(list.name, items, {
        withNotes,
        numeric: list.kind === LIST_KINDS.numeric,
        labels: { total: labels.list_total_label, done: labels.list_done_total_label },
        format: resolveListAmountFormat(list, globalFormat),
      });
      void Clipboard.setStringAsync(text)
        .then(() => startFeedback(withNotes ? COPY_ACTIONS.all : COPY_ACTIONS.names))
        .catch(error => logError(ERROR_SCOPE.copyToClipboard, error));
    },
    [list, items, labels, globalFormat, startFeedback],
  );

  const copyToList = useCallback(
    (target: ListWithCounts) => {
      if (!list) return;
      void (async () => {
        try {
          await itemRepo.duplicateItems(list.id, target.id);
          startFeedback(COPY_ACTIONS.toList, target.name);
          await refresh();
        } catch (error) {
          logError(ERROR_SCOPE.copyItemsToList, error);
        }
      })();
    },
    [list, refresh, startFeedback],
  );

  return {
    copiedAction,
    copiedToName,
    copyPickerVisible,
    openCopyPicker: () => setCopyPickerVisible(true),
    closeCopyPicker: () => setCopyPickerVisible(false),
    copyList,
    copyToList,
  };
}
