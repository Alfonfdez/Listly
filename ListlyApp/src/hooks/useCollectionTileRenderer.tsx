import { useCallback, useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { SortableGridRenderItem } from 'react-native-sortables';
import type { CollectionWithCounts } from '../database/types';
import { ROUTES, type NavigationProp } from '../constants/types';
import { moveActionsForIndex } from '../utils/listsSection';
import type { MoveDelta } from '../utils/order';
import { CollectionSectionTile } from '../components/CollectionSectionTile';

interface Options {
  isCollectionsGrid: boolean;
  selectMode: boolean;
  selectedCollectionIds: ReadonlySet<number>;
  onToggleCollection: (id: number) => void;
  displayCollections: CollectionWithCounts[];
  canReorderCollections: boolean;
  moveCollectionBy: (id: number, delta: MoveDelta) => void;
}

/** Collection press routing, reorder actions and sortable renderer for ListsSections. */
export function useCollectionTileRenderer({
  isCollectionsGrid,
  selectMode,
  selectedCollectionIds,
  onToggleCollection,
  displayCollections,
  canReorderCollections,
  moveCollectionBy,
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
        moveActions={collectionMoveActions(item.id)}
        onPress={handleCollectionPress}
      />
    ),
    [
      isCollectionsGrid,
      selectMode,
      selectedCollectionIds,
      handleCollectionPress,
      collectionMoveActions,
    ],
  );

  return { renderCollection };
}
