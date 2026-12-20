import { DETAIL_TEST_IDS } from '../constants/testIds';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { ICONS } from '../constants/icons';
import { ALPHA_SELECTED, PILL_RADIUS } from './componentStyles';
import { withAlpha } from '../utils/color';
import { SORT_DIRECTIONS, type SortDirection } from '../utils/itemSort';

const SORT_ICON_SIZE = 16;
const SORT_DIRECTION_ICON_SIZE = 14;

interface Props {
  label: string;
  active: boolean;
  direction: SortDirection;
  onPress: () => void;
}

/** Sort-setting chip with its active fill and direction indicator. */
export default function SortChip({ label, active, direction, onPress }: Props) {
  const { activeColors: c } = useConfig();

  return (
    <TouchableOpacity
      testID={DETAIL_TEST_IDS.sortChip}
      onPress={onPress}
      style={[
        styles.button,
        styles.sortChip,
        {
          borderColor: active ? c.primary : c.border,
          // Filled chip: sorting is a setting, not a bulk action.
          backgroundColor: active ? withAlpha(c.primary, ALPHA_SELECTED) : c.surface,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Ionicons name={ICONS.sort} size={SORT_ICON_SIZE} color={active ? c.primary : c.textSecondary} />
      {active ? (
        <Ionicons
          name={direction === SORT_DIRECTIONS.asc ? ICONS.sortAsc : ICONS.sortDesc}
          size={SORT_DIRECTION_ICON_SIZE}
          color={c.primary}
        />
      ) : null}
      <Ionicons name={ICONS.chevronDown} size={SORT_DIRECTION_ICON_SIZE} color={c.textSecondary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: PILL_RADIUS,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  sortChip: {
    paddingHorizontal: 10,
  },
});
