import { useLabels } from '../hooks/useLabels';
import { ICONS } from '../constants/icons';
import SelectionActionBar from './SelectionActionBar';

interface Props {
  selectedCount: number;
  allSelectedPinned: boolean;
  onPinPress: () => void;
  onOpenDeleteConfirm: () => void;
  onExitSelectMode: () => void;
}

/** Selection-mode action bar with the Home/Collections list copy/delete labels. */
export default function ListsSelectionBar({
  selectedCount,
  allSelectedPinned,
  onPinPress,
  onOpenDeleteConfirm,
  onExitSelectMode,
}: Props) {
  const labels = useLabels();

  return (
    <SelectionActionBar
      selectedCount={selectedCount}
      countLabel={labels.select_selected(selectedCount)}
      deleteLabel={labels.select_delete}
      cancelLabel={labels.common_cancel}
      onDelete={onOpenDeleteConfirm}
      onCancel={onExitSelectMode}
      deleteAccessibilityLabel={labels.select_delete}
      cancelAccessibilityLabel={labels.select_exit_mode}
      onPin={onPinPress}
      pinLabel={allSelectedPinned ? labels.select_unpin : labels.select_pin}
      pinIcon={allSelectedPinned ? ICONS.starOutline : ICONS.star}
      pinAccessibilityLabel={allSelectedPinned ? labels.select_unpin : labels.select_pin}
    />
  );
}
