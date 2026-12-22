import { StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import { BUTTON_BORDER_RADIUS, fieldSurface } from './componentStyles';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { SPACING } from '../constants/layout';

interface Props {
  expanded: boolean;
  height: number;
  onPress: () => void;
}

/** Details/note toggle button of the inline add-item composer. */
export default function AddItemDetailsToggle({ expanded, height, onPress }: Props) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.noteToggle, fieldSurface(c), { height }]}
      accessibilityRole="button"
      accessibilityLabel={labels.item_add_note_toggle}
    >
      <Ionicons
        name={ICONS.chevronDown}
        size={ICON_SIZES.sm}
        color={c.textSecondary}
        style={expanded ? styles.chevronOpen : undefined}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  noteToggle: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: SPACING.smMid,
  },
  chevronOpen: {
    transform: [{ rotate: '180deg' }],
  },
});
