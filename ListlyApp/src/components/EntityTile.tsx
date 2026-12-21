import { useWindowDimensions, View } from 'react-native';
import { ALPHA_TINT, ALPHA_SELECTED, ALPHA_PIN_HINT } from './componentStyles';
import { withAlpha } from '../utils/color';
import { buildTileMoveActions, tileProgressSlotWidth } from '../utils/entityTile';
import { TileShell, TileProgress } from './Tile';
import { tileStyles } from './tileStyles';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import {
  ENTITY_KINDS,
  TILE_LAYOUTS,
  type TileLayout,
} from '../constants/types';
import { TYPE_SCALE } from '../constants/typography';
import EntityTileCardContent, { type TileEntity } from './EntityTileCardContent';
import EntityTileRowContent from './EntityTileRowContent';

export type { TileEntity } from './EntityTileCardContent';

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
  const { config, activeColors: c } = useConfig();
  const fs = useFontSize();
  const { fontScale } = useWindowDimensions();
  const labels = useLabels();

  const isCard = layout === TILE_LAYOUTS.card;
  const isCollection = entity.kind === ENTITY_KINDS.collection;
  const progressFont = isCard ? fs(TYPE_SCALE.caption) : fs(TYPE_SCALE.label);
  const progressSlotWidth = tileProgressSlotWidth(config.textSize, fontScale);
  const progress = (
    <TileProgress
      completed={entity.completed}
      total={entity.total}
      fontSize={progressFont}
      hidden={entity.locked}
    />
  );

  const actions = buildTileMoveActions({ moveActions, labels });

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
        isCard ? tileStyles.shellCard : tileStyles.shellRow,
        isCollection && tileStyles.shellClip,
        { backgroundColor: withAlpha(entity.color, selectMode && selected ? ALPHA_SELECTED : ALPHA_TINT) },
        pinZoneHint && { borderColor: c.primary, backgroundColor: withAlpha(c.primary, ALPHA_PIN_HINT) },
      ]}
    >
      {isCollection ? (
        <View style={[isCard ? tileStyles.accentTop : tileStyles.accentLeft, { backgroundColor: entity.color }]} />
      ) : null}
      {isCard ? (
        <EntityTileCardContent
          entity={entity}
          selectMode={selectMode}
          selected={selected}
          reserveCollectionLine={reserveCollectionLine}
          progress={progress}
        />
      ) : (
        <EntityTileRowContent
          entity={entity}
          selectMode={selectMode}
          selected={selected}
          reserveCollectionLine={reserveCollectionLine}
          progress={progress}
          progressSlotWidth={progressSlotWidth}
        />
      )}
    </TileShell>
  );
}
