import { memo } from 'react';
import { Image, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useLabels } from '../../hooks/useLabels';
import { useAmountFormat } from '../../hooks/useAmountFormat';
import { formatBytes } from '../../utils/formatBytes';
import { contrastInk } from '../../utils/color';
import { photoRefKey, type PhotoEntry, type PhotoItem } from '../../utils/photoLibrary';
import { PHOTO_LIBRARY_METRICS } from '../../constants/layout';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { TYPE_SCALE } from '../../constants/typography';
import { CARD_BORDER_RADIUS } from '../componentStyles';
import SelectionCheckbox from '../SelectionCheckbox';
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
  const { amountFormat } = useAmountFormat();
  const sizeText = (bytes: number) => formatBytes(bytes, amountFormat);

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
            item.photos.filter(photo => !photo.missing).length,
            sizeText(item.bytes),
          )}
        </Text>
      </Pressable>

      <View style={styles.photoRow}>
        {item.photos.map((photo, index) => {
          const refKey = photoRefKey({ itemId: item.id, uri: photo.uri });
          const selected = selectedIds.has(refKey);
          const others = photo.owners.filter(owner => owner.itemId !== item.id);
          const sharedCaption = others.length === 0
            ? null
            : others.length === 1
              ? labels.photos_also_in(others[0].itemName)
              : labels.photos_also_in_count(others.length);
          return (
            <View key={`${photo.uri}-${index}`} testID={PHOTO_TEST_IDS.cell(item.id, index)} style={styles.photoCell}>
              <Pressable
                testID={PHOTO_TEST_IDS.thumb(item.id, index)}
                onPress={() => onPhotoPress(item, photo, index)}
                disabled={photo.missing}
                style={[
                  styles.photoTile,
                  {
                    borderColor: photo.missing ? c.warning : selected ? c.primary : c.border,
                    borderWidth: !photo.missing && selected ? 2 : 1,
                    backgroundColor: c.surface,
                  },
                ]}
                accessibilityRole={selectMode && !photo.missing ? 'checkbox' : 'imagebutton'}
                accessibilityLabel={
                  photo.missing
                    ? labels.photos_missing_photo
                    : [labels.photos_photo_label(sizeText(photo.bytes)), sharedCaption]
                      .filter(Boolean)
                      .join(', ')
                }
                accessibilityState={selectMode && !photo.missing ? { checked: selected } : undefined}
              >
                {photo.missing ? (
                  <Ionicons name={ICONS.alertCircle} size={ICON_SIZES.lg} color={c.warning} />
                ) : (
                  <Image source={{ uri: photo.uri }} style={styles.photoImage} />
                )}
                {photo.sharedWith > 1 ? (
                  <View style={[styles.sharedBadge, { backgroundColor: c.primary }]}>
                    <Text style={[styles.sharedText, { color: contrastInk(c.primary), fontSize: fs(TYPE_SCALE.micro) }]}>
                      {photo.sharedWith}
                    </Text>
                  </View>
                ) : null}
                {selectMode && !photo.missing ? (
                  <View style={[styles.selectionChip, { backgroundColor: c.background, borderColor: c.border }]}>
                    <SelectionCheckbox selected={selected} size={ICON_SIZES.xxs} />
                  </View>
                ) : null}
              </Pressable>
              <Text
                numberOfLines={2}
                style={[styles.photoSize, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.micro) }]}
              >
                {photo.missing ? labels.photos_missing_photo : sizeText(photo.bytes)}
              </Text>
              {sharedCaption ? (
                <TouchableOpacity
                  testID={PHOTO_TEST_IDS.owners(item.id, index)}
                  onPress={() => onShowOwners(photo, item.id)}
                  style={styles.sharedCaption}
                  accessibilityRole="button"
                  accessibilityLabel={sharedCaption}
                >
                  <Text
                    numberOfLines={3}
                    style={[styles.photoShared, { color: c.primary, fontSize: fs(TYPE_SCALE.micro) }]}
                  >
                    {sharedCaption}
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  itemCard: {
    borderWidth: 1,
    borderRadius: CARD_BORDER_RADIUS,
    padding: 12,
    marginHorizontal: 8,
    marginBottom: 8,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  itemName: {
    flex: 1,
    fontWeight: '600',
  },
  itemMeta: {
    flexShrink: 1,
    textAlign: 'right',
    fontWeight: '500',
  },
  photoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PHOTO_LIBRARY_METRICS.rowGap,
    marginTop: PHOTO_LIBRARY_METRICS.rowGapBefore,
  },
  photoCell: {
    width: PHOTO_LIBRARY_METRICS.cellWidth,
    alignItems: 'center',
    gap: PHOTO_LIBRARY_METRICS.cellGap,
  },
  photoTile: {
    width: PHOTO_LIBRARY_METRICS.tileSize,
    height: PHOTO_LIBRARY_METRICS.tileSize,
    borderRadius: PHOTO_LIBRARY_METRICS.tileRadius,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  selectionChip: {
    position: 'absolute',
    top: PHOTO_LIBRARY_METRICS.badgeOffset,
    left: PHOTO_LIBRARY_METRICS.badgeOffset,
    width: PHOTO_LIBRARY_METRICS.selectChipSize,
    height: PHOTO_LIBRARY_METRICS.selectChipSize,
    borderRadius: 4,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  sharedBadge: {
    position: 'absolute',
    right: PHOTO_LIBRARY_METRICS.badgeOffset,
    bottom: PHOTO_LIBRARY_METRICS.badgeOffset,
    minWidth: PHOTO_LIBRARY_METRICS.badgeSize,
    height: PHOTO_LIBRARY_METRICS.badgeSize,
    borderRadius: PHOTO_LIBRARY_METRICS.badgeSize / 2,
    paddingHorizontal: PHOTO_LIBRARY_METRICS.badgePadding,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  sharedText: {
    fontWeight: '700',
  },
  photoSize: {
    textAlign: 'center',
    fontWeight: '500',
  },
  photoShared: {
    textAlign: 'center',
    fontWeight: '600',
  },
  sharedCaption: {
    width: '100%',
  },
});

export default memo(PhotoItemCard);
