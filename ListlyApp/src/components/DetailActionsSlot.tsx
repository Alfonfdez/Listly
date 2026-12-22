import { DETAIL_TEST_IDS } from '../constants/testIds';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFontSize } from '../hooks/useFontSize';
import { SPACING, FEEDBACK_LINE_HEIGHT } from '../constants/layout';

interface Props {
  trailing?: ReactNode;
  /** Right-aligned line under the actions; its slot is always reserved. */
  feedback?: ReactNode;
}

/** Trailing action row and reserved feedback line for the detail header. */
export default function DetailActionsSlot({ trailing, feedback }: Props) {
  const fs = useFontSize();

  if (!trailing) return null;

  return (
    <View style={styles.actionsBlock}>
      <View testID={DETAIL_TEST_IDS.headerActionsRow} style={styles.actionsRow}>
        {trailing}
      </View>
      <View testID={DETAIL_TEST_IDS.headerFeedback} style={[styles.feedbackRow, { minHeight: fs(FEEDBACK_LINE_HEIGHT) }]}>
        {feedback}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexShrink: 1,
  },
  // The feedback line reserves its height so a copy message never moves the
  // buttons (or anything below them).
  actionsBlock: {
    gap: SPACING.xxs,
  },
  feedbackRow: {
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
});
