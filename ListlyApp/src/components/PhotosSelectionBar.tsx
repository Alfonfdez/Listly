import { useLabels } from '../hooks/useLabels';
import SelectionActionBar from './SelectionActionBar';

interface Props {
  selectedCount: number;
  onDelete: () => void;
  onCancel: () => void;
}

/** Selection-mode action bar for the Photos library screen. */
export default function PhotosSelectionBar({ selectedCount, onDelete, onCancel }: Props) {
  const labels = useLabels();

  return (
    <SelectionActionBar
      selectedCount={selectedCount}
      countLabel={labels.select_selected(selectedCount)}
      deleteLabel={labels.select_delete}
      cancelLabel={labels.common_cancel}
      onDelete={onDelete}
      onCancel={onCancel}
      deleteAccessibilityLabel={labels.select_delete}
    />
  );
}
