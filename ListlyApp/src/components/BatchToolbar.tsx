import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import { useStackedLayout } from '../hooks/useStackedLayout';
import { ICONS } from '../constants/icons';
import { ALPHA_SELECTED, PILL_RADIUS } from './componentStyles';
import BatchActionButton from './BatchActionButton';
import { withAlpha } from '../utils/color';
import { SORT_DIRECTIONS, type SortDirection } from '../utils/itemSort';
import { buildBatchActions } from '../utils/batchActions';

const SORT_ICON_SIZE = 16;
const SORT_DIRECTION_ICON_SIZE = 14;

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
  const { activeColors: c } = useConfig();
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
    <View testID="list-batch-area" style={styles.area}>
      <View style={[styles.row, stacked && styles.rowStacked]}>
        <TouchableOpacity
          testID="sort-chip"
          onPress={onOpenSort}
          style={[
            styles.button,
            styles.sortChip,
            {
              borderColor: sortActive ? c.primary : c.border,
              // Filled chip: sorting is a setting, not a bulk action.
              backgroundColor: sortActive ? withAlpha(c.primary, ALPHA_SELECTED) : c.surface,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel={sortLabel}
        >
          <Ionicons name={ICONS.sort} size={SORT_ICON_SIZE} color={sortActive ? c.primary : c.textSecondary} />
          {sortActive ? (
            <Ionicons
              name={sortDirection === SORT_DIRECTIONS.asc ? ICONS.sortAsc : ICONS.sortDesc}
              size={SORT_DIRECTION_ICON_SIZE}
              color={c.primary}
            />
          ) : null}
          <Ionicons name={ICONS.chevronDown} size={SORT_DIRECTION_ICON_SIZE} color={c.textSecondary} />
        </TouchableOpacity>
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
    paddingHorizontal: 12,
    paddingTop: 6,
    paddingBottom: 8,
  },
  // Sort + All/None/Clear on a single line: no wrapping, tighter gap, and the
  // three label pills share the remaining width evenly (`flex: 1`), so the row
  // never spills to a second line at 375px in any language.
  row: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    gap: 6,
  },
  rowStacked: {
    flexWrap: 'wrap',
  },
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
