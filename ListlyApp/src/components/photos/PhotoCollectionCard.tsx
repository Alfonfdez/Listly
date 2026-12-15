import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useLabels } from '../../hooks/useLabels';
import type { PhotoEntry, PhotoItem } from '../../utils/photoLibrary';
import type { PhotoCard } from '../../utils/photoBands';
import { PHOTO_CARD_METRICS, PHOTO_LIBRARY_METRICS } from '../../constants/layout';
import { FONT_WEIGHT, TYPE_SCALE } from '../../constants/typography';
import PhotoItemCard from './PhotoItemCard';
import PhotoSectionHeader from './PhotoSectionHeader';
import { PHOTO_TEST_IDS } from './testIds';

interface Props {
  card: PhotoCard;
  showStandaloneLabel: boolean;
  selectMode: boolean;
  selectedIds: ReadonlySet<string>;
  onOpenList: (listId: number) => void;
  onOpenCollection: (collectionId: number) => void;
  onPhotoPress: (item: PhotoItem, photo: PhotoEntry, index: number) => void;
  onShowOwners: (photo: PhotoEntry, currentItemId: number) => void;
}

/**
 * One container card: a collection header over its lists, or the standalone
 * lists under the "not in a collection" label.
 */
function PhotoCollectionCard({
  card,
  showStandaloneLabel,
  selectMode,
  selectedIds,
  onOpenList,
  onOpenCollection,
  onPhotoPress,
  onShowOwners,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();
  const band = card.collection;

  const lists = card.lists.map(group => (
    <View key={group.id} testID={PHOTO_TEST_IDS.listGroup(group.id)}>
      <PhotoSectionHeader
        variant="list"
        testID={PHOTO_TEST_IDS.listHeader(group.id)}
        name={group.name}
        icon={group.icon}
        color={group.color}
        photoCount={group.photoCount}
        bytes={group.bytes}
        onPress={() => onOpenList(group.id)}
        disabled={selectMode}
      />
      {group.items.map(item => (
        <PhotoItemCard
          key={item.id}
          item={item}
          listId={group.id}
          selectMode={selectMode}
          selectedIds={selectedIds}
          onOpenList={onOpenList}
          onPhotoPress={onPhotoPress}
          onShowOwners={onShowOwners}
        />
      ))}
    </View>
  ));

  if (!band) {
    return (
      <View>
        {showStandaloneLabel ? (
          <Text style={[styles.standaloneHeader, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
            {labels.photos_no_collection}
          </Text>
        ) : null}
        <View
          testID={PHOTO_TEST_IDS.standaloneCard}
          style={[
            styles.collectionCard,
            showStandaloneLabel ? styles.standaloneCard : null,
            { backgroundColor: c.surface, borderColor: c.border },
          ]}
        >
          {lists}
        </View>
      </View>
    );
  }

  return (
    <View
      testID={PHOTO_TEST_IDS.collectionCard(band.id)}
      style={[
        styles.collectionCard,
        { backgroundColor: c.surface, borderColor: c.border, borderLeftColor: band.color },
      ]}
    >
      <PhotoSectionHeader
        variant="collection"
        testID={PHOTO_TEST_IDS.collection(band.id)}
        name={band.name}
        icon={band.icon}
        color={band.color}
        photoCount={band.photoCount}
        bytes={band.bytes}
        onPress={() => onOpenCollection(band.id)}
        disabled={selectMode}
        showChevron
      />
      {lists}
    </View>
  );
}

const styles = StyleSheet.create({
  collectionCard: {
    marginHorizontal: PHOTO_CARD_METRICS.page.gutter,
    marginTop: PHOTO_CARD_METRICS.card.marginTop,
    borderWidth: 1,
    borderLeftWidth: PHOTO_LIBRARY_METRICS.cardAccentWidth,
    borderRadius: PHOTO_LIBRARY_METRICS.cardRadius,
    paddingBottom: PHOTO_CARD_METRICS.card.paddingBottom,
  },
  standaloneCard: {
    marginTop: PHOTO_CARD_METRICS.card.standaloneMarginTop,
  },
  standaloneHeader: {
    paddingHorizontal: PHOTO_CARD_METRICS.page.gutter,
    paddingTop: PHOTO_CARD_METRICS.header.standaloneTop,
    paddingBottom: 0,
    fontWeight: FONT_WEIGHT.semibold,
    textTransform: 'uppercase',
    letterSpacing: PHOTO_CARD_METRICS.header.standaloneLetterSpacing,
  },
});

export default memo(PhotoCollectionCard);
