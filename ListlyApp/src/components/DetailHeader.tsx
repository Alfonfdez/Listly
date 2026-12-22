import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import DetailActionsSlot from './DetailActionsSlot';
import DetailProgressSection, { type DetailValueProgress } from './DetailProgressSection';
import DetailTitleRow from './DetailTitleRow';
import { DETAIL_ICON_BADGE_SIZE } from './componentStyles';
import type { IconName } from '../constants/types';
import { SPACING } from '../constants/layout';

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
      <DetailActionsSlot trailing={trailing} feedback={feedback} />
    </View>
  );
}

const styles = StyleSheet.create({
  headerBlock: {
    marginBottom: 0,
    gap: SPACING.xsMid,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    paddingLeft: DETAIL_ICON_BADGE_SIZE + SPACING.md,
  },
});
