import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useLabels } from '../hooks/useLabels';
import SearchBar from './SearchBar';

interface Props {
  visible: boolean;
  query: string;
  onQueryChange: (text: string) => void;
  onClose: () => void;
  style?: StyleProp<ViewStyle>;
}

/** Item search bar above the list detail body while searching. */
export default function ListDetailSearchBar({
  visible,
  query,
  onQueryChange,
  onClose,
  style,
}: Props) {
  const labels = useLabels();

  if (!visible) return null;

  return (
    <View style={style}>
      <SearchBar
        placeholder={labels.item_search_placeholder}
        value={query}
        onChangeText={onQueryChange}
        onClose={onClose}
        autoFocus
      />
    </View>
  );
}
