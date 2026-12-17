import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { HIT_SLOP } from './componentStyles';
import { ICONS, ICON_SIZES } from '../constants/icons';
import EntityIconBadge from './EntityIconBadge';
import type { IconName } from '../constants/types';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';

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
      <EntityIconBadge icon={icon} color={color} size={ICON_BADGE_SIZE} iconSize={ICON_SIZES.xl} />
      <Text
        style={[styles.name, { color: c.text, fontSize: fs(TYPE_SCALE.heading) }]}
        numberOfLines={2}
        ellipsizeMode="tail"
      >
        {name}
      </Text>
      <Pressable
        onPress={onEdit}
        style={styles.editButton}
        accessibilityRole="button"
        accessibilityLabel={editAccessibilityLabel}
        hitSlop={HIT_SLOP}
      >
        <Ionicons name={ICONS.edit} size={ICON_SIZES.md} color={c.text} />
      </Pressable>
    </View>
  );
}

const ICON_BADGE_SIZE = 44;

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  name: {
    flex: 1,
    fontWeight: FONT_WEIGHT.bold,
  },
  editButton: {
    padding: 6,
  },
});
