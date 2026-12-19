import { useLabels } from '../hooks/useLabels';
import AddChooserModal from './AddChooserModal';
import ConfirmModal from './ConfirmModal';

interface Props {
  chooserVisible: boolean;
  onCloseChooser: () => void;
  onAddList: () => void;
  onAddCollection: () => void;
  deleteConfirmVisible: boolean;
  selectedCount: number;
  onCancelDeleteConfirm: () => void;
  onConfirmDelete: () => void;
}

/** Add-type chooser and list delete confirmation dialogs for the lists screens. */
export default function ListsActionsDialogs({
  chooserVisible,
  onCloseChooser,
  onAddList,
  onAddCollection,
  deleteConfirmVisible,
  selectedCount,
  onCancelDeleteConfirm,
  onConfirmDelete,
}: Props) {
  const labels = useLabels();

  return (
    <>
      <AddChooserModal
        visible={chooserVisible}
        onClose={onCloseChooser}
        onAddList={onAddList}
        onAddCollection={onAddCollection}
      />

      <ConfirmModal
        visible={deleteConfirmVisible}
        title={labels.select_delete_lists_confirm(selectedCount)}
        message={labels.select_delete_lists_message}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.select_delete}
        onCancel={onCancelDeleteConfirm}
        onConfirm={onConfirmDelete}
        destructive
      />
    </>
  );
}
