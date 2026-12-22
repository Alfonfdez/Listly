import { DETAIL_TEST_IDS } from '../constants/testIds';
import { StyleSheet, View } from 'react-native';
import { useLabels } from '../hooks/useLabels';
import { useStackedLayout } from '../hooks/useStackedLayout';
import BatchActionButton from './BatchActionButton';
import SortChip from './SortChip';
import type { SortDirection } from '../utils/itemSort';
import { buildBatchActions } from '../utils/batchActions';
import { SPACING } from '../constants/layout';

interface Props {
  sortLabel: string;
  sortActive: boolean;
  sortDirection: SortDirection;
  done: number;
  total: number;
  onOpenSort: () => void;
  onCompleteAll: () => void;
  onUncompleteAll: () => void;
  onClearCompleted: () => void;
}

/**
 * Item-level toolbar: the sort setting (filled, so it reads as a control) plus
 * the three bulk actions (transparent outline pills).
 */
export default function BatchToolbar({
  sortLabel,
  sortActive,
  sortDirection,
  done,
  total,
  onOpenSort,
  onCompleteAll,
  onUncompleteAll,
  onClearCompleted,
}: Props) {
  const labels = useLabels();
  const stacked = useStackedLayout();

  const bulkActions = buildBatchActions({
    done,
    total,
    labels,
    onCompleteAll,
    onUncompleteAll,
    onClearCompleted,
  });

  return (
    <View testID={DETAIL_TEST_IDS.listBatchArea} style={styles.area}>
      <View style={[styles.row, stacked && styles.rowStacked]}>
        <SortChip
          label={sortLabel}
          active={sortActive}
          direction={sortDirection}
          onPress={onOpenSort}
        />
        {bulkActions.map(action => (
          <BatchActionButton
            key={action.key}
            icon={action.icon}
            label={action.label}
            accessibilityLabel={action.accessibilityLabel}
            disabled={action.disabled}
            tone={action.tone}
            stacked={stacked}
            onPress={action.onPress}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  area: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xsMid,
    paddingBottom: SPACING.sm,
  },
  // Sort + All/None/Clear on a single line: no wrapping, tighter gap, and the
  // three label pills share the remaining width evenly (`flex: 1`), so the row
  // never spills to a second line at 375px in any language.
  row: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    gap: SPACING.xsMid,
  },
  rowStacked: {
    flexWrap: 'wrap',
  },
});
