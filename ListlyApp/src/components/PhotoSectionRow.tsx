import { StyleSheet, View } from 'react-native';
import { PHOTO_METRICS } from '../constants/layout';
import PhotoSectionAddTile from './PhotoSectionAddTile';
import PhotoSectionTile from './PhotoSectionTile';

type PhotoMetrics = (typeof PHOTO_METRICS)[keyof typeof PHOTO_METRICS];

interface Props {
  photos: string[];
  metrics: PhotoMetrics;
  backgroundColor: string;
  borderColor: string;
  canAddMore: boolean;
  removeLabel: string;
  addLabel: string;
  onRemovePhoto: (uri: string) => void;
  onAddPress: () => void;
}

/** Row of item photo previews with the trailing add-photo tile. */
export default function PhotoSectionRow({
  photos,
  metrics,
  backgroundColor,
  borderColor,
  canAddMore,
  removeLabel,
  addLabel,
  onRemovePhoto,
  onAddPress,
}: Props) {
  return (
    <View style={[styles.photoRow, { gap: metrics.rowGap }]}>
      {photos.map((uri, index) => (
        <PhotoSectionTile
          key={`${uri}-${index}`}
          uri={uri}
          size={metrics.size}
          backgroundColor={backgroundColor}
          removeBadgeSize={metrics.removeBadgeSize}
          removeIconSize={metrics.removeIconSize}
          badgeOffset={metrics.badgeOffset}
          removeLabel={removeLabel}
          onRemove={() => onRemovePhoto(uri)}
        />
      ))}
      {canAddMore && (
        <PhotoSectionAddTile
          size={metrics.size}
          icon={metrics.addIcon}
          iconSize={metrics.addIconSize}
          backgroundColor={backgroundColor}
          borderColor={borderColor}
          accessibilityLabel={addLabel}
          onPress={onAddPress}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  photoRow: {
    flexDirection: 'row',
  },
});
