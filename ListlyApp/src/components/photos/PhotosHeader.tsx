import { StyleSheet, View } from 'react-native';
import { useLabels } from '../../hooks/useLabels';
import type { PhotoSummary } from '../../utils/photoLibrary';
import { PHOTO_CARD_METRICS } from '../../constants/layout';
import SearchBar from '../SearchBar';
import PhotoSummaryCard from './PhotoSummaryCard';
import MissingPhotosCard from './MissingPhotosCard';

interface Props {
  summary?: PhotoSummary;
  missingCount: number;
  missingOnly: boolean;
  onToggleMissing: () => void;
  onRemoveMissing: () => void;
  searchActive: boolean;
  selectMode: boolean;
  query: string;
  onQueryChange: (text: string) => void;
  onSearchClose: () => void;
}

/** Photos screen header: summary card, missing-reference warning and search bar. */
export default function PhotosHeader({
  summary,
  missingCount,
  missingOnly,
  onToggleMissing,
  onRemoveMissing,
  searchActive,
  selectMode,
  query,
  onQueryChange,
  onSearchClose,
}: Props) {
  const labels = useLabels();

  return (
    <View style={styles.header}>
      <PhotoSummaryCard summary={summary} />

      {missingCount > 0 ? (
        <MissingPhotosCard
          missingCount={missingCount}
          missingOnly={missingOnly}
          onToggleFilter={onToggleMissing}
          onRemove={onRemoveMissing}
        />
      ) : null}

      {searchActive && !selectMode ? (
        <SearchBar
          placeholder={labels.photos_search_placeholder}
          value={query}
          onChangeText={onQueryChange}
          onClose={onSearchClose}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: PHOTO_CARD_METRICS.page.gutter,
    paddingTop: PHOTO_CARD_METRICS.page.headerTop,
  },
});
