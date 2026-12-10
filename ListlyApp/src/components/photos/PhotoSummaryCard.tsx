import { View, StyleSheet, Text } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useLabels } from '../../hooks/useLabels';
import { useAmountFormat } from '../../hooks/useAmountFormat';
import { formatBytes } from '../../utils/formatBytes';
import { backupPercent, type PhotoSummary } from '../../utils/photoLibrary';
import { ensureContrast, withAlpha } from '../../utils/color';
import { MAX_BACKUP_BYTES } from '../../constants/types';
import { TYPE_SCALE } from '../../constants/typography';
import { ALPHA_TRACK, ALPHA_TRACK_BORDER, CARD_BORDER_RADIUS } from '../componentStyles';
import ProgressBar from '../ProgressBar';

interface Props {
  summary?: PhotoSummary;
}

/** Library size, the embedded-backup estimate and the photos without an owner. */
export default function PhotoSummaryCard({ summary }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();
  const { amountFormat } = useAmountFormat();
  const sizeText = (bytes: number) => formatBytes(bytes, amountFormat);

  const photoCount = summary?.photoCount ?? 0;
  const percent = backupPercent(summary?.backupEstimate ?? 0);
  // Keep a tiny visible sliver: a real photo library is far below 1% of 100 MB.
  const fillPercent = photoCount > 0 ? Math.max(1, percent) : 0;
  const barColor = ensureContrast(
    percent >= 95 ? c.red : percent >= 80 ? c.warning : c.primary,
    c.surface,
  );

  return (
    <View
      testID="photos-summary"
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
          trackTestID="photos-backup-track"
          fillTestID="photos-backup-fill"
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
    padding: 16,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  summaryTitle: {
    fontWeight: '700',
    flexShrink: 1,
  },
  summarySize: {
    fontWeight: '600',
  },
  bar: {
    marginTop: 12,
  },
  caption: {
    marginTop: 6,
  },
  unlinked: {
    marginTop: 8,
  },
});
