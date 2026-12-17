import { View, Text, StyleSheet } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useSelectionActionBar } from '../hooks/useSelectionActionBar';
import { SELECTION_BAR_GAP } from '../utils/selectionBar';
import { STACKED_COLUMN } from './componentStyles';
import type { IconName } from '../constants/types';
import { TYPE_SCALE } from '../constants/typography';
import { ICONS } from '../constants/icons';
import { textWeightStyles } from './textStyles';
import SelectionActionButton from './SelectionActionButton';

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
  pinIcon = ICONS.star,
  pinAccessibilityLabel,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const disabled = selectedCount === 0;
  const buttonCount = onPin ? 3 : 2;
  const { compact, stacked, measure, onRowLayout } = useSelectionActionBar({ buttonCount });
  const buttonStyles = stacked ? styles.buttonStacked : compact ? styles.buttonFill : null;
  const firstSafe = stacked ? styles.buttonStacked : compact ? styles.buttonFill : styles.safeStart;
  const secondSafe = stacked ? styles.buttonStacked : compact ? styles.buttonFill : null;

  return (
    <View style={[styles.bar, { backgroundColor: c.surface, borderTopColor: c.border }]}>
      <Text
        testID="selection-count"
        accessibilityLiveRegion="polite"
        style={[textWeightStyles.semibold, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]}
      >
        {countLabel}
      </Text>
      <View
        testID="selection-actions"
        style={[styles.actions, stacked && styles.actionsStacked]}
        onLayout={onRowLayout}
      >
        <SelectionActionButton
          label={deleteLabel}
          accessibilityLabel={deleteAccessibilityLabel ?? deleteLabel}
          icon={ICONS.delete}
          iconColor={disabled ? c.textSecondary : c.background}
          textColor={disabled ? c.textSecondary : c.background}
          borderColor={disabled ? c.border : c.red}
          backgroundColor={disabled ? undefined : c.red}
          disabled={disabled}
          style={buttonStyles}
          onPress={onDelete}
          onLayout={measure(0)}
        />
        {onPin ? (
          <SelectionActionButton
            label={pinLabel ?? ''}
            accessibilityLabel={pinAccessibilityLabel ?? pinLabel ?? ''}
            icon={pinIcon}
            iconColor={disabled ? c.textSecondary : c.star}
            textColor={disabled ? c.textSecondary : c.text}
            borderColor={c.border}
            disabled={disabled}
            style={firstSafe}
            onPress={onPin}
            onLayout={measure(1)}
          />
        ) : null}
        <SelectionActionButton
          label={cancelLabel}
          accessibilityLabel={cancelAccessibilityLabel ?? cancelLabel}
          icon={ICONS.close}
          iconColor={c.textSecondary}
          textColor={c.text}
          borderColor={c.border}
          style={onPin ? secondSafe : firstSafe}
          onPress={onCancel}
          onLayout={measure(onPin ? 2 : 1)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    borderTopWidth: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: SELECTION_BAR_GAP,
    marginTop: 12,
  },
  actionsStacked: {
    ...STACKED_COLUMN,
  },
  buttonFill: {
    flex: 1,
  },
  buttonStacked: {
    alignSelf: 'stretch',
  },
  safeStart: {
    marginLeft: 'auto',
  },
});
