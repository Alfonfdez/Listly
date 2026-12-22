import { useLabels } from '../hooks/useLabels';
import ConfirmModal from './ConfirmModal';

export interface ConfirmState {
  visible: boolean;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

interface Props {
  selection: ConfirmState & { count: number };
  clearCompleted: ConfirmState & { done: number };
}

/** Selection-delete and clear-completed confirmations for list detail items. */
export default function ListDetailItemConfirmModals({ selection, clearCompleted }: Props) {
  const labels = useLabels();

  return (
    <>
      <ConfirmModal
        visible={selection.visible}
        title={labels.select_delete_items_confirm(selection.count)}
        message={labels.select_delete_items_message}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.select_delete}
        onCancel={selection.onCancel}
        onConfirm={selection.onConfirm}
        destructive
        busy={selection.busy}
      />

      <ConfirmModal
        visible={clearCompleted.visible}
        title={labels.item_clear_completed_confirm(clearCompleted.done)}
        message={labels.item_clear_completed_message}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.item_delete}
        onCancel={clearCompleted.onCancel}
        onConfirm={clearCompleted.onConfirm}
        destructive
        busy={clearCompleted.busy}
      />
    </>
  );
}
