import { useCallback, useEffect, useRef, useState } from 'react';
import * as Clipboard from 'expo-clipboard';
import { itemRepo } from '../database';
import { logError, ERROR_SCOPE } from '../utils/errors';
import { buildListCopyText } from '../utils/copyList';
import { resolveListAmountFormat } from '../utils/numeric';
import { useLabels } from './useLabels';
import { useAmountFormat } from './useAmountFormat';
import { LIST_KINDS, COPY_FEEDBACK_MS, type CopyAction } from '../constants/types';
import type { Item, ListWithCounts } from '../database/types';

interface Options {
  list: ListWithCounts | undefined;
  items: Item[];
  refresh: () => Promise<boolean>;
}

export function useClipboardCopy({ list, items, refresh }: Options) {
  const labels = useLabels();
  const globalFormat = useAmountFormat();
  const [copiedAction, setCopiedAction] = useState<CopyAction | null>(null);
  const [copiedToName, setCopiedToName] = useState<string | null>(null);
  const [copyPickerVisible, setCopyPickerVisible] = useState(false);
  const copyTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startFeedback = useCallback((action: CopyAction, targetName: string | null = null) => {
    setCopiedAction(action);
    setCopiedToName(targetName);
    if (copyTimeout.current) clearTimeout(copyTimeout.current);
    copyTimeout.current = setTimeout(() => {
      setCopiedAction(null);
      setCopiedToName(null);
    }, COPY_FEEDBACK_MS);
  }, []);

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
        .then(() => startFeedback(withNotes ? 'all' : 'names'))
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
          startFeedback('to-list', target.name);
          await refresh();
        } catch (error) {
          logError(ERROR_SCOPE.copyItemsToList, error);
        }
      })();
    },
    [list, refresh, startFeedback],
  );

  useEffect(() => {
    return () => {
      if (copyTimeout.current) clearTimeout(copyTimeout.current);
    };
  }, []);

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
