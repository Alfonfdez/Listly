import { StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import { ALPHA_SELECTED, HIT_SLOP, PRESSED_OPACITY } from './componentStyles';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { withAlpha } from '../utils/color';
import SortablePressable from './SortablePressable';

const EDIT_BUTTON_SIZE = 30;

interface Props {
  onPress: () => void;
}

/** Circular edit button shown at the right of an item row name. */
export default function ItemRowEditButton({ onPress }: Props) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();

  return (
    <SortablePressable
      style={[styles.editButton, { backgroundColor: withAlpha(c.primary, ALPHA_SELECTED) }]}
      onPress={onPress}
      activeOpacity={PRESSED_OPACITY}
      accessibilityRole="button"
      accessibilityLabel={labels.item_edit_title}
      hitSlop={HIT_SLOP}
    >
      <Ionicons name={ICONS.edit} size={ICON_SIZES.xs} color={c.primary} />
    </SortablePressable>
  );
}

const styles = StyleSheet.create({
  editButton: {
    width: EDIT_BUTTON_SIZE,
    height: EDIT_BUTTON_SIZE,
    borderRadius: EDIT_BUTTON_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
