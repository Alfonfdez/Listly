import { StyleSheet, Text, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { ensureContrast, withAlpha } from '../utils/color';
import { ALPHA_TRACK, ALPHA_TRACK_BORDER } from './componentStyles';
import ProgressBar, { PROGRESS_BAR_HEIGHT } from './ProgressBar';
import { TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from './textStyles';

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
  const fs = useFontSize();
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
          <View testID="header-count-row" style={styles.counterRow}>
            <Text style={[textWeightStyles.medium, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
              {progressLabel}
            </Text>
            {progressPercentText ? (
              <Text style={[textWeightStyles.medium, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
                {progressPercentText} %
              </Text>
            ) : null}
          </View>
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
        <View testID="value-bar-slot" style={styles.valueBarSlot}>
          <View
            style={styles.counterRow}
            accessibilityLabel={`${labels.list_value_progress_label}: ${valueProgress.doneText} / ${valueProgress.totalText}, ${valueProgress.percentText} %`}
          >
            <Text style={[textWeightStyles.medium, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
              {valueProgress.doneText} / {valueProgress.totalText}
            </Text>
            <Text style={[textWeightStyles.medium, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
              {valueProgress.percentText} %
            </Text>
          </View>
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
const VALUE_BAR_SLOT_HEIGHT = VALUE_ROW_HEIGHT + 4 + PROGRESS_BAR_HEIGHT;

const styles = StyleSheet.create({
  counterBlock: {
    gap: 4,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  valueBarSlot: {
    minHeight: VALUE_BAR_SLOT_HEIGHT,
    gap: 4,
    justifyContent: 'flex-end',
  },
});
