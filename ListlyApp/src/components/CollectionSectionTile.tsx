import type { CollectionWithCounts } from '../database/types';
import { ENTITY_KINDS, TILE_LAYOUTS } from '../constants/types';
import EntityTile, { type TileMoveActions } from './EntityTile';

export interface CollectionSectionTileProps {
  item: CollectionWithCounts;
  selectMode: boolean;
  selected: boolean;
  grid: boolean;
  moveActions?: TileMoveActions;
  onPress: (collection: CollectionWithCounts) => void;
}

export function CollectionSectionTile({
  item,
  selectMode,
  selected,
  grid,
  moveActions,
  onPress,
}: CollectionSectionTileProps) {
  return (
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
      moveActions={moveActions}
    />
  );
}
