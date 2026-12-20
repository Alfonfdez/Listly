import { StyleSheet, Text, View } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useLabels } from '../../hooks/useLabels';
import { useFormatBytes } from '../../hooks/useFormatBytes';
import { photoCellMeta } from '../../utils/photoItemMeta';
import type { PhotoEntry, PhotoItem } from '../../utils/photoLibrary';
import { PHOTO_LIBRARY_METRICS } from '../../constants/layout';
import { FONT_WEIGHT, TYPE_SCALE } from '../../constants/typography';
import { PHOTO_TEST_IDS } from './testIds';
import PhotoCellThumbnail from './PhotoCellThumbnail';
import PhotoSharedCaption from './PhotoSharedCaption';

interface Props {
  item: PhotoItem;
  photo: PhotoEntry;
  index: number;
  selectMode: boolean;
  selectedIds: ReadonlySet<string>;
  onPhotoPress: (item: PhotoItem, photo: PhotoEntry, index: number) => void;
  onShowOwners: (photo: PhotoEntry, currentItemId: number) => void;
}

/** One photo cell inside a photo item card: tile, size and shared caption. */
export default function PhotoCell({
  item,
  photo,
  index,
  selectMode,
  selectedIds,
  onPhotoPress,
  onShowOwners,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();
  const formatBytes = useFormatBytes();
  const { selected, sharedCaption } = photoCellMeta({
    itemId: item.id,
    photo,
    selectedIds,
    labels,
  });
  const sizeLabel = photo.missing ? labels.photos_missing_photo : formatBytes(photo.bytes);
  const accessibilityLabel = photo.missing
    ? labels.photos_missing_photo
    : [labels.photos_photo_label(formatBytes(photo.bytes)), sharedCaption]
      .filter(Boolean)
      .join(', ');

  return (
    <View testID={PHOTO_TEST_IDS.cell(item.id, index)} style={styles.photoCell}>
      <PhotoCellThumbnail
        testID={PHOTO_TEST_IDS.thumb(item.id, index)}
        photo={photo}
        selected={selected}
        selectMode={selectMode}
        accessibilityLabel={accessibilityLabel}
        onPress={() => onPhotoPress(item, photo, index)}
      />
      <Text
        numberOfLines={PHOTO_LIBRARY_METRICS.sizeLines}
        style={[styles.photoSize, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.micro) }]}
      >
        {sizeLabel}
      </Text>
      {sharedCaption ? (
        <PhotoSharedCaption
          testID={PHOTO_TEST_IDS.owners(item.id, index)}
          caption={sharedCaption}
          onPress={() => onShowOwners(photo, item.id)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  photoCell: {
    width: PHOTO_LIBRARY_METRICS.cellWidth,
    alignItems: 'center',
    gap: PHOTO_LIBRARY_METRICS.cellGap,
  },
  photoSize: {
    textAlign: 'center',
    fontWeight: FONT_WEIGHT.medium,
  },
});
