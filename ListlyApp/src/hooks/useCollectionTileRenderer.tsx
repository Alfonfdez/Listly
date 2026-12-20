import { useCallback, useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { SortableGridRenderItem } from 'react-native-sortables';
import type { CollectionWithCounts } from '../database/types';
import { ROUTES, type NavigationProp } from '../constants/types';
import { moveActionsForIndex } from '../utils/listsSection';
import { CollectionSectionTile } from '../components/CollectionSectionTile';

interface Options {
  isCollectionsGrid: boolean;
  selectMode: boolean;
  selectedCollectionIds: ReadonlySet<number>;
  onToggleCollection: (id: number) => void;
  displayCollections: CollectionWithCounts[];
  hoverCollectionId: number | null;
  canReorderCollections: boolean;
  moveCollectionBy: (id: number, delta: -1 | 1) => void;
  handleZoneEnter: (id: number) => void;
  handleZoneLeave: () => void;
  handleZoneDrop: (id: number) => void;
}

/** Collection press routing, reorder actions and sortable renderer for ListsSections. */
export function useCollectionTileRenderer({
  isCollectionsGrid,
  selectMode,
  selectedCollectionIds,
  onToggleCollection,
  displayCollections,
  hoverCollectionId,
  canReorderCollections,
  moveCollectionBy,
  handleZoneEnter,
  handleZoneLeave,
  handleZoneDrop,
}: Options) {
  const navigation = useNavigation<NavigationProp<'Home'>>();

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
  // which actions to expose; the map avoids an O(n) find per tile render.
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

  return { renderCollection };
}
