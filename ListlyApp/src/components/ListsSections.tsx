import type { SortableGridDragEndParams } from 'react-native-sortables';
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
  displayCollections: CollectionWithCounts[];
  collections: CollectionWithCounts[];
  lockedListIds: ReadonlySet<number>;
  moveCollectionBy: (id: number, delta: -1 | 1) => void;
  handleCollectionsDragEnd: (params: SortableGridDragEndParams<CollectionWithCounts>) => void;
  drag: ListsDragHandlers;
}

/**
 * The sortable collections/lists grids, their section titles, the empty state
 * and the remove-from-collection drop target. Persistence stays in the hooks;
 * this component only turns data + drag state into tiles.
 */
export default function ListsSections(props: Props) {
  const content = useListsSectionsLayout(props);
  return <ListsSectionsContent {...content} />;
}
