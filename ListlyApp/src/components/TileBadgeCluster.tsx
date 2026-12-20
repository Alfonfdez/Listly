import { TILE_TEST_IDS } from '../constants/testIds';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import { ICONS } from '../constants/icons';
import { isOn } from '../utils/flags';
import type { EntityKind } from '../constants/types';
import NumericBadge from './NumericBadge';
import SelectionChip from './SelectionChip';
import TypeBadge from './TypeBadge';
import type { Flag } from '../utils/flags';
import { tileStyles } from './tileStyles';

interface TilePinProps {
  pinned: Flag;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

/** Fixed-width pin slot; the empty slot keeps columns aligned when unpinned. */
function TilePin({ pinned, size = 14, style }: TilePinProps) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();

  return (
    <View testID={TILE_TEST_IDS.pinSlot} style={[tileStyles.pinSlot, style]}>
      {isOn(pinned) ? (
        <Ionicons name={ICONS.star} size={size} color={c.star} accessibilityLabel={labels.home_pinned} />
      ) : null}
    </View>
  );
}

export interface TileBadgeClusterProps {
  kind: EntityKind;
  numeric: boolean;
  pinned: Flag;
  selectMode: boolean;
  selected: boolean;
  starSize?: number;
  /** Cards show the selection chip in the type slot; rows use their leading checkbox. */
  selectionChip?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Fixed top-right cluster: pin slot, numeric badge slot and type badge slot. */
export function TileBadgeCluster({
  kind,
  numeric,
  pinned,
  selectMode,
  selected,
  starSize = 14,
  selectionChip = false,
  style,
}: TileBadgeClusterProps) {
  return (
    <View testID={TILE_TEST_IDS.badgeCluster} style={[tileStyles.badgeCluster, style]}>
      <TilePin pinned={pinned} size={starSize} />
      <View testID={TILE_TEST_IDS.numericSlot} style={tileStyles.badgeSlot}>
        {!selectMode && numeric ? <NumericBadge /> : null}
      </View>
      <View testID={TILE_TEST_IDS.typeSlot} style={tileStyles.badgeSlot}>
        {!selectMode ? <TypeBadge type={kind} /> : selectionChip ? <SelectionChip selected={selected} /> : null}
      </View>
    </View>
  );
}
