import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import SelectionCheckbox from './SelectionCheckbox';
import { GRID_GAP } from './componentStyles';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';

const ROW_PADDING_VERTICAL = 10;
const ROW_PADDING_HORIZONTAL = 16;
const DIVIDER_WIDTH = 1;

interface Props {
  allSelected: boolean;
  countLabel: string;
  selectAllLabel: string;
  deselectAllLabel: string;
  onToggle: () => void;
}

/**
 * "Select all / Deselect all" row shown above a list in select mode. It always
 * acts on the currently visible keys, so search/filter changes stay coherent.
 */
export default function SelectAllRow({
  allSelected,
  countLabel,
  selectAllLabel,
  deselectAllLabel,
  onToggle,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <TouchableOpacity
      testID="select-all-row"
      style={[styles.row, { borderBottomColor: c.border }]}
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: allSelected }}
    >
      <SelectionCheckbox selected={allSelected} />
      <Text
        style={[styles.label, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]}
        numberOfLines={1}
      >
        {allSelected ? deselectAllLabel : selectAllLabel}
      </Text>
      <Text style={[styles.count, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
        {countLabel}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: GRID_GAP,
    paddingVertical: ROW_PADDING_VERTICAL,
    paddingHorizontal: ROW_PADDING_HORIZONTAL,
    borderBottomWidth: DIVIDER_WIDTH,
  },
  label: {
    flex: 1,
    fontWeight: FONT_WEIGHT.semibold,
  },
  count: {
    fontWeight: FONT_WEIGHT.medium,
  },
});
