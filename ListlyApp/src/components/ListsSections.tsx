import type { CollectionWithCounts } from '../database/types';
import { useListsSectionsLayout } from '../hooks/useListsSectionsLayout';
import type { ListsDragHandlers } from '../hooks/useListsDrag';
import type {
  ListViewMode,
  ListLayout,
} from '../constants/types';
import ListsSectionsContent from './ListsSectionsContent';

interface Props {
  mode: ListViewMode;
  variant: ListLayout;
  collectionsVariant: ListLayout;
  searching: boolean;
  selectMode: boolean;
  selectedIds: ReadonlySet<number>;
  selectedCollectionIds: ReadonlySet<number>;
  onToggleItem: (id: number) => void;
  onToggleCollection: (id: number) => void;
  collections: CollectionWithCounts[];
  lockedListIds: ReadonlySet<number>;
  drag: ListsDragHandlers;
}

/**
 * The sortable collections/lists grids, their section titles and the empty
 * state. Persistence stays in the hooks; this component only turns data + drag
 * state into tiles.
 */
export default function ListsSections(props: Props) {
  const content = useListsSectionsLayout(props);
  return <ListsSectionsContent {...content} />;
}
