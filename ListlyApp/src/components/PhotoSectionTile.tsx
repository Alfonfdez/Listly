import { ITEM_FORM_TEST_IDS } from '../constants/testIds';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { ICONS } from '../constants/icons';
import { BUTTON_BORDER_RADIUS, CARD_BORDER_RADIUS } from './componentStyles';

interface Props {
  uri: string;
  size: number;
  backgroundColor: string;
  removeBadgeSize: number;
  removeIconSize: number;
  badgeOffset: number;
  removeLabel: string;
  onRemove: () => void;
}

/** One photo preview in the item photo section with its remove badge. */
export default function PhotoSectionTile({
  uri,
  size,
  backgroundColor,
  removeBadgeSize,
  removeIconSize,
  badgeOffset,
  removeLabel,
  onRemove,
}: Props) {
  const { activeColors: c } = useConfig();

  return (
    <View style={styles.photoWrapper}>
      <View style={[styles.photoButton, { width: size, height: size, backgroundColor }]}>
        <Image testID={ITEM_FORM_TEST_IDS.photoSectionTileImage} source={{ uri }} style={styles.photoThumbnail} />
      </View>
      <Pressable
        style={[
          styles.removeButton,
          {
            top: badgeOffset,
            right: badgeOffset,
            width: removeBadgeSize,
            height: removeBadgeSize,
            borderRadius: removeBadgeSize / 2,
            backgroundColor: c.red,
          },
        ]}
        onPress={onRemove}
        accessibilityRole="button"
        accessibilityLabel={removeLabel}
      >
        <Ionicons name={ICONS.closeFilled} size={removeIconSize} color={c.background} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  photoWrapper: {
    position: 'relative',
  },
  photoButton: {
    borderRadius: CARD_BORDER_RADIUS,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photoThumbnail: {
    width: '100%',
    height: '100%',
    borderRadius: BUTTON_BORDER_RADIUS,
  },
  removeButton: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
});
