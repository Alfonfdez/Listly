import { StyleSheet, Text, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { withAlpha } from '../utils/color';
import { ALPHA_TINT, OPTION_ICON_BADGE_SIZE, SMALL_BORDER_RADIUS } from './componentStyles';
import EntityIconBadge from './EntityIconBadge';
import { ICON_SIZES } from '../constants/icons';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import { SPACING } from '../constants/layout';

interface Props {
  icon: string;
  color: string;
  name: string;
}

/** One deleted-collection row with its tinted surface and icon badge. */
export default function CollectionDeleteRow({ icon, color, name }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <View style={[styles.row, { backgroundColor: withAlpha(color, ALPHA_TINT) }]}>
      <EntityIconBadge
        icon={icon}
        color={color}
        size={OPTION_ICON_BADGE_SIZE}
        iconSize={ICON_SIZES.xs}
      />
      <Text style={[styles.rowName, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]} numberOfLines={1}>
        {name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.xsMid,
    paddingHorizontal: SPACING.smMid,
    borderRadius: SMALL_BORDER_RADIUS,
  },
  rowName: {
    flex: 1,
    fontWeight: FONT_WEIGHT.semibold,
  },
});
