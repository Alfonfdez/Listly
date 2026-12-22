import { StyleSheet, Text, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { ICON_SIZES } from '../constants/icons';
import EntityIconBadge from './EntityIconBadge';
import DetailEditButton from './DetailEditButton';
import { DETAIL_ICON_BADGE_SIZE } from './componentStyles';
import type { IconName } from '../constants/types';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import { SPACING } from '../constants/layout';

interface Props {
  icon: IconName;
  color: string;
  name: string;
  editAccessibilityLabel: string;
  onEdit: () => void;
}

/** Header title row: entity badge, two-line name and edit action. */
export default function DetailTitleRow({
  icon,
  color,
  name,
  editAccessibilityLabel,
  onEdit,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <View style={styles.titleRow}>
      <EntityIconBadge icon={icon} color={color} size={DETAIL_ICON_BADGE_SIZE} iconSize={ICON_SIZES.xl} />
      <Text
        style={[styles.name, { color: c.text, fontSize: fs(TYPE_SCALE.heading) }]}
        numberOfLines={2}
        ellipsizeMode="tail"
      >
        {name}
      </Text>
      <DetailEditButton
        accessibilityLabel={editAccessibilityLabel}
        onPress={onEdit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  name: {
    flex: 1,
    fontWeight: FONT_WEIGHT.bold,
  },
});
