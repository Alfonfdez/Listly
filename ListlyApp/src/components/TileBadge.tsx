import { TILE_TEST_IDS } from '../constants/testIds';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { TILE_BADGE_SIZE, tileStyles } from './tileStyles';
import EntityIconBadge from './EntityIconBadge';

const LOCK_ICON_SIZE = 10;

interface Props {
  icon: string;
  color: string;
  locked?: boolean;
}

export function TileBadge({ icon, color, locked = false }: Props) {
  const { activeColors: c } = useConfig();

  return (
    <View style={tileStyles.badgeWrap}>
      <EntityIconBadge icon={icon} color={color} size={TILE_BADGE_SIZE} iconSize={ICON_SIZES.lg} />
      {locked ? (
        <View
          testID={TILE_TEST_IDS.lock}
          accessible={false}
          style={[
            tileStyles.lockBadge,
            { backgroundColor: c.surface, borderColor: c.border },
          ]}
        >
          <Ionicons name={ICONS.lockFilled} size={LOCK_ICON_SIZE} color={c.textSecondary} />
        </View>
      ) : null}
    </View>
  );
}
