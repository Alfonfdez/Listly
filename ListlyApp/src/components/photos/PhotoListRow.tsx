import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useLabels } from '../../hooks/useLabels';
import { useAmountFormat } from '../../hooks/useAmountFormat';
import { formatBytes } from '../../utils/formatBytes';
import type { PhotoGroup } from '../../utils/photoLibrary';
import { TYPE_SCALE } from '../../constants/typography';
import EntityIconBadge from '../EntityIconBadge';
import { PHOTO_TEST_IDS } from './testIds';

interface Props {
  group: PhotoGroup;
  selectMode: boolean;
  onOpenList: (listId: number) => void;
}

/** Header row of one list inside a photo card. */
function PhotoListRow({ group, selectMode, onOpenList }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();
  const { amountFormat } = useAmountFormat();

  return (
    <Pressable
      testID={PHOTO_TEST_IDS.listHeader(group.id)}
      onPress={() => onOpenList(group.id)}
      disabled={selectMode}
      accessibilityRole="button"
      accessibilityLabel={group.name}
      style={styles.listRow}
    >
      <EntityIconBadge icon={group.icon} color={group.color} size={24} iconSize={14} />
      <View style={styles.sectionInfo}>
        <Text
          numberOfLines={1}
          style={[styles.sectionName, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]}
        >
          {group.name}
        </Text>
        <Text style={[styles.sectionMeta, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
          {labels.photos_section_count(group.photoCount, formatBytes(group.bytes, amountFormat))}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 4,
  },
  sectionInfo: {
    flex: 1,
    gap: 2,
  },
  sectionName: {
    fontWeight: '600',
  },
  sectionMeta: {
    fontWeight: '500',
  },
});

export default memo(PhotoListRow);
