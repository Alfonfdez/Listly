import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useSelectionActionBar } from '../hooks/useSelectionActionBar';
import { SELECTION_BAR_GAP } from '../utils/selectionBar';
import { BUTTON_BORDER_RADIUS, DISABLED_STYLE, STACKED_COLUMN } from './componentStyles';
import type { IconName } from '../constants/types';
import { TYPE_SCALE } from '../constants/typography';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { textWeightStyles } from './textStyles';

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
        <TouchableOpacity
          onPress={onDelete}
          disabled={disabled}
          onLayout={measure(0)}
          style={[
            styles.button,
            buttonStyles,
            disabled
              ? { borderColor: c.border }
              : { backgroundColor: c.red, borderColor: c.red },
            disabled && DISABLED_STYLE,
          ]}
          accessibilityRole="button"
          accessibilityState={{ disabled }}
          accessibilityLabel={deleteAccessibilityLabel ?? deleteLabel}
        >
          <Ionicons name={ICONS.delete} size={ICON_SIZES.md} color={disabled ? c.textSecondary : c.background} />
          <Text style={[textWeightStyles.semibold, { color: disabled ? c.textSecondary : c.background, fontSize: fs(TYPE_SCALE.body) }]}>
            {deleteLabel}
          </Text>
        </TouchableOpacity>
        {onPin ? (
          <TouchableOpacity
            onPress={onPin}
            disabled={disabled}
            onLayout={measure(1)}
            style={[styles.button, firstSafe, { borderColor: c.border }, disabled && DISABLED_STYLE]}
            accessibilityRole="button"
            accessibilityState={{ disabled }}
            accessibilityLabel={pinAccessibilityLabel ?? pinLabel}
          >
            <Ionicons name={pinIcon} size={ICON_SIZES.md} color={disabled ? c.textSecondary : c.star} />
            <Text style={[textWeightStyles.semibold, { color: disabled ? c.textSecondary : c.text, fontSize: fs(TYPE_SCALE.body) }]}>
              {pinLabel}
            </Text>
          </TouchableOpacity>
        ) : null}
        <TouchableOpacity
          onPress={onCancel}
          onLayout={measure(onPin ? 2 : 1)}
          style={[styles.button, onPin ? secondSafe : firstSafe, { borderColor: c.border }]}
          accessibilityRole="button"
          accessibilityLabel={cancelAccessibilityLabel ?? cancelLabel}
        >
          <Ionicons name={ICONS.close} size={ICON_SIZES.md} color={c.textSecondary} />
          <Text style={[textWeightStyles.semibold, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]}>{cancelLabel}</Text>
        </TouchableOpacity>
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
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: 14,
    paddingVertical: 10,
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
