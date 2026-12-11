import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useLabels } from '../../hooks/useLabels';
import { useAmountFormat } from '../../hooks/useAmountFormat';
import { formatBytes } from '../../utils/formatBytes';
import type { PhotoCard, PhotoEntry, PhotoItem } from '../../utils/photoLibrary';
import { PHOTO_LIBRARY_METRICS } from '../../constants/layout';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { TYPE_SCALE } from '../../constants/typography';
import EntityIconBadge from '../EntityIconBadge';
import PhotoItemCard from './PhotoItemCard';
import PhotoListRow from './PhotoListRow';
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
  const { amountFormat } = useAmountFormat();
  const band = card.collection;

  const lists = card.lists.map(group => (
    <View key={group.id} testID={PHOTO_TEST_IDS.listGroup(group.id)}>
      <PhotoListRow group={group} selectMode={selectMode} onOpenList={onOpenList} />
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
      <Pressable
        testID={PHOTO_TEST_IDS.collection(band.id)}
        onPress={() => onOpenCollection(band.id)}
        disabled={selectMode}
        accessibilityRole="button"
        accessibilityLabel={band.name}
        style={[styles.collectionHeader, { borderBottomColor: c.border }]}
      >
        <EntityIconBadge icon={band.icon} color={band.color} size={30} iconSize={16} />
        <View style={styles.sectionInfo}>
          <Text
            numberOfLines={1}
            style={[styles.collectionName, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}
          >
            {band.name}
          </Text>
          <Text style={[styles.sectionMeta, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
            {labels.photos_section_count(band.photoCount, formatBytes(band.bytes, amountFormat))}
          </Text>
        </View>
        <Ionicons name={ICONS.chevronForward} size={ICON_SIZES.sm} color={c.textSecondary} />
      </Pressable>
      {lists}
    </View>
  );
}

const styles = StyleSheet.create({
  collectionCard: {
    marginHorizontal: 16,
    marginTop: 16,
    borderWidth: 1,
    borderLeftWidth: PHOTO_LIBRARY_METRICS.cardAccentWidth,
    borderRadius: PHOTO_LIBRARY_METRICS.cardRadius,
    paddingBottom: 6,
  },
  standaloneCard: {
    marginTop: 6,
  },
  collectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderBottomWidth: 1,
  },
  collectionName: {
    fontWeight: '700',
    flexShrink: 1,
  },
  standaloneHeader: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 0,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  sectionInfo: {
    flex: 1,
    gap: 2,
  },
  sectionMeta: {
    fontWeight: '500',
  },
});

export default memo(PhotoCollectionCard);
