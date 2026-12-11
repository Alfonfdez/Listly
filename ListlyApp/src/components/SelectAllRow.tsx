import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import SelectionCheckbox from './SelectionCheckbox';
import { TYPE_SCALE } from '../constants/typography';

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
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  label: {
    flex: 1,
    fontWeight: '600',
  },
  count: {
    fontWeight: '500',
  },
});
