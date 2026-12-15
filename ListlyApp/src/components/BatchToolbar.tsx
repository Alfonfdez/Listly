import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { useStackedLayout } from '../hooks/useStackedLayout';
import { ICONS } from '../constants/icons';
import { ALPHA_SELECTED, PILL_RADIUS } from './componentStyles';
import { withAlpha } from '../utils/color';
import { SORT_DIRECTIONS, type SortDirection } from '../utils/itemSort';
import type { IconName } from '../constants/types';
import { FONT_WEIGHT } from '../constants/typography';

const SORT_ICON_SIZE = 16;
const SORT_DIRECTION_ICON_SIZE = 14;
const BULK_ICON_SIZE = 16;
const BULK_LABEL_FONT_SIZE = 13;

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

interface BulkAction {
  key: string;
  icon: IconName;
  label: string;
  accessibilityLabel: string;
  disabled: boolean;
  tone: string;
  onPress: () => void;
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
  const fs = useFontSize();
  const labels = useLabels();
  const stacked = useStackedLayout();

  const bulkActions: BulkAction[] = [
    {
      key: 'complete',
      icon: ICONS.completeAll,
      label: labels.item_complete_all,
      accessibilityLabel: labels.item_complete_all_a11y,
      disabled: done === total,
      tone: c.primary,
      onPress: onCompleteAll,
    },
    {
      key: 'uncomplete',
      icon: ICONS.uncompleteAll,
      label: labels.item_uncomplete_all,
      accessibilityLabel: labels.item_uncomplete_all_a11y,
      disabled: done === 0,
      tone: c.primary,
      onPress: onUncompleteAll,
    },
    {
      key: 'clear',
      icon: ICONS.clearCompleted,
      label: labels.item_clear_completed,
      accessibilityLabel: labels.item_clear_completed_a11y,
      disabled: done === 0,
      tone: c.red,
      onPress: onClearCompleted,
    },
  ];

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
        {bulkActions.map(action => {
          const color = action.disabled ? c.textSecondary : action.tone;
          return (
            <TouchableOpacity
              key={action.key}
              onPress={action.onPress}
              disabled={action.disabled}
              style={[
                styles.button,
                styles.bulkButton,
                stacked && styles.bulkButtonStacked,
                { borderColor: c.border },
              ]}
              accessibilityRole="button"
              accessibilityLabel={action.accessibilityLabel}
            >
              <Ionicons name={action.icon} size={BULK_ICON_SIZE} color={color} />
              <Text
                numberOfLines={1}
                style={[styles.label, { color, fontSize: fs(BULK_LABEL_FONT_SIZE) }]}
              >
                {action.label}
              </Text>
            </TouchableOpacity>
          );
        })}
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
  bulkButton: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 6,
    minWidth: 0,
  },
  bulkButtonStacked: {
    flexBasis: '42%',
    flexGrow: 1,
  },
  label: {
    fontWeight: FONT_WEIGHT.semibold,
    flexShrink: 1,
  },
});
