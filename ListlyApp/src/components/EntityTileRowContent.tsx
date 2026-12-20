import { TILE_TEST_IDS } from '../constants/testIds';
import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFontSize } from '../hooks/useFontSize';
import { TILE_META_ROW_GAP } from '../constants/layout';
import { ENTITY_KINDS, LIST_KINDS } from '../constants/types';
import { TYPE_SCALE } from '../constants/typography';
import SelectionCheckbox from './SelectionCheckbox';
import {
  TileBadge,
  TileBadgeCluster,
  TileCollection,
  TileName,
  tileStyles,
} from './Tile';
import type { TileEntity } from './EntityTileCardContent';

const ROW_STAR_SIZE = 13;

interface Props {
  entity: TileEntity;
  selectMode: boolean;
  selected: boolean;
  reserveCollectionLine: boolean;
  progress: ReactNode;
  progressSlotWidth: number;
}

/** Inner content of a row-layout entity tile. */
export default function EntityTileRowContent({
  entity,
  selectMode,
  selected,
  reserveCollectionLine,
  progress,
  progressSlotWidth,
}: Props) {
  const fs = useFontSize();

  return (
    <>
      {selectMode ? <SelectionCheckbox selected={selected} /> : null}
      <View style={tileStyles.badgeWrap}>
        <TileBadge icon={entity.icon} color={entity.color} locked={entity.locked} />
      </View>
      <View style={styles.nameColumn}>
        <TileName
          name={entity.name}
          fontSize={fs(TYPE_SCALE.control)}
          style={styles.nameRow}
        />
        {entity.kind === ENTITY_KINDS.list ? (
          <TileCollection collection={entity.collection} reserveLine={reserveCollectionLine} />
        ) : null}
      </View>
      <View testID={TILE_TEST_IDS.meta} style={styles.metaColumn}>
        <TileBadgeCluster
          kind={entity.kind}
          numeric={entity.listKind === LIST_KINDS.numeric}
          pinned={entity.pinned}
          selectMode={selectMode}
          selected={selected}
          starSize={ROW_STAR_SIZE}
        />
        <View
          testID={TILE_TEST_IDS.progressSlot}
          style={[styles.progressSlot, { width: progressSlotWidth }]}
        >
          {progress}
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  nameColumn: {
    flex: 1,
  },
  nameRow: {
    alignSelf: 'stretch',
  },
  metaColumn: {
    flexShrink: 0,
    alignItems: 'flex-end',
    gap: TILE_META_ROW_GAP,
  },
  progressSlot: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});
