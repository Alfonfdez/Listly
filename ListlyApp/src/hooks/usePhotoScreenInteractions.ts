import { useCallback, useState } from 'react';
import { ROUTES, type NavigationProp } from '../constants/types';
import { photoRefKey } from '../utils/photoQueries';
import type { PhotoEntry, PhotoItem, PhotoOwnersTarget } from '../utils/photoLibrary';

interface ViewerState {
  photos: string[];
  index: number;
}

interface Options {
  navigation: NavigationProp<'Photos'>;
  selectMode: boolean;
  toggleItem: (key: string) => void;
}

/** Viewer, owners sheet, missing filter and navigation handlers for the Photos screen. */
export function usePhotoScreenInteractions({ navigation, selectMode, toggleItem }: Options) {
  const [missingOnly, setMissingOnly] = useState(false);
  const [viewer, setViewer] = useState<ViewerState | null>(null);
  const [ownersFor, setOwnersFor] = useState<PhotoOwnersTarget | null>(null);

  const resetMissingFilter = useCallback(() => setMissingOnly(false), []);
  const toggleMissingFilter = useCallback(() => setMissingOnly(previous => !previous), []);

  const openViewer = useCallback((item: PhotoItem, index: number) => {
    if (item.photos[index]?.missing) return;
    setViewer({ photos: item.photos.map(photo => photo.uri), index });
  }, []);

  const onPhotoPress = useCallback((item: PhotoItem, photo: PhotoEntry, index: number) => {
    if (photo.missing) return;
    if (selectMode) toggleItem(photoRefKey({ itemId: item.id, uri: photo.uri }));
    else openViewer(item, index);
  }, [selectMode, toggleItem, openViewer]);

  const openList = useCallback((listId: number) => {
    if (selectMode) return;
    navigation.navigate(ROUTES.ListDetail, { listId });
  }, [selectMode, navigation]);

  const openCollection = useCallback((collectionId: number) => {
    if (selectMode) return;
    navigation.navigate(ROUTES.CollectionDetail, { collectionId });
  }, [selectMode, navigation]);

  const showOwners = useCallback((photo: PhotoEntry, currentItemId: number) => {
    setOwnersFor({ photo, currentItemId });
  }, []);

  const closeViewer = useCallback(() => setViewer(null), []);
  const closeOwners = useCallback(() => setOwnersFor(null), []);

  return {
    missingOnly,
    toggleMissingFilter,
    resetMissingFilter,
    viewer,
    onPhotoPress,
    closeViewer,
    ownersFor,
    showOwners,
    closeOwners,
    openList,
    openCollection,
  };
}
