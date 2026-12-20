import { useCallback, useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { useScreenSearch } from './useScreenSearch';
import { useSelectSearchHeader } from './useSelectSearchHeader';
import { usePhotoLibrary } from './usePhotoLibrary';
import { usePhotoLibraryView } from './usePhotoLibraryView';
import { usePhotoDeleteFlow } from './usePhotoDeleteFlow';
import { usePhotoSelection } from './usePhotoSelection';
import { usePhotoScreenInteractions } from './usePhotoScreenInteractions';
import type { PhotoCard } from '../utils/photoBands';
import type { NavigationProp } from '../constants/types';
import PhotoCollectionCard from '../components/photos/PhotoCollectionCard';

/** Data, selection, search, delete flow and card renderer wiring for PhotosScreen. */
export function usePhotosScreen() {
  const navigation = useNavigation<NavigationProp<'Photos'>>();
  const { collections, clearListItemsCache, refresh } = useApp();
  const { library, loading, error, reload } = usePhotoLibrary();
  const {
    selectMode,
    selectedIds,
    toggleSelectMode,
    toggleItem,
    allSelected,
    toggleSelectAll,
    reconcileSelection,
    exitSelectMode,
  } = usePhotoSelection();

  const { searchActive, query, setQuery, openSearch, closeSearch } = useScreenSearch();
  const {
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
  } = usePhotoScreenInteractions({ navigation, selectMode, toggleItem });

  const {
    summary,
    photoCount,
    missingCount,
    visibleKeys,
    refsByKey,
    missingUris,
    cards,
    showStandaloneLabel,
  } = usePhotoLibraryView({ library, collections, query, missingOnly });
  const {
    confirm,
    busy,
    openDeleteConfirm,
    openMissingConfirm,
    closeConfirm,
    acceptDelete,
  } = usePhotoDeleteFlow({
    selectedIds,
    refsByKey,
    missingUris,
    resetMissingFilter,
    exitSelectMode,
    clearListItemsCache,
    refresh,
    reload,
  });

  useEffect(() => {
    if (selectMode) reconcileSelection(visibleKeys);
  }, [selectMode, visibleKeys, reconcileSelection]);

  useSelectSearchHeader({
    navigation,
    searchActive,
    onSearchClose: closeSearch,
    onSearchToggle: openSearch,
    selectMode,
    visible: photoCount > 0,
    showSelect: photoCount > 0,
    onToggleSelect: toggleSelectMode,
  });

  const renderCard = useCallback(({ item }: { item: PhotoCard }) => (
    <PhotoCollectionCard
      card={item}
      showStandaloneLabel={showStandaloneLabel}
      selectMode={selectMode}
      selectedIds={selectedIds}
      onOpenList={openList}
      onOpenCollection={openCollection}
      onPhotoPress={onPhotoPress}
      onShowOwners={showOwners}
    />
  ), [showStandaloneLabel, selectMode, selectedIds, openList, openCollection, onPhotoPress, showOwners]);

  return {
    loading,
    library,
    error,
    selectMode,
    selectedIds,
    allSelected,
    toggleSelectAll,
    exitSelectMode,
    searchActive,
    query,
    setQuery,
    closeSearch,
    missingOnly,
    toggleMissingFilter,
    openMissingConfirm,
    summary,
    missingCount,
    visibleKeys,
    missingUris,
    cards,
    confirm,
    busy,
    openDeleteConfirm,
    closeConfirm,
    acceptDelete,
    ownersFor,
    closeOwners,
    openList,
    viewer,
    closeViewer,
    renderCard,
  };
}
