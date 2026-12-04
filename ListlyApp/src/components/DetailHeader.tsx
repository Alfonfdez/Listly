import { type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { ensureContrast, withAlpha } from '../utils/color';
import { ALPHA_TRACK, HIT_SLOP } from './componentStyles';
import { ICONS } from '../constants/icons';
import { FEEDBACK_LINE_HEIGHT } from '../constants/layout';
import EntityIconBadge from './EntityIconBadge';
import type { IconName } from '../constants/types';
import { TYPE_SCALE } from '../constants/typography';

interface Props {
  icon: IconName;
  color: string;
  name: string;
  progressLabel: string;
  onEdit: () => void;
  editAccessibilityLabel: string;
  trailing?: ReactNode;
  /** Right-aligned line under the actions; its slot is always reserved. */
  feedback?: ReactNode;
  progressPercent?: number;
  /** Formatted with the list's decimal separator, e.g. `40,00`. */
  progressPercentText?: string;
  // Value-weighted progress for numeric lists (spec 034). Always present on a
  // numeric list (even 0.00 / 0.00 · 0.00 %), so the second bar never reflows;
  // absent only on standard lists.
  valueProgress?: { percent: number; percentText: string; doneText: string; totalText: string };
}

export default function DetailHeader({
  icon,
  color,
  name,
  progressLabel,
  onEdit,
  editAccessibilityLabel,
  trailing,
  feedback,
  progressPercent,
  progressPercentText,
  valueProgress,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();
  // The bar keeps the list colour but, if that colour is too close to the
  // surface, moves its lightness just enough to stay readable (>= 3:1).
  const barColor = ensureContrast(color, c.background);
  const trackBackground = withAlpha(c.textSecondary, ALPHA_TRACK);
  const trackBorder = withAlpha(c.textSecondary, TRACK_BORDER_ALPHA);

  return (
    <View style={styles.headerBlock}>
      <View style={styles.titleRow}>
        <EntityIconBadge icon={icon} color={color} size={ICON_BADGE_SIZE} iconSize={24} />
        <Text
          style={[styles.name, { color: c.text, fontSize: fs(TYPE_SCALE.heading) }]}
          numberOfLines={2}
          ellipsizeMode="tail"
        >
          {name}
        </Text>
        <Pressable
          onPress={onEdit}
          style={styles.editButton}
          accessibilityRole="button"
          accessibilityLabel={editAccessibilityLabel}
          hitSlop={HIT_SLOP}
        >
          <Ionicons name={ICONS.edit} size={20} color={c.text} />
        </Pressable>
      </View>
      {progressLabel ? (
        <View style={styles.counterBlock}>
          <View testID="header-count-row" style={styles.counterRow}>
            <Text style={[styles.counterText, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
              {progressLabel}
            </Text>
            {progressPercentText ? (
              <Text style={[styles.counterText, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
                {progressPercentText} %
              </Text>
            ) : null}
          </View>
          {progressPercent !== undefined ? (
            <View
              testID="progress-track"
              style={[styles.progressTrack, { backgroundColor: trackBackground, borderColor: trackBorder }]}
            >
              <View
                testID="progress-fill"
                style={[styles.progressFill, { backgroundColor: barColor, width: `${progressPercent}%` }]}
              />
            </View>
          ) : null}
        </View>
      ) : null}
      {valueProgress ? (
        <View testID="value-bar-slot" style={styles.valueBarSlot}>
          <View
            style={styles.counterRow}
            accessibilityLabel={`${labels.list_value_progress_label}: ${valueProgress.doneText} / ${valueProgress.totalText}, ${valueProgress.percentText} %`}
          >
            <Text style={[styles.counterText, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
              {valueProgress.doneText} / {valueProgress.totalText}
            </Text>
            <Text style={[styles.counterText, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
              {valueProgress.percentText} %
            </Text>
          </View>
          <View
            testID="value-progress-track"
            style={[styles.progressTrack, { backgroundColor: trackBackground, borderColor: trackBorder }]}
          >
            <View
              testID="value-progress-fill"
              style={[styles.progressFill, { backgroundColor: barColor, width: `${valueProgress.percent}%` }]}
            />
          </View>
        </View>
      ) : null}
      {trailing ? (
        <View style={styles.actionsBlock}>
          <View testID="header-actions-row" style={styles.actionsRow}>
            {trailing}
          </View>
          <View testID="header-feedback" style={[styles.feedbackRow, { minHeight: fs(FEEDBACK_LINE_HEIGHT) }]}>
            {feedback}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const ICON_BADGE_SIZE = 44;
const PROGRESS_BAR_HEIGHT = 8;
const PROGRESS_FILL_HEIGHT = PROGRESS_BAR_HEIGHT - 2;
const TRACK_BORDER_ALPHA = 40;
const VALUE_ROW_HEIGHT = 16;
// Caption row + gap + track, so the slot is exactly the value bar's height.
const VALUE_BAR_SLOT_HEIGHT = VALUE_ROW_HEIGHT + 4 + PROGRESS_BAR_HEIGHT;

const styles = StyleSheet.create({
  headerBlock: {
    marginBottom: 0,
    gap: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  name: {
    flex: 1,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingLeft: ICON_BADGE_SIZE + 12,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexShrink: 1,
  },
  // The feedback line reserves its height so a copy message never moves the
  // buttons (or anything below them).
  actionsBlock: {
    gap: 2,
  },
  feedbackRow: {
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  editButton: {
    padding: 6,
  },
  progressTrack: {
    height: PROGRESS_BAR_HEIGHT,
    borderRadius: PROGRESS_BAR_HEIGHT / 2,
    borderWidth: 1,
    overflow: 'hidden',
  },
  progressFill: {
    height: PROGRESS_FILL_HEIGHT,
    borderRadius: PROGRESS_FILL_HEIGHT / 2,
  },
  counterBlock: {
    gap: 4,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  counterText: {
    fontWeight: '500',
  },
  valueBarSlot: {
    minHeight: VALUE_BAR_SLOT_HEIGHT,
    gap: 4,
    justifyContent: 'flex-end',
  },
});
