import { StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HIT_SLOP } from './componentStyles';
import { ICON_SIZES } from '../constants/icons';
import { SPACING } from '../constants/layout';
import type { IconName } from '../constants/types';

interface Props {
  icon: IconName;
  accessibilityLabel: string;
  color: string;
  onPress: () => void;
}

/** Icon-only action button used by the list-detail header controls. */
export default function ListHeaderActionButton({
  icon,
  accessibilityLabel,
  color,
  onPress,
}: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.button}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={HIT_SLOP}
    >
      <Ionicons name={icon} size={ICON_SIZES.md} color={color} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    padding: SPACING.xs,
  },
});
