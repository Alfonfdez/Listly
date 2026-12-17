import { StyleSheet, View } from 'react-native';
import { useLabels } from '../../hooks/useLabels';
import { ICONS } from '../../constants/icons';
import EmptyState from '../EmptyState';

const EMPTY_MIN_HEIGHT = 260;

interface Props {
  query: string;
  missingOnly: boolean;
  hasError: boolean;
}

/** Empty/no-results state for the Photos list. */
export default function PhotosEmptyState({ query, missingOnly, hasError }: Props) {
  const labels = useLabels();

  return (
    <View style={styles.empty}>
      {query.trim() !== '' || missingOnly ? (
        <EmptyState icon={ICONS.search} message={labels.home_no_results} />
      ) : (
        <EmptyState
          icon={ICONS.images}
          message={labels.photos_empty}
          hint={hasError ? undefined : labels.photos_empty_hint}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    flex: 1,
    minHeight: EMPTY_MIN_HEIGHT,
  },
});
