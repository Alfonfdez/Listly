import { useWindowDimensions, View, StyleSheet } from 'react-native';
import { CARD_BORDER_RADIUS, ALPHA_TINT, ALPHA_SELECTED, ALPHA_PIN_HINT } from './componentStyles';
import { TILE_META_ROW_GAP, TILE_PROGRESS_SLOT_WIDTH } from '../constants/layout';
import { TRANSPARENT } from '../constants/themes';
import { withAlpha } from '../utils/color';
import SelectionCheckbox from './SelectionCheckbox';
import {
  TileShell,
  TileName,
  TileBadgeCluster,
  TileCollection,
  TileProgress,
  TileBadge,
  tileStyles,
} from './Tile';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import type { Flag } from '../utils/flags';
import {
  ENTITY_KINDS,
  LIST_KINDS,
  TILE_LAYOUTS,
  type EntityKind,
  type ListKind,
  type TileLayout,
} from '../constants/types';
import { TYPE_SCALE } from '../constants/typography';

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
  layout: TileLayout;
  selectMode: boolean;
  selected: boolean;
  onPress: () => void;
  reserveCollectionLine?: boolean;
  dropTarget?: boolean;
  // While dragging a non-pinned card, the pinned block is tinted to hint
  // "drop here to pin" (spec 021 §5).
  pinZoneHint?: boolean;
  /** Screen-reader reordering (the drag gesture is not available there). */
  moveActions?: TileMoveActions;
}

export interface TileMoveActions {
  up?: () => void;
  down?: () => void;
}

const ROW_STAR_SIZE = 13;

export default function EntityTile({
  entity,
  layout,
  selectMode,
  selected,
  onPress,
  reserveCollectionLine = false,
  dropTarget = false,
  pinZoneHint = false,
  moveActions,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const { fontScale } = useWindowDimensions();
  const labels = useLabels();

  const isCard = layout === TILE_LAYOUTS.card;
  const isCollection = entity.kind === ENTITY_KINDS.collection;
  const showCollection = entity.kind === ENTITY_KINDS.list;
  const numeric = entity.listKind === LIST_KINDS.numeric;
  const rowProgressFont = fs(TYPE_SCALE.label);
  const progressFont = isCard ? fs(TYPE_SCALE.caption) : rowProgressFont;
  const progressSlotWidth = Math.ceil(
    TILE_PROGRESS_SLOT_WIDTH * (rowProgressFont / TYPE_SCALE.label) * fontScale,
  );
  const progress = (
    <TileProgress
      completed={entity.completed}
      total={entity.total}
      fontSize={progressFont}
      hidden={entity.locked}
    />
  );

  const actions: { name: string; label: string; run: () => void }[] = [];
  if (moveActions?.up) actions.push({ name: 'moveUp', label: labels.list_move_up, run: moveActions.up });
  if (moveActions?.down) actions.push({ name: 'moveDown', label: labels.list_move_down, run: moveActions.down });

  return (
    <TileShell
      name={entity.name}
      selectMode={selectMode}
      selected={selected}
      locked={entity.locked}
      onPress={onPress}
      dropTarget={dropTarget}
      accessibilityHint={dropTarget ? labels.home_drop_hint : undefined}
      accessibilityActions={actions.length > 0 ? actions.map(action => ({ name: action.name, label: action.label })) : undefined}
      onAccessibilityAction={actions.length > 0
        ? event => actions.find(action => action.name === event.nativeEvent.actionName)?.run()
        : undefined}
      style={[
        isCard ? styles.card : styles.row,
        isCollection && styles.clip,
        { backgroundColor: withAlpha(entity.color, selectMode && selected ? ALPHA_SELECTED : ALPHA_TINT) },
        pinZoneHint && { borderColor: c.primary, backgroundColor: withAlpha(c.primary, ALPHA_PIN_HINT) },
      ]}
    >
      {isCollection ? (
        <View style={[isCard ? styles.accentTop : styles.accentLeft, { backgroundColor: entity.color }]} />
      ) : null}
      {isCard ? (
        <>
          <TileBadgeCluster
            kind={entity.kind}
            numeric={numeric}
            pinned={entity.pinned}
            selectMode={selectMode}
            selected={selected}
            selectionChip
            style={tileStyles.cardBadgeCluster}
          />
          <TileBadge icon={entity.icon} color={entity.color} locked={entity.locked} />
          <TileName name={entity.name} fontSize={fs(TYPE_SCALE.body)} />
          {showCollection ? (
            <TileCollection collection={entity.collection} reserveLine={reserveCollectionLine} />
          ) : null}
          {progress}
        </>
      ) : (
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
            {showCollection ? (
              <TileCollection collection={entity.collection} reserveLine={reserveCollectionLine} />
            ) : null}
          </View>
          <View testID="tile-meta" style={styles.metaColumn}>
            <TileBadgeCluster
              kind={entity.kind}
              numeric={numeric}
              pinned={entity.pinned}
              selectMode={selectMode}
              selected={selected}
              starSize={ROW_STAR_SIZE}
            />
            <View
              testID="tile-progress-slot"
              style={[styles.progressSlot, { width: progressSlotWidth }]}
            >
              {progress}
            </View>
          </View>
        </>
      )}
    </TileShell>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: CARD_BORDER_RADIUS,
    paddingVertical: 16,
    paddingHorizontal: 14,
    alignItems: 'flex-start',
    gap: 10,
    borderWidth: 1,
    borderColor: TRANSPARENT,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: CARD_BORDER_RADIUS,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: TRANSPARENT,
  },
  clip: {
    overflow: 'hidden',
  },
  accentTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  accentLeft: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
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
