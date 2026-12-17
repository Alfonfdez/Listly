import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLabels } from '../hooks/useLabels';
import { SCREEN_PADDING } from './componentStyles';
import SearchBar from './SearchBar';
import SelectAllRow from './SelectAllRow';

interface Props {
  header?: ReactNode;
  searchActive: boolean;
  query: string;
  onQueryChange: (text: string) => void;
  onSearchClose: () => void;
  selectMode: boolean;
  selectableCount: number;
  allSelected: boolean;
  selectableListIds: readonly number[];
  selectableCollectionIds: readonly number[];
  onToggleSelectAll: (listIds: readonly number[], collectionIds: readonly number[]) => void;
}

/** Optional header, search bar and select-all row above the lists grids. */
export default function ListsViewHeader({
  header,
  searchActive,
  query,
  onQueryChange,
  onSearchClose,
  selectMode,
  selectableCount,
  allSelected,
  selectableListIds,
  selectableCollectionIds,
  onToggleSelectAll,
}: Props) {
  const labels = useLabels();

  return (
    <>
      {header}
      {searchActive ? (
        <SearchBar
          placeholder={labels.home_search_placeholder}
          value={query}
          onChangeText={onQueryChange}
          onClose={onSearchClose}
          autoFocus
        />
      ) : null}

      {selectMode && selectableCount > 0 ? (
        <View style={styles.selectAllWrap}>
          <SelectAllRow
            allSelected={allSelected}
            countLabel={labels.select_count(selectableCount)}
            selectAllLabel={labels.select_all}
            deselectAllLabel={labels.deselect_all}
            onToggle={() => onToggleSelectAll(selectableListIds, selectableCollectionIds)}
          />
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  selectAllWrap: {
    marginHorizontal: -SCREEN_PADDING,
  },
});
