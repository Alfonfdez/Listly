import { useCallback, useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { SortableGridRenderItem } from 'react-native-sortables';
import type { CollectionWithCounts, ListWithCounts } from '../database/types';
import { LIST_VIEW_MODES, ROUTES, type NavigationProp, type ListViewMode } from '../constants/types';
import { shouldShowPinHint } from '../utils/pinDrop';
import { moveActionsForIndex } from '../utils/listsSection';
import { ListSectionTile } from '../components/ListSectionTile';
import { CollectionSectionTile } from '../components/CollectionSectionTile';

interface Options {
  mode: ListViewMode;
  isGrid: boolean;
  isCollectionsGrid: boolean;
  selectMode: boolean;
  selectedIds: ReadonlySet<number>;
  selectedCollectionIds: ReadonlySet<number>;
  onToggleItem: (id: number) => void;
  onToggleCollection: (id: number) => void;
  collections: CollectionWithCounts[];
  displayLists: ListWithCounts[];
  displayCollections: CollectionWithCounts[];
  lockedListIds: ReadonlySet<number>;
  isDragging: boolean;
  draggingId: number | null;
  hoverCollectionId: number | null;
  canReorderLists: boolean;
  canReorderCollections: boolean;
  handleListMove: (id: number, delta: -1 | 1) => void;
  moveCollectionBy: (id: number, delta: -1 | 1) => void;
  handleZoneEnter: (id: number) => void;
  handleZoneLeave: () => void;
  handleZoneDrop: (id: number) => void;
}

/** Tile press routing, reorder actions and sortable renderers for ListsSections. */
export function useListsSectionTiles({
  mode,
  isGrid,
  isCollectionsGrid,
  selectMode,
  selectedIds,
  selectedCollectionIds,
  onToggleItem,
  onToggleCollection,
  collections,
  displayLists,
  displayCollections,
  lockedListIds,
  isDragging,
  draggingId,
  hoverCollectionId,
  canReorderLists,
  canReorderCollections,
  handleListMove,
  moveCollectionBy,
  handleZoneEnter,
  handleZoneLeave,
  handleZoneDrop,
}: Options) {
  const navigation = useNavigation<NavigationProp<'Home'>>();

  const handleTilePress = useCallback(
    (item: ListWithCounts) => {
      if (selectMode) {
        onToggleItem(item.id);
      } else {
        navigation.navigate(ROUTES.ListDetail, { listId: item.id });
      }
    },
    [selectMode, onToggleItem, navigation],
  );

  const handleCollectionPress = useCallback(
    (collection: CollectionWithCounts) => {
      if (selectMode) {
        onToggleCollection(collection.id);
      } else {
        navigation.navigate(ROUTES.CollectionDetail, { collectionId: collection.id });
      }
    },
    [selectMode, onToggleCollection, navigation],
  );

  // Screen-reader reordering needs the sorted position of each tile to know
  // which actions to expose; the maps avoid an O(n) find per tile render.
  const listIndexById = useMemo(
    () => new Map(displayLists.map((list, index) => [list.id, index])),
    [displayLists],
  );
  const collectionIndexById = useMemo(
    () => new Map(displayCollections.map((collection, index) => [collection.id, index])),
    [displayCollections],
  );
  const collectionMoveActions = useCallback(
    (id: number) => moveActionsForIndex(
      collectionIndexById.get(id),
      displayCollections.length,
      canReorderCollections,
      delta => moveCollectionBy(id, delta),
    ),
    [canReorderCollections, collectionIndexById, displayCollections.length, moveCollectionBy],
  );

  const renderItem = useCallback<SortableGridRenderItem<ListWithCounts>>(
    ({ item }) => {
      const collection =
        mode === LIST_VIEW_MODES.lists && item.collection_id != null
          ? collections.find(col => col.id === item.collection_id)
          : undefined;
      // While dragging a NON-pinned list, tint the pinned block as a hint that
      // dropping there pins it (spec 021 §5, A2).
      const pinZoneHint = shouldShowPinHint(item, {
        isDragging,
        draggingId,
        items: displayLists,
      });
      return (
        <ListSectionTile
          item={item}
          mode={mode}
          selectMode={selectMode}
          selected={selectedIds.has(item.id)}
          grid={isGrid}
          locked={lockedListIds.has(item.id)}
          collection={collection}
          pinZoneHint={pinZoneHint}
          moveActions={moveActionsForIndex(
            listIndexById.get(item.id),
            displayLists.length,
            canReorderLists,
            delta => handleListMove(item.id, delta),
          )}
          onPress={handleTilePress}
        />
      );
    },
    [
      isGrid,
      selectMode,
      selectedIds,
      handleTilePress,
      mode,
      collections,
      lockedListIds,
      isDragging,
      draggingId,
      handleListMove,
      displayLists,
      canReorderLists,
      listIndexById,
    ],
  );

  const renderCollection = useCallback<SortableGridRenderItem<CollectionWithCounts>>(
    ({ item }) => (
      <CollectionSectionTile
        item={item}
        selectMode={selectMode}
        selected={selectedCollectionIds.has(item.id)}
        grid={isCollectionsGrid}
        dropTarget={hoverCollectionId === item.id}
        moveActions={collectionMoveActions(item.id)}
        onPress={handleCollectionPress}
        onZoneEnter={handleZoneEnter}
        onZoneLeave={handleZoneLeave}
        onZoneDrop={handleZoneDrop}
      />
    ),
    [
      isCollectionsGrid,
      selectMode,
      selectedCollectionIds,
      handleCollectionPress,
      handleZoneEnter,
      handleZoneLeave,
      handleZoneDrop,
      hoverCollectionId,
      collectionMoveActions,
    ],
  );

  return { renderItem, renderCollection };
}
