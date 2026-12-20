import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useLabels } from '../../hooks/useLabels';
import { withAlpha } from '../../utils/color';
import { FONT_WEIGHT, TYPE_SCALE } from '../../constants/typography';
import { ALPHA_TINT, BUTTON_BORDER_RADIUS } from '../componentStyles';
import { PHOTO_CARD_METRICS } from '../../constants/layout';
import { PHOTO_TEST_IDS } from './testIds';

interface Props {
  missingOnly: boolean;
  onToggleFilter: () => void;
  onRemove: () => void;
}

/** Filter/remove buttons of the missing-photos warning card. */
export default function MissingPhotosActions({ missingOnly, onToggleFilter, onRemove }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  return (
    <View style={styles.missingActions}>
      <TouchableOpacity
        testID={PHOTO_TEST_IDS.missingToggle}
        onPress={onToggleFilter}
        style={[
          styles.missingButton,
          {
            borderColor: missingOnly ? c.warning : c.border,
            backgroundColor: missingOnly ? withAlpha(c.warning, ALPHA_TINT) : c.surface,
          },
        ]}
        accessibilityRole="button"
        accessibilityState={{ selected: missingOnly }}
        accessibilityLabel={missingOnly ? labels.photos_show_all : labels.photos_show_missing}
      >
        <Text style={[styles.missingButtonText, { color: missingOnly ? c.warning : c.text, fontSize: fs(TYPE_SCALE.caption) }]}>
          {missingOnly ? labels.photos_show_all : labels.photos_show_missing}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        testID={PHOTO_TEST_IDS.removeMissing}
        onPress={onRemove}
        style={[
          styles.missingButton,
          {
            borderColor: c.red,
            backgroundColor: withAlpha(c.red, ALPHA_TINT),
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel={labels.photos_remove_missing}
      >
        <Text style={[styles.missingButtonText, { color: c.red, fontSize: fs(TYPE_SCALE.caption) }]}>
          {labels.photos_remove_missing}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  missingActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PHOTO_CARD_METRICS.missing.actionsGap,
  },
  missingButton: {
    flexGrow: 1,
    flexBasis: PHOTO_CARD_METRICS.missing.buttonBasis,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: PHOTO_CARD_METRICS.missing.buttonPaddingHorizontal,
    paddingVertical: PHOTO_CARD_METRICS.missing.buttonPaddingVertical,
  },
  missingButtonText: {
    fontWeight: FONT_WEIGHT.semibold,
    textAlign: 'center',
  },
});
