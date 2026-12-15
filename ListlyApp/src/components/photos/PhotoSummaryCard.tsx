import { memo } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useLabels } from '../../hooks/useLabels';
import { useAmountFormat } from '../../hooks/useAmountFormat';
import { formatBytes } from '../../utils/formatBytes';
import { PHOTO_CARD_METRICS } from '../../constants/layout';
import { backupPercent, type PhotoSummary } from '../../utils/photoLibrary';
import { ensureContrast, withAlpha } from '../../utils/color';
import {
  BACKUP_DANGER_PERCENT,
  BACKUP_FILL_SLIVER_PERCENT,
  BACKUP_WARN_PERCENT,
  MAX_BACKUP_BYTES,
} from '../../constants/types';
import { FONT_WEIGHT, TYPE_SCALE } from '../../constants/typography';
import { ALPHA_TRACK, ALPHA_TRACK_BORDER, CARD_BORDER_RADIUS } from '../componentStyles';
import ProgressBar from '../ProgressBar';
import { PHOTO_TEST_IDS } from './testIds';

interface Props {
  summary?: PhotoSummary;
}

/** Library size, the embedded-backup estimate and the photos without an owner. */
function PhotoSummaryCard({ summary }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();
  const { amountFormat } = useAmountFormat();
  const sizeText = (bytes: number) => formatBytes(bytes, amountFormat);

  const photoCount = summary?.photoCount ?? 0;
  const percent = backupPercent(summary?.backupEstimate ?? 0);
  // Keep a tiny visible sliver: a real photo library is far below 1% of 100 MB.
  const fillPercent = photoCount > 0 ? Math.max(BACKUP_FILL_SLIVER_PERCENT, percent) : 0;
  const barColor = ensureContrast(
    percent >= BACKUP_DANGER_PERCENT ? c.red : percent >= BACKUP_WARN_PERCENT ? c.warning : c.primary,
    c.surface,
  );

  return (
    <View
      testID={PHOTO_TEST_IDS.summary}
      style={[styles.summary, { backgroundColor: c.surface, borderColor: c.border }]}
    >
      <View style={styles.summaryRow}>
        <Text style={[styles.summaryTitle, { color: c.text, fontSize: fs(TYPE_SCALE.subtitle) }]}>
          {labels.photos_count(photoCount)}
        </Text>
        <Text style={[styles.summarySize, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.body) }]}>
          {sizeText(summary?.bytes ?? 0)}
        </Text>
      </View>

      <View style={styles.bar}>
        <ProgressBar
          trackTestID={PHOTO_TEST_IDS.backupTrack}
          fillTestID={PHOTO_TEST_IDS.backupFill}
          percent={fillPercent}
          barColor={barColor}
          trackBackground={withAlpha(c.textSecondary, ALPHA_TRACK)}
          trackBorder={withAlpha(c.textSecondary, ALPHA_TRACK_BORDER)}
        />
      </View>
      <Text style={[styles.caption, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
        {labels.photos_backup_estimate(sizeText(summary?.backupEstimate ?? 0), sizeText(MAX_BACKUP_BYTES))}
      </Text>

      {summary && summary.unlinkedBytes > 0 ? (
        <Text style={[styles.unlinked, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
          {labels.photos_unlinked(sizeText(summary.unlinkedBytes))}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  summary: {
    borderWidth: 1,
    borderRadius: CARD_BORDER_RADIUS,
    padding: PHOTO_CARD_METRICS.summary.padding,
    marginBottom: PHOTO_CARD_METRICS.summary.marginBottom,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  summaryTitle: {
    fontWeight: FONT_WEIGHT.bold,
    flexShrink: 1,
  },
  summarySize: {
    fontWeight: FONT_WEIGHT.semibold,
  },
  bar: {
    marginTop: PHOTO_CARD_METRICS.summary.barTop,
  },
  caption: {
    marginTop: PHOTO_CARD_METRICS.summary.captionTop,
  },
  unlinked: {
    marginTop: PHOTO_CARD_METRICS.summary.unlinkedTop,
  },
});

export default memo(PhotoSummaryCard);
