import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { PHOTO_LIBRARY_METRICS } from '../../constants/layout';
import { FONT_WEIGHT, TYPE_SCALE } from '../../constants/typography';

interface Props {
  testID: string;
  caption: string;
  onPress: () => void;
}

/** Shared-owner caption under a photo cell; opens the owners sheet. */
export default function PhotoSharedCaption({ testID, caption, onPress }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <TouchableOpacity
      testID={testID}
      onPress={onPress}
      style={styles.sharedCaption}
      accessibilityRole="button"
      accessibilityLabel={caption}
    >
      <Text
        numberOfLines={PHOTO_LIBRARY_METRICS.sharedCaptionLines}
        style={[styles.photoShared, { color: c.primary, fontSize: fs(TYPE_SCALE.micro) }]}
      >
        {caption}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  photoShared: {
    textAlign: 'center',
    fontWeight: FONT_WEIGHT.semibold,
  },
  sharedCaption: {
    width: '100%',
  },
});
