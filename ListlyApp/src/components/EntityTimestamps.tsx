import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { formatDbTimestamp } from '../utils/formatters';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { KEEP_MONTH_CASE_LANGUAGES } from '../constants/languages';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';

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

  const textStyle = [styles.text, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }];
  const icon = (name: typeof ICONS.time) => (
    <Ionicons
      name={name}
      size={ICON_SIZES.meta}
      color={c.textSecondary}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );

  return (
    <View testID="entity-timestamps" style={[styles.wrap, compact && styles.compact]}>
      <View style={styles.row}>
        {icon(ICONS.time)}
        <Text testID="entity-created" style={textStyle}>
          {labels.meta_created_value(created)}
        </Text>
      </View>
      {updated ? (
        <View style={styles.row}>
          {icon(ICONS.refresh)}
          <Text testID="entity-updated" style={textStyle}>
            {labels.meta_updated_value(updated)}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 2,
    paddingTop: 10,
    paddingBottom: 4,
  },
  compact: {
    paddingTop: 4,
    paddingBottom: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  text: {
    flexShrink: 1,
    fontWeight: FONT_WEIGHT.medium,
  },
});
