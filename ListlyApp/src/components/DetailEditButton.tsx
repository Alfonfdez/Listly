import { Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { HIT_SLOP } from './componentStyles';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { SPACING } from '../constants/layout';

interface Props {
  accessibilityLabel: string;
  onPress: () => void;
}

/** Icon-only edit button at the end of a detail header title row. */
export default function DetailEditButton({ accessibilityLabel, onPress }: Props) {
  const { activeColors: c } = useConfig();

  return (
    <Pressable
      onPress={onPress}
      style={styles.editButton}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={HIT_SLOP}
    >
      <Ionicons name={ICONS.edit} size={ICON_SIZES.md} color={c.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  editButton: {
    padding: SPACING.xsMid,
  },
});
