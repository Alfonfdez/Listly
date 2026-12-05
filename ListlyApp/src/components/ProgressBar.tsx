import { StyleSheet, View } from 'react-native';

export const PROGRESS_BAR_HEIGHT = 8;

const PROGRESS_FILL_HEIGHT = PROGRESS_BAR_HEIGHT - 2;

interface Props {
  trackTestID: string;
  fillTestID: string;
  /** 0-100; clamped by the caller like before. */
  percent: number;
  barColor: string;
  trackBackground: string;
  trackBorder: string;
}

/**
 * The thin progress track used by the list header (item count and value bars).
 * The fill colour arrives contrast-adjusted from the caller; the track stays
 * neutral with a hairline border so it is visible on every surface.
 */
export default function ProgressBar({
  trackTestID,
  fillTestID,
  percent,
  barColor,
  trackBackground,
  trackBorder,
}: Props) {
  return (
    <View
      testID={trackTestID}
      style={[styles.track, { backgroundColor: trackBackground, borderColor: trackBorder }]}
    >
      <View
        testID={fillTestID}
        style={[styles.fill, { backgroundColor: barColor, width: `${percent}%` }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: PROGRESS_BAR_HEIGHT,
    borderRadius: PROGRESS_BAR_HEIGHT / 2,
    borderWidth: 1,
    overflow: 'hidden',
  },
  fill: {
    height: PROGRESS_FILL_HEIGHT,
    borderRadius: PROGRESS_FILL_HEIGHT / 2,
  },
});
