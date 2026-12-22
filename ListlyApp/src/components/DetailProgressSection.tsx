import { DETAIL_TEST_IDS } from '../constants/testIds';
import { StyleSheet, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import { ensureContrast, withAlpha } from '../utils/color';
import { ALPHA_TRACK, ALPHA_TRACK_BORDER } from './componentStyles';
import DetailProgressCounterRow from './DetailProgressCounterRow';
import ProgressBar, { PROGRESS_BAR_HEIGHT } from './ProgressBar';
import { SPACING } from '../constants/layout';

export interface DetailValueProgress {
  percent: number;
  percentText: string;
  doneText: string;
  totalText: string;
}

interface Props {
  color: string;
  progressLabel: string;
  progressPercent?: number;
  /** Formatted with the list's decimal separator, e.g. `40,00`. */
  progressPercentText?: string;
  valueProgress?: DetailValueProgress;
}

/** Count and value progress rows for the list detail header. */
export default function DetailProgressSection({
  color,
  progressLabel,
  progressPercent,
  progressPercentText,
  valueProgress,
}: Props) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();
  // The bar keeps the list colour but, if that colour is too close to the
  // surface, moves its lightness just enough to stay readable (>= 3:1).
  const barColor = ensureContrast(color, c.background);
  const trackBackground = withAlpha(c.textSecondary, ALPHA_TRACK);
  const trackBorder = withAlpha(c.textSecondary, ALPHA_TRACK_BORDER);

  return (
    <>
      {progressLabel ? (
        <View style={styles.counterBlock}>
          <DetailProgressCounterRow
            testID={DETAIL_TEST_IDS.headerCountRow}
            left={progressLabel}
            right={progressPercentText ? `${progressPercentText} %` : undefined}
          />
          {progressPercent !== undefined ? (
            <ProgressBar
              trackTestID="progress-track"
              fillTestID="progress-fill"
              percent={progressPercent}
              barColor={barColor}
              trackBackground={trackBackground}
              trackBorder={trackBorder}
            />
          ) : null}
        </View>
      ) : null}
      {valueProgress ? (
        <View testID={DETAIL_TEST_IDS.valueBarSlot} style={styles.valueBarSlot}>
          <DetailProgressCounterRow
            left={`${valueProgress.doneText} / ${valueProgress.totalText}`}
            right={`${valueProgress.percentText} %`}
            accessibilityLabel={`${labels.list_value_progress_label}: ${valueProgress.doneText} / ${valueProgress.totalText}, ${valueProgress.percentText} %`}
          />
          <ProgressBar
            trackTestID="value-progress-track"
            fillTestID="value-progress-fill"
            percent={valueProgress.percent}
            barColor={barColor}
            trackBackground={trackBackground}
            trackBorder={trackBorder}
          />
        </View>
      ) : null}
    </>
  );
}

const VALUE_ROW_HEIGHT = 16;
// Caption row + gap + track, so the slot is exactly the value bar's height.
const VALUE_BAR_SLOT_HEIGHT = VALUE_ROW_HEIGHT + SPACING.xs + PROGRESS_BAR_HEIGHT;

const styles = StyleSheet.create({
  counterBlock: {
    gap: SPACING.xs,
  },
  valueBarSlot: {
    minHeight: VALUE_BAR_SLOT_HEIGHT,
    gap: SPACING.xs,
    justifyContent: 'flex-end',
  },
});
