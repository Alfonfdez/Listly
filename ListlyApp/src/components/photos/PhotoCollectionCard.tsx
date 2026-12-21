import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useLabels } from '../../hooks/useLabels';
import type { PhotoEntry, PhotoItem } from '../../utils/photoLibrary';
import type { PhotoCard } from '../../utils/photoBands';
import { PHOTO_CARD_METRICS } from '../../constants/layout';
import { ENTITY_KINDS } from '../../constants/types';
import { FONT_WEIGHT, TYPE_SCALE } from '../../constants/typography';
import PhotoCardShell from './PhotoCardShell';
import PhotoListGroup from './PhotoListGroup';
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
    <PhotoListGroup
      key={group.id}
      group={group}
      selectMode={selectMode}
      selectedIds={selectedIds}
      onOpenList={onOpenList}
      onPhotoPress={onPhotoPress}
      onShowOwners={onShowOwners}
    />
  ));

  if (!band) {
    return (
      <View>
        {showStandaloneLabel ? (
          <Text style={[styles.standaloneHeader, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
            {labels.photos_no_collection}
          </Text>
        ) : null}
        <PhotoCardShell testID={PHOTO_TEST_IDS.standaloneCard} standalone={showStandaloneLabel}>
          {lists}
        </PhotoCardShell>
      </View>
    );
  }

  return (
    <PhotoCardShell testID={PHOTO_TEST_IDS.collectionCard(band.id)} accentColor={band.color}>
      <PhotoSectionHeader
        variant={ENTITY_KINDS.collection}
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
    </PhotoCardShell>
  );
}

const styles = StyleSheet.create({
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
