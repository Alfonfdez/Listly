import { TILE_TEST_IDS } from '../constants/testIds';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { NBSP } from '../constants/text';
import { ICONS } from '../constants/icons';
import { contrastInk } from '../utils/color';
import { TYPE_SCALE } from '../constants/typography';
import { tileStyles } from './tileStyles';

const COLLECTION_ICON_SIZE = 10;

export interface TileCollectionProps {
  collection?: { name: string; color: string };
  reserveLine?: boolean;
}

export function TileCollection({ collection, reserveLine = false }: TileCollectionProps) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  if (!collection && !reserveLine) return null;

  // The pill is filled with the collection colour, so the name and the icon use
  // the WCAG contrast ink instead of the colour itself (unreadable as text over
  // the list's tinted tile).
  const ink = collection ? contrastInk(collection.color) : c.textSecondary;
  return (
    <View testID={TILE_TEST_IDS.collection} style={[tileStyles.collectionRow, !collection && tileStyles.collectionRowHidden]}>
      <View
        testID={TILE_TEST_IDS.collectionPill}
        style={[
          tileStyles.collectionPill,
          collection ? { backgroundColor: collection.color } : null,
        ]}
      >
        <Ionicons name={ICONS.collection} size={COLLECTION_ICON_SIZE} color={ink} />
        <Text style={[tileStyles.collectionName, { color: ink, fontSize: fs(TYPE_SCALE.caption) }]} numberOfLines={1}>
          {collection?.name ?? NBSP}
        </Text>
      </View>
    </View>
  );
}
