import { StyleSheet, Text } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { FEEDBACK_LINE_HEIGHT } from '../constants/layout';
import type { CopyAction } from '../constants/types';
import { resolveCopyFeedbackText } from '../utils/copyFeedback';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';

export interface CopyFeedbackProps {
  copiedAction: CopyAction | null;
  copiedToName: string | null;
  /** Transient non-copy message (e.g. after moving the list); takes precedence. */
  notice?: string;
}

/** The reserved confirmation line under the actions (empty when there is no message). */
export function CopyFeedback({ copiedAction, copiedToName, notice }: CopyFeedbackProps) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  if (!notice && !copiedAction) return null;

  const text = resolveCopyFeedbackText({ copiedAction, copiedToName, notice, labels });

  return (
    <Text
      numberOfLines={1}
      accessibilityLiveRegion="polite"
      style={[styles.feedback, { color: c.green, fontSize: fs(TYPE_SCALE.caption), lineHeight: fs(FEEDBACK_LINE_HEIGHT) }]}
    >
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  feedback: {
    flexShrink: 1,
    fontWeight: FONT_WEIGHT.semibold,
  },
});
