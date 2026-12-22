import { SELECTION_TEST_IDS } from '../constants/testIds';
import { View, Text, StyleSheet } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useSelectionActionBar } from '../hooks/useSelectionActionBar';
import type { IconName } from '../constants/types';
import { TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from './textStyles';
import SelectionBarActions from './SelectionBarActions';
import { SPACING } from '../constants/layout';

export { initialCompactSelectionBar, selectionBarNeedsCompact } from '../utils/selectionBar';

interface Props {
  selectedCount: number;
  countLabel: string;
  deleteLabel: string;
  cancelLabel: string;
  onDelete: () => void;
  onCancel: () => void;
  deleteAccessibilityLabel?: string;
  cancelAccessibilityLabel?: string;
  onPin?: () => void;
  pinLabel?: string;
  pinIcon?: IconName;
  pinAccessibilityLabel?: string;
}

export default function SelectionActionBar({
  selectedCount,
  countLabel,
  deleteLabel,
  cancelLabel,
  onDelete,
  onCancel,
  deleteAccessibilityLabel,
  cancelAccessibilityLabel,
  onPin,
  pinLabel,
  pinIcon,
  pinAccessibilityLabel,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const disabled = selectedCount === 0;
  const buttonCount = onPin ? 3 : 2;
  const { compact, stacked, measure, onRowLayout } = useSelectionActionBar({ buttonCount });

  return (
    <View style={[styles.bar, { backgroundColor: c.surface, borderTopColor: c.border }]}>
      <Text
        testID={SELECTION_TEST_IDS.count}
        accessibilityLiveRegion="polite"
        style={[textWeightStyles.semibold, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]}
      >
        {countLabel}
      </Text>
      <SelectionBarActions
        disabled={disabled}
        compact={compact}
        stacked={stacked}
        measure={measure}
        onRowLayout={onRowLayout}
        deleteLabel={deleteLabel}
        deleteAccessibilityLabel={deleteAccessibilityLabel}
        onDelete={onDelete}
        cancelLabel={cancelLabel}
        cancelAccessibilityLabel={cancelAccessibilityLabel}
        onCancel={onCancel}
        onPin={onPin}
        pinLabel={pinLabel}
        pinIcon={pinIcon}
        pinAccessibilityLabel={pinAccessibilityLabel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
    borderTopWidth: 1,
  },
});
