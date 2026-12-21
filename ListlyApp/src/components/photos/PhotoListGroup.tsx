import { View } from 'react-native';
import type { PhotoEntry, PhotoGroup, PhotoItem } from '../../utils/photoLibrary';
import { ENTITY_KINDS } from '../../constants/types';
import PhotoItemCard from './PhotoItemCard';
import PhotoSectionHeader from './PhotoSectionHeader';
import { PHOTO_TEST_IDS } from './testIds';

interface Props {
  group: PhotoGroup;
  selectMode: boolean;
  selectedIds: ReadonlySet<string>;
  onOpenList: (listId: number) => void;
  onPhotoPress: (item: PhotoItem, photo: PhotoEntry, index: number) => void;
  onShowOwners: (photo: PhotoEntry, currentItemId: number) => void;
}

/** One list group inside a photo card: its header and item cards. */
export default function PhotoListGroup({
  group,
  selectMode,
  selectedIds,
  onOpenList,
  onPhotoPress,
  onShowOwners,
}: Props) {
  return (
    <View testID={PHOTO_TEST_IDS.listGroup(group.id)}>
      <PhotoSectionHeader
        variant={ENTITY_KINDS.list}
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
  );
}
