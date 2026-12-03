import { useLabels } from '../hooks/useLabels';
import { LIST_VIEW_MODES, type ListViewMode } from '../constants/types';
import { ICONS } from '../constants/icons';
import EmptyState from './EmptyState';

interface Props {
  mode: ListViewMode;
  searching: boolean;
}

/**
 * Empty placeholder for each ListsView mode. A non-empty search query wins over
 * the mode copy, so "no results" is never confused with "nothing created yet".
 */
export default function ListsEmptyState({ mode, searching }: Props) {
  const labels = useLabels();

  if (searching) {
    return <EmptyState icon="search-outline" message={labels.home_no_results} />;
  }
  if (mode === LIST_VIEW_MODES.collection) {
    return (
      <EmptyState
        icon={ICONS.collection}
        message={labels.collection_empty}
        hint={labels.collection_empty_hint}
      />
    );
  }
  if (mode === LIST_VIEW_MODES.collections) {
    return (
      <EmptyState
        icon={ICONS.collection}
        message={labels.collections_empty}
        hint={labels.collections_empty_hint}
      />
    );
  }
  if (mode === LIST_VIEW_MODES.home) {
    return (
      <EmptyState
        icon="home-outline"
        message={labels.home_empty_all}
        hint={labels.home_empty_all_hint}
      />
    );
  }
  return <EmptyState icon={ICONS.list} message={labels.home_empty} hint={labels.home_empty_hint} />;
}
