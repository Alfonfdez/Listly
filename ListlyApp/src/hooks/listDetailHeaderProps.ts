import type { ListDetailHeaderProps } from '../components/ListDetailHeader';
import type { CopyAction } from '../constants/types';
import type { ListWithCounts } from '../database/types';

interface Options {
  list: ListWithCounts;
  done: number;
  total: number;
  pct: number;
  countPercentText: string;
  valueProgress?: ListDetailHeaderProps['valueProgress'];
  copiedAction: CopyAction | null;
  copiedToName: string | null;
  notice?: string;
  keyboardOpen: boolean;
  locked: boolean;
  hasItems: boolean;
  onEditList: () => void;
  onCopyList: (withNotes: boolean) => void;
  onLock: () => void;
  onOpenActions: () => void;
}

/** Builds ListDetailHeader props from the list-detail screen state. */
export function buildListDetailHeaderProps({
  list,
  done,
  total,
  pct,
  countPercentText,
  valueProgress,
  copiedAction,
  copiedToName,
  notice,
  keyboardOpen,
  locked,
  hasItems,
  onEditList,
  onCopyList,
  onLock,
  onOpenActions,
}: Options): ListDetailHeaderProps {
  return {
    list,
    done,
    total,
    pct,
    countPercentText,
    valueProgress,
    copiedAction,
    copiedToName,
    notice,
    keyboardOpen,
    locked,
    hasItems,
    onEdit: onEditList,
    onCopyNames: () => onCopyList(false),
    onCopyNotes: () => onCopyList(true),
    onLock,
    onMore: onOpenActions,
  };
}
