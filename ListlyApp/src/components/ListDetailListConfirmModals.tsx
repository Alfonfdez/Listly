import { useLabels } from '../hooks/useLabels';
import type { ListWithCounts } from '../database/types';
import type { ConfirmState } from './ListDetailItemModals';
import ConfirmModal from './ConfirmModal';
import { MODAL_TONES } from '../constants/types';
import { ICONS } from '../constants/icons';

export interface MergeConfirmState {
  target: ListWithCounts | null;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

interface Props {
  list: ListWithCounts;
  mergeConfirm: MergeConfirmState;
  deleteConfirm: ConfirmState;
}

/** Merge-target and delete-list confirmations for list detail. */
export default function ListDetailListConfirmModals({
  list,
  mergeConfirm,
  deleteConfirm,
}: Props) {
  const labels = useLabels();

  return (
    <>
      <ConfirmModal
        visible={mergeConfirm.target !== null}
        title={labels.list_merge_confirm_title}
        icon={ICONS.merge}
        iconTone={MODAL_TONES.warning}
        message={
          mergeConfirm.target
            ? labels.list_merge_confirm_message(
              list.total,
              mergeConfirm.target.name,
              list.name,
            )
            : undefined
        }
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.list_merge_confirm}
        onCancel={mergeConfirm.onCancel}
        onConfirm={mergeConfirm.onConfirm}
        destructive
        confirmDisabled={mergeConfirm.busy}
      />

      <ConfirmModal
        visible={deleteConfirm.visible}
        title={labels.list_delete_confirm}
        message={labels.list_delete_message}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.list_delete_label}
        onCancel={deleteConfirm.onCancel}
        onConfirm={deleteConfirm.onConfirm}
        destructive
        busy={deleteConfirm.busy}
      />
    </>
  );
}
