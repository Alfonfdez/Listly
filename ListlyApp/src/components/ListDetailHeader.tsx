import type { ComponentProps } from 'react';
import type { CopyAction, IconName } from '../constants/types';
import type { ListWithCounts } from '../database/types';
import { useLabels } from '../hooks/useLabels';
import DetailHeader from './DetailHeader';
import { CopyActions } from './CopyActions';
import { CopyFeedback } from './CopyFeedback';

export interface ListDetailHeaderProps {
  list: ListWithCounts;
  done: number;
  total: number;
  pct: number;
  countPercentText: string;
  valueProgress?: ComponentProps<typeof DetailHeader>['valueProgress'];
  copiedAction: CopyAction | null;
  copiedToName: string | null;
  /** Transient message after a move/merge/passphrase change; wins over copy. */
  notice?: string;
  keyboardOpen: boolean;
  locked: boolean;
  hasItems: boolean;
  onEdit: () => void;
  onCopyNames: () => void;
  onCopyNotes: () => void;
  onLock: () => void;
  onMore: () => void;
}

/**
 * The list header with its copy/lock/more controls. The controls and the
 * feedback line are hidden while the keyboard is open so they never fight the
 * add bar.
 */
export default function ListDetailHeader({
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
  onEdit,
  onCopyNames,
  onCopyNotes,
  onLock,
  onMore,
}: ListDetailHeaderProps) {
  const labels = useLabels();

  return (
    <DetailHeader
      icon={list.icon as IconName}
      color={list.color}
      name={list.name}
      progressLabel={labels.home_progress(done, total)}
      onEdit={onEdit}
      editAccessibilityLabel={labels.list_edit_label}
      progressPercent={pct}
      progressPercentText={countPercentText}
      valueProgress={valueProgress}
      trailing={
        keyboardOpen ? undefined : (
          <CopyActions
            locked={locked}
            hasItems={hasItems}
            copiedAction={copiedAction}
            onCopyNames={onCopyNames}
            onCopyNotes={onCopyNotes}
            onLock={onLock}
            onMore={onMore}
          />
        )
      }
      feedback={
        keyboardOpen ? null : (
          <CopyFeedback copiedAction={copiedAction} copiedToName={copiedToName} notice={notice} />
        )
      }
    />
  );
}
