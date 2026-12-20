import { SELECTION_TEST_IDS } from '../constants/testIds';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { SELECTION_BAR_GAP } from '../utils/selectionBar';
import { STACKED_COLUMN } from './componentStyles';
import type { IconName } from '../constants/types';
import { ICONS } from '../constants/icons';
import SelectionBarActionButton from './SelectionBarActionButton';

interface Props {
  disabled: boolean;
  compact: boolean;
  stacked: boolean;
  measure: (index: number) => (event: LayoutChangeEvent) => void;
  onRowLayout: (event: LayoutChangeEvent) => void;
  deleteLabel: string;
  deleteAccessibilityLabel?: string;
  onDelete: () => void;
  cancelLabel: string;
  cancelAccessibilityLabel?: string;
  onCancel: () => void;
  onPin?: () => void;
  pinLabel?: string;
  pinIcon?: IconName;
  pinAccessibilityLabel?: string;
}

/** Delete, optional pin and cancel buttons for the selection action bar. */
export default function SelectionBarActions({
  disabled,
  compact,
  stacked,
  measure,
  onRowLayout,
  deleteLabel,
  deleteAccessibilityLabel,
  onDelete,
  cancelLabel,
  cancelAccessibilityLabel,
  onCancel,
  onPin,
  pinLabel,
  pinIcon = ICONS.star,
  pinAccessibilityLabel,
}: Props) {
  const hasPin = Boolean(onPin);

  return (
    <View
      testID={SELECTION_TEST_IDS.actions}
      style={[styles.actions, stacked && styles.actionsStacked]}
      onLayout={onRowLayout}
    >
      <SelectionBarActionButton
        variant="delete"
        label={deleteLabel}
        accessibilityLabel={deleteAccessibilityLabel ?? deleteLabel}
        disabled={disabled}
        compact={compact}
        stacked={stacked}
        onPress={onDelete}
        onLayout={measure(0)}
      />
      {onPin ? (
        <SelectionBarActionButton
          variant="pin"
          label={pinLabel ?? ''}
          accessibilityLabel={pinAccessibilityLabel ?? pinLabel ?? ''}
          icon={pinIcon}
          disabled={disabled}
          compact={compact}
          stacked={stacked}
          onPress={onPin}
          onLayout={measure(1)}
        />
      ) : null}
      <SelectionBarActionButton
        variant="cancel"
        label={cancelLabel}
        accessibilityLabel={cancelAccessibilityLabel ?? cancelLabel}
        compact={compact}
        stacked={stacked}
        hasPin={hasPin}
        onPress={onCancel}
        onLayout={measure(onPin ? 2 : 1)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: SELECTION_BAR_GAP,
    marginTop: 12,
  },
  actionsStacked: {
    ...STACKED_COLUMN,
  },
});
