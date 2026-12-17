import { useLabels } from '../hooks/useLabels';
import { allInSet } from '../utils/set';
import SelectAllRow from './SelectAllRow';

interface Props {
  visible: boolean;
  itemIds: readonly number[];
  selectedIds: ReadonlySet<number>;
  onToggleSelectAll: (ids: readonly number[]) => void;
}

/** Select-all row for the list detail items while select mode is active. */
export default function ListDetailSelectAllRow({
  visible,
  itemIds,
  selectedIds,
  onToggleSelectAll,
}: Props) {
  const labels = useLabels();

  if (!visible || itemIds.length === 0) return null;

  return (
    <SelectAllRow
      allSelected={allInSet(selectedIds, itemIds)}
      countLabel={labels.select_count(itemIds.length)}
      selectAllLabel={labels.select_all}
      deselectAllLabel={labels.deselect_all}
      onToggle={() => onToggleSelectAll(itemIds)}
    />
  );
}
