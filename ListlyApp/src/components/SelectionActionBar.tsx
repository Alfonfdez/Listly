import { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { BUTTON_BORDER_RADIUS, DISABLED_OPACITY } from './componentStyles';
import type { IconName, TextSize } from '../constants/types';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { effectiveTextScale } from '../utils/formatters';

const ACTION_GAP = 8;
const NARROW_WIDTH = 360;
const LARGE_TEXT_SCALE = 1.2;
export const STACKED_SELECTION_ACTION_FONT_SCALE = 1.5;

/** Seeds the compact layout before the first layout pass (narrow screen or large text). */
export function initialCompactSelectionBar(width: number, fontScale: number): boolean {
  return width < NARROW_WIDTH || fontScale > LARGE_TEXT_SCALE;
}

/**
 * Whether the natural-width buttons no longer fit in the row. Widths are the
 * measured buttons; the row width excludes the bar's horizontal padding.
 */
export function selectionBarNeedsCompact(
  rowWidth: number,
  buttonWidths: readonly number[],
  gap = ACTION_GAP,
): boolean {
  if (rowWidth <= 0) return false;
  const needed = buttonWidths.reduce((sum, width) => sum + width, 0)
    + gap * Math.max(0, buttonWidths.length - 1);
  return needed > rowWidth;
}

/** Above this effective scale compact equal-width buttons can break labels mid-word. */
export function selectionBarUsesStackedActions(textSize: TextSize, fontScale: number): boolean {
  return effectiveTextScale(textSize, fontScale) > STACKED_SELECTION_ACTION_FONT_SCALE;
}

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
  const { config, activeColors: c } = useConfig();
  const fs = useFontSize();
  const { width, fontScale } = useWindowDimensions();
  const disabled = selectedCount === 0;
  const buttonCount = onPin ? 3 : 2;

  // Delete sits alone on the left and the safe actions stay right while they
  // fit; otherwise every button fills the row. The seed avoids a first-frame
  // jump on narrow screens or large text, and the measured pass covers long
  // translations (e.g. German "Anheftung aufheben").
  const [compact, setCompact] = useState(() => initialCompactSelectionBar(width, fontScale));
  const rowWidth = useRef(0);
  const buttonWidths = useRef<number[]>([]);

  useEffect(() => {
    rowWidth.current = 0;
    buttonWidths.current = [];
    setCompact(initialCompactSelectionBar(width, fontScale));
  }, [width, fontScale]);

  const checkFit = () => {
    if (compact) return;
    const measured = buttonWidths.current.slice(0, buttonCount);
    if (measured.length < buttonCount || measured.some(value => !value)) return;
    if (selectionBarNeedsCompact(rowWidth.current, measured)) setCompact(true);
  };

  const measure = (index: number) => (event: LayoutChangeEvent) => {
    buttonWidths.current[index] = event.nativeEvent.layout.width;
    checkFit();
  };

  const stacked = compact && selectionBarUsesStackedActions(config.textSize, fontScale);
  const buttonStyles = stacked ? styles.buttonStacked : compact ? styles.buttonFill : null;
  const firstSafe = stacked ? styles.buttonStacked : compact ? styles.buttonFill : styles.safeStart;
  const secondSafe = stacked ? styles.buttonStacked : compact ? styles.buttonFill : null;

  return (
    <View style={[styles.bar, { backgroundColor: c.surface, borderTopColor: c.border }]}>
      <Text
        testID="selection-count"
        accessibilityLiveRegion="polite"
        style={[styles.count, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]}
      >
        {countLabel}
      </Text>
      <View
        testID="selection-actions"
        style={[styles.actions, stacked && styles.actionsStacked]}
        onLayout={event => {
          rowWidth.current = event.nativeEvent.layout.width;
          checkFit();
        }}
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
            disabled && styles.disabled,
          ]}
          accessibilityRole="button"
          accessibilityState={{ disabled }}
          accessibilityLabel={deleteAccessibilityLabel ?? deleteLabel}
        >
          <Ionicons name={ICONS.delete} size={ICON_SIZES.md} color={disabled ? c.textSecondary : c.background} />
          <Text style={[styles.buttonText, { color: disabled ? c.textSecondary : c.background, fontSize: fs(TYPE_SCALE.body) }]}>
            {deleteLabel}
          </Text>
        </TouchableOpacity>
        {onPin ? (
          <TouchableOpacity
            onPress={onPin}
            disabled={disabled}
            onLayout={measure(1)}
            style={[styles.button, firstSafe, { borderColor: c.border }, disabled && styles.disabled]}
            accessibilityRole="button"
            accessibilityState={{ disabled }}
            accessibilityLabel={pinAccessibilityLabel ?? pinLabel}
          >
            <Ionicons name={pinIcon} size={ICON_SIZES.md} color={disabled ? c.textSecondary : c.star} />
            <Text style={[styles.buttonText, { color: disabled ? c.textSecondary : c.text, fontSize: fs(TYPE_SCALE.body) }]}>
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
          <Text style={[styles.buttonText, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]}>{cancelLabel}</Text>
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
  count: {
    fontWeight: FONT_WEIGHT.semibold,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: ACTION_GAP,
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
    flexDirection: 'column',
    alignItems: 'stretch',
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
  buttonText: {
    fontWeight: FONT_WEIGHT.semibold,
  },
  disabled: {
    opacity: DISABLED_OPACITY,
  },
});
