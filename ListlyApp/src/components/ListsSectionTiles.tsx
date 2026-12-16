import Sortable from 'react-native-sortables';
import type { CollectionWithCounts, ListWithCounts } from '../database/types';
import {
  ENTITY_KINDS,
  LIST_VIEW_MODES,
  TILE_LAYOUTS,
  type ListViewMode,
} from '../constants/types';
import { ZONE_MIN_ACTIVATION_DISTANCE } from './componentStyles';
import EntityTile, { type TileMoveActions } from './EntityTile';

interface ListSectionTileProps {
  item: ListWithCounts;
  mode: ListViewMode;
  selectMode: boolean;
  selected: boolean;
  grid: boolean;
  locked: boolean;
  collection?: CollectionWithCounts;
  pinZoneHint: boolean;
  moveActions?: TileMoveActions;
  onPress: (item: ListWithCounts) => void;
}

export function ListSectionTile({
  item,
  mode,
  selectMode,
  selected,
  grid,
  locked,
  collection,
  pinZoneHint,
  moveActions,
  onPress,
}: ListSectionTileProps) {
  return (
    <EntityTile
      entity={{
        id: item.id,
        kind: ENTITY_KINDS.list,
        name: item.name,
        color: item.color,
        icon: item.icon,
        pinned: item.pinned,
        completed: item.completed,
        total: item.total,
        locked,
        listKind: item.kind,
        collection,
      }}
      layout={grid ? TILE_LAYOUTS.card : TILE_LAYOUTS.row}
      selectMode={selectMode}
      selected={selected}
      onPress={() => onPress(item)}
      reserveCollectionLine={mode === LIST_VIEW_MODES.lists}
      pinZoneHint={pinZoneHint}
      moveActions={moveActions}
    />
  );
}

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
