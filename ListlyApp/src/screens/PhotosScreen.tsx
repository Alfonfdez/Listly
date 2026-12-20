import { FlatList, StyleSheet } from 'react-native';
import { usePhotosScreen } from '../hooks/usePhotosScreen';
import type { PhotoCard } from '../utils/photoBands';
import { PHOTO_CARD_METRICS } from '../constants/layout';
import ScreenShell from '../components/ScreenShell';
import LoadingIndicator from '../components/LoadingIndicator';
import PhotosSelectAllRow from '../components/PhotosSelectAllRow';
import PhotosSelectionBar from '../components/PhotosSelectionBar';
import PhotosEmptyState from '../components/photos/PhotosEmptyState';
import PhotosHeader from '../components/photos/PhotosHeader';
import PhotosScreenModals from '../components/photos/PhotosScreenModals';
import { PHOTO_TEST_IDS } from '../components/photos/testIds';

const photoCardKey = (card: PhotoCard) => card.key;

export default function PhotosScreen() {
  const {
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
  } = usePhotosScreen();

  if (loading && !library) {
    return (
      <ScreenShell>
        <LoadingIndicator />
      </ScreenShell>
    );
  }

  const header = (
    <PhotosHeader
      summary={summary}
      missingCount={missingCount}
      missingOnly={missingOnly}
      onToggleMissing={toggleMissingFilter}
      onRemoveMissing={openMissingConfirm}
      searchActive={searchActive}
      selectMode={selectMode}
      query={query}
      onQueryChange={setQuery}
      onSearchClose={closeSearch}
    />
  );

  return (
    <ScreenShell>
      {selectMode && visibleKeys.length > 0 ? (
        <PhotosSelectAllRow
          visibleCount={visibleKeys.length}
          allSelected={allSelected(visibleKeys)}
          onToggle={() => toggleSelectAll(visibleKeys)}
        />
      ) : null}

      <FlatList
        testID={PHOTO_TEST_IDS.list}
        data={cards}
        keyExtractor={photoCardKey}
        ListHeaderComponent={header}
        renderItem={renderCard}
        ListEmptyComponent={
          <PhotosEmptyState
            query={query}
            missingOnly={missingOnly}
            hasError={Boolean(error)}
          />
        }
        contentContainerStyle={styles.listContent}
      />

      {selectMode ? (
        <PhotosSelectionBar
          selectedCount={selectedIds.size}
          onDelete={openDeleteConfirm}
          onCancel={exitSelectMode}
        />
      ) : null}

      <PhotosScreenModals
        confirm={confirm}
        busy={busy}
        selectedCount={selectedIds.size}
        missingCount={missingUris.length}
        onConfirmCancel={closeConfirm}
        onConfirmDelete={acceptDelete}
        ownersFor={ownersFor}
        onCloseOwners={closeOwners}
        onOpenList={openList}
        viewer={viewer}
        onCloseViewer={closeViewer}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: PHOTO_CARD_METRICS.page.listBottom,
  },
});
