import { useLabels } from '../hooks/useLabels';
import { ICONS } from '../constants/icons';
import type { IconName } from '../constants/types';
import EmptyState from './EmptyState';

interface Props {
  noResults: boolean;
  emptyIcon: IconName;
}

/** Empty / no-results state shown inside the item list. */
export default function ItemListEmpty({ noResults, emptyIcon }: Props) {
  const labels = useLabels();

  if (noResults) {
    return <EmptyState icon={ICONS.search} message={labels.home_no_results} />;
  }
  return (
    <EmptyState
      icon={emptyIcon}
      message={labels.item_empty}
      hint={labels.item_empty_hint}
    />
  );
}
