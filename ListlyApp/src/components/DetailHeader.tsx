import { type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { HIT_SLOP } from './componentStyles';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { FEEDBACK_LINE_HEIGHT } from '../constants/layout';
import EntityIconBadge from './EntityIconBadge';
import DetailProgressSection, { type DetailValueProgress } from './DetailProgressSection';
import type { IconName } from '../constants/types';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';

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
  valueProgress?: DetailValueProgress;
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

  return (
    <View style={styles.headerBlock}>
      <View style={styles.titleRow}>
        <EntityIconBadge icon={icon} color={color} size={ICON_BADGE_SIZE} iconSize={ICON_SIZES.xl} />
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
          <Ionicons name={ICONS.edit} size={ICON_SIZES.md} color={c.text} />
        </Pressable>
      </View>
      <DetailProgressSection
        color={color}
        progressLabel={progressLabel}
        progressPercent={progressPercent}
        progressPercentText={progressPercentText}
        valueProgress={valueProgress}
      />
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
    fontWeight: FONT_WEIGHT.bold,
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
});
