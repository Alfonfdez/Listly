import { type ReactNode } from 'react';
import { useFontSize } from '../hooks/useFontSize';
import type { Flag } from '../utils/flags';
import {
  ENTITY_KINDS,
  LIST_KINDS,
  type EntityKind,
  type ListKind,
} from '../constants/types';
import { TYPE_SCALE } from '../constants/typography';
import {
  TileBadge,
  TileBadgeCluster,
  TileCollection,
  TileName,
  tileStyles,
} from './Tile';

export interface TileEntity {
  id: number;
  kind: EntityKind;
  name: string;
  color: string;
  icon: string;
  pinned: Flag;
  completed: number;
  total: number;
  locked?: boolean;
  listKind?: ListKind;
  collection?: { name: string; color: string };
}

interface Props {
  entity: TileEntity;
  selectMode: boolean;
  selected: boolean;
  reserveCollectionLine: boolean;
  progress: ReactNode;
}

/** Inner content of a card-layout entity tile. */
export default function EntityTileCardContent({
  entity,
  selectMode,
  selected,
  reserveCollectionLine,
  progress,
}: Props) {
  const fs = useFontSize();

  return (
    <>
      <TileBadgeCluster
        kind={entity.kind}
        numeric={entity.listKind === LIST_KINDS.numeric}
        pinned={entity.pinned}
        selectMode={selectMode}
        selected={selected}
        selectionChip
        style={tileStyles.cardBadgeCluster}
      />
      <TileBadge icon={entity.icon} color={entity.color} locked={entity.locked} />
      <TileName name={entity.name} fontSize={fs(TYPE_SCALE.body)} />
      {entity.kind === ENTITY_KINDS.list ? (
        <TileCollection collection={entity.collection} reserveLine={reserveCollectionLine} />
      ) : null}
      {progress}
    </>
  );
}
