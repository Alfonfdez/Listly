import Sortable from 'react-native-sortables';
import type { CollectionWithCounts } from '../database/types';
import { ENTITY_KINDS, TILE_LAYOUTS } from '../constants/types';
import { ZONE_MIN_ACTIVATION_DISTANCE } from './componentStyles';
import EntityTile, { type TileMoveActions } from './EntityTile';

export { ListSectionTile, type ListSectionTileProps } from './ListSectionTile';

interface CollectionSectionTileProps {
  item: CollectionWithCounts;
  selectMode: boolean;
  selected: boolean;
  grid: boolean;
  dropTarget: boolean;
  moveActions?: TileMoveActions;
  onPress: (collection: CollectionWithCounts) => void;
  onZoneEnter: (id: number) => void;
  onZoneLeave: () => void;
  onZoneDrop: (id: number) => void;
}

export function CollectionSectionTile({
  item,
  selectMode,
  selected,
  grid,
  dropTarget,
  moveActions,
  onPress,
  onZoneEnter,
  onZoneLeave,
  onZoneDrop,
}: CollectionSectionTileProps) {
  return (
    <Sortable.BaseZone
      minActivationDistance={ZONE_MIN_ACTIVATION_DISTANCE}
      onItemEnter={() => onZoneEnter(item.id)}
      onItemLeave={onZoneLeave}
      onItemDrop={() => onZoneDrop(item.id)}
    >
      <EntityTile
        entity={{
          id: item.id,
          kind: ENTITY_KINDS.collection,
          name: item.name,
          color: item.color,
          icon: item.icon,
          pinned: item.pinned,
          completed: item.completed,
          total: item.total,
        }}
        layout={grid ? TILE_LAYOUTS.card : TILE_LAYOUTS.row}
        selectMode={selectMode}
        selected={selected}
        onPress={() => onPress(item)}
        dropTarget={dropTarget}
        moveActions={moveActions}
      />
    </Sortable.BaseZone>
  );
}
