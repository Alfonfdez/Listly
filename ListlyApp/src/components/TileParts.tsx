import {
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { tileStyles } from './tileStyles';

// Tile names wrap to two lines; the row always reserves two lines of height so
// cards and list rows stay the same height whether a name is 1 or 2 lines.
const TILE_NAME_MAX_LINES = 2;
const TILE_NAME_LINE_HEIGHT_RATIO = 1.25;

interface TileNameProps {
  name: string;
  fontSize: number;
  style?: StyleProp<ViewStyle>;
}

export function TileName({ name, fontSize, style }: TileNameProps) {
  const { activeColors: c } = useConfig();
  const lineHeight = Math.round(fontSize * TILE_NAME_LINE_HEIGHT_RATIO);
  // Reserve two lines of height whether the name is one or two lines long, so
  // every card/row tile keeps the same height across the grid/list layouts.
  const reservedHeight = lineHeight * TILE_NAME_MAX_LINES;

  return (
    <View testID="tile-name" style={[tileStyles.nameRow, { minHeight: reservedHeight }, style]}>
      <Text
        style={[tileStyles.name, { color: c.text, fontSize, lineHeight }]}
        numberOfLines={TILE_NAME_MAX_LINES}
      >
        {name}
      </Text>
    </View>
  );
}

export { TileProgress, type TileProgressProps } from './TileProgress';
export { TileCollection, type TileCollectionProps } from './TileCollection';
export { TileBadge } from './TileBadge';
export { TileBadgeCluster, type TileBadgeClusterProps } from './TileBadgeCluster';
