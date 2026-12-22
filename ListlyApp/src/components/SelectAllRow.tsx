import { DETAIL_TEST_IDS } from '../constants/testIds';
import { Text, TouchableOpacity, StyleSheet, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useStackedLayout } from '../hooks/useStackedLayout';
import SelectionCheckbox from './SelectionCheckbox';
import { GRID_GAP, STACKED_CONTROL } from './componentStyles';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from './textStyles';
import { SPACING } from '../constants/layout';

const ROW_PADDING_VERTICAL = SPACING.smMid;
const ROW_PADDING_HORIZONTAL = SPACING.lg;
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
  const stacked = useStackedLayout();

  return (
    <TouchableOpacity
      testID={DETAIL_TEST_IDS.selectAllRow}
      style={[styles.row, { borderBottomColor: c.border }]}
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: allSelected }}
    >
      <SelectionCheckbox selected={allSelected} />
      <View style={[styles.content, stacked && styles.contentStacked]}>
        <Text
          style={[styles.label, stacked && styles.labelStacked, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]}
          numberOfLines={stacked ? 2 : 1}
        >
          {allSelected ? deselectAllLabel : selectAllLabel}
        </Text>
        <Text style={[textWeightStyles.medium, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
          {countLabel}
        </Text>
      </View>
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
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: GRID_GAP,
  },
  contentStacked: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: SPACING.xs,
  },
  label: {
    flex: 1,
    fontWeight: FONT_WEIGHT.semibold,
  },
  labelStacked: {
    ...STACKED_CONTROL,
  },
});
