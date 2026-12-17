import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFontSize } from '../hooks/useFontSize';
import { FEEDBACK_LINE_HEIGHT } from '../constants/layout';
import DetailProgressSection, { type DetailValueProgress } from './DetailProgressSection';
import DetailTitleRow from './DetailTitleRow';
import type { IconName } from '../constants/types';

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
  const fs = useFontSize();

  return (
    <View style={styles.headerBlock}>
      <DetailTitleRow
        icon={icon}
        color={color}
        name={name}
        editAccessibilityLabel={editAccessibilityLabel}
        onEdit={onEdit}
      />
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
});
