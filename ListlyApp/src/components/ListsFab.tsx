import { useNavigation } from '@react-navigation/native';
import { useLabels } from '../hooks/useLabels';
import {
  LIST_VIEW_MODES,
  ROUTES,
  type ListViewMode,
  type NavigationProp,
} from '../constants/types';
import Fab from './Fab';

interface Props {
  mode: ListViewMode;
  collectionId?: number;
  onOpenChooser: () => void;
}

/** Mode-aware floating add button for the Home/Collections/Lists screens. */
export default function ListsFab({ mode, collectionId, onOpenChooser }: Props) {
  const navigation = useNavigation<NavigationProp<'Home'>>();
  const labels = useLabels();
  const inHome = mode === LIST_VIEW_MODES.home;
  const inCollections = mode === LIST_VIEW_MODES.collections;
  const inCollectionDetail = mode === LIST_VIEW_MODES.collection;

  return (
    <Fab
      onPress={() => {
        if (inHome) {
          onOpenChooser();
        } else if (inCollectionDetail) {
          navigation.navigate(ROUTES.CreateList, { collectionId });
        } else if (inCollections) {
          navigation.navigate(ROUTES.CreateCollection);
        } else {
          navigation.navigate(ROUTES.CreateList);
        }
      }}
      accessibilityLabel={inCollections ? labels.home_add_collection_fab : labels.home_add}
    />
  );
}
