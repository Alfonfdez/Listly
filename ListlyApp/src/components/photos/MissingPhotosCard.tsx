import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useLabels } from '../../hooks/useLabels';
import { withAlpha } from '../../utils/color';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { TYPE_SCALE } from '../../constants/typography';
import { ALPHA_TINT, CARD_BORDER_RADIUS } from '../componentStyles';
import { PHOTO_CARD_METRICS } from '../../constants/layout';
import { PHOTO_TEST_IDS } from './testIds';
import { textWeightStyles } from '../textStyles';
import MissingPhotosActions from './MissingPhotosActions';

interface Props {
  missingCount: number;
  missingOnly: boolean;
  onToggleFilter: () => void;
  onRemove: () => void;
}

/** Warning card under the summary: explain, filter and remove missing references. */
function MissingPhotosCard({ missingCount, missingOnly, onToggleFilter, onRemove }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  return (
    <View
      testID={PHOTO_TEST_IDS.missingCard}
      style={[
        styles.missingCard,
        {
          backgroundColor: withAlpha(c.warning, ALPHA_TINT),
          borderColor: c.warning,
        },
      ]}
    >
      <View style={styles.missingHeader}>
        <Ionicons name={ICONS.warning} size={ICON_SIZES.lg} color={c.warning} />
        <View style={styles.missingHeadingText}>
          <Text style={[textWeightStyles.bold, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}>
            {labels.photos_missing_count(missingCount)}
          </Text>
          <Text style={[textWeightStyles.medium, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
            {labels.photos_missing_message}
          </Text>
        </View>
      </View>
      <MissingPhotosActions
        missingOnly={missingOnly}
        onToggleFilter={onToggleFilter}
        onRemove={onRemove}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  missingCard: {
    borderWidth: 1,
    borderRadius: CARD_BORDER_RADIUS,
    padding: PHOTO_CARD_METRICS.missing.padding,
    marginBottom: PHOTO_CARD_METRICS.missing.marginBottom,
    gap: PHOTO_CARD_METRICS.missing.gap,
  },
  missingHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: PHOTO_CARD_METRICS.missing.headerGap,
  },
  missingHeadingText: {
    flex: 1,
    gap: PHOTO_CARD_METRICS.missing.textGap,
  },
});

export default memo(MissingPhotosCard);
