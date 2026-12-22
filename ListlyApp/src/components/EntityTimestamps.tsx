import { ITEM_FORM_TEST_IDS } from '../constants/testIds';
import { StyleSheet, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { formatDbTimestamp } from '../utils/formatters';
import { ICONS } from '../constants/icons';
import { KEEP_MONTH_CASE_LANGUAGES } from '../constants/languages';
import { TYPE_SCALE } from '../constants/typography';
import EntityTimestampRow from './EntityTimestampRow';
import { SPACING } from '../constants/layout';

interface Props {
  createdAt: string;
  /** Null/undefined means the record has not been edited since creation. */
  updatedAt?: string | null;
  compact?: boolean;
}

/**
 * Read-only "Created / Updated" metadata for edit forms and the item modal.
 * "Updated" only appears once it differs from the creation timestamp; the
 * clock/refresh marks mirror Finly's record footer.
 */
export default function EntityTimestamps({ createdAt, updatedAt, compact = false }: Props) {
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();
  const keepMonthCase = KEEP_MONTH_CASE_LANGUAGES.has(config.language);

  const created = formatDbTimestamp(createdAt, labels.months_short, keepMonthCase);
  const updated = updatedAt && updatedAt !== createdAt
    ? formatDbTimestamp(updatedAt, labels.months_short, keepMonthCase)
    : '';

  if (!created) return null;

  const fontSize = fs(TYPE_SCALE.caption);
  const textColor = c.textSecondary;

  return (
    <View testID={ITEM_FORM_TEST_IDS.entityTimestamps} style={[styles.wrap, compact && styles.compact]}>
      <EntityTimestampRow
        icon={ICONS.time}
        testID={ITEM_FORM_TEST_IDS.entityCreated}
        text={labels.meta_created_value(created)}
        color={textColor}
        fontSize={fontSize}
      />
      {updated ? (
        <EntityTimestampRow
          icon={ICONS.refresh}
          testID={ITEM_FORM_TEST_IDS.entityUpdated}
          text={labels.meta_updated_value(updated)}
          color={textColor}
          fontSize={fontSize}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: SPACING.xxs,
    paddingTop: SPACING.smMid,
    paddingBottom: SPACING.xs,
  },
  compact: {
    paddingTop: SPACING.xs,
    paddingBottom: 0,
  },
});
