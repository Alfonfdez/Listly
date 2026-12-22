import { useLabels } from '../hooks/useLabels';
import SelectAllRow from './SelectAllRow';

interface Props {
  visibleCount: number;
  allSelected: boolean;
  onToggle: () => void;
}

/** Select-all row for the visible Photos library entries. */
export default function PhotosSelectAllRow({
  visibleCount,
  allSelected,
  onToggle,
}: Props) {
  const labels = useLabels();

  return (
    <SelectAllRow
      allSelected={allSelected}
      countLabel={labels.photos_count(visibleCount)}
      selectAllLabel={labels.photos_select_all}
      deselectAllLabel={labels.photos_deselect_all}
      onToggle={onToggle}
    />
  );
}
