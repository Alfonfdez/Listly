import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useLabels } from '../../hooks/useLabels';
import { useFormatBytes } from '../../hooks/useFormatBytes';
import { nonMissingPhotoCount } from '../../utils/photoItemMeta';
import type { PhotoEntry, PhotoItem } from '../../utils/photoLibrary';
import { SPACING, PHOTO_CARD_METRICS, PHOTO_LIBRARY_METRICS } from '../../constants/layout';
import { FONT_WEIGHT, TYPE_SCALE } from '../../constants/typography';
import { CARD_BORDER_RADIUS } from '../componentStyles';
import PhotoCell from './PhotoCell';
import { PHOTO_TEST_IDS } from './testIds';

interface Props {
  item: PhotoItem;
  listId: number;
  selectMode: boolean;
  selectedIds: ReadonlySet<string>;
  onOpenList: (listId: number) => void;
  onPhotoPress: (item: PhotoItem, photo: PhotoEntry, index: number) => void;
  onShowOwners: (photo: PhotoEntry, currentItemId: number) => void;
}

/** One item inside a photo list: name, totals and its thumbnails. */
function PhotoItemCard({
  item,
  listId,
  selectMode,
  selectedIds,
  onOpenList,
  onPhotoPress,
  onShowOwners,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();
  const formatBytes = useFormatBytes();

  return (
    <View
      testID={PHOTO_TEST_IDS.item(item.id)}
      style={[styles.itemCard, { backgroundColor: c.background, borderColor: c.border }]}
    >
      <Pressable
        onPress={() => onOpenList(listId)}
        disabled={selectMode}
        accessibilityRole="button"
        accessibilityLabel={item.name}
        style={styles.itemHeader}
      >
        <Text
          numberOfLines={1}
          style={[styles.itemName, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}
        >
          {item.name}
        </Text>
        <Text style={[styles.itemMeta, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
          {labels.photos_section_count(
            nonMissingPhotoCount(item.photos),
            formatBytes(item.bytes),
          )}
        </Text>
      </Pressable>

      <View style={styles.photoRow}>
        {item.photos.map((photo, index) => (
          <PhotoCell
            key={`${photo.uri}-${index}`}
            item={item}
            photo={photo}
            index={index}
            selectMode={selectMode}
            selectedIds={selectedIds}
            onPhotoPress={onPhotoPress}
            onShowOwners={onShowOwners}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  itemCard: {
    borderWidth: 1,
    borderRadius: CARD_BORDER_RADIUS,
    padding: PHOTO_CARD_METRICS.card.itemPadding,
    marginHorizontal: PHOTO_CARD_METRICS.card.itemMargin,
    marginBottom: PHOTO_CARD_METRICS.card.itemMargin,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.smMid,
  },
  itemName: {
    flex: 1,
    fontWeight: FONT_WEIGHT.semibold,
  },
  itemMeta: {
    flexShrink: 1,
    textAlign: 'right',
    fontWeight: FONT_WEIGHT.medium,
  },
  photoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PHOTO_LIBRARY_METRICS.rowGap,
    marginTop: PHOTO_LIBRARY_METRICS.rowGapBefore,
  },
});

export default memo(PhotoItemCard);
