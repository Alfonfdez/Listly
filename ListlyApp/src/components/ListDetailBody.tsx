import { DETAIL_TEST_IDS } from '../constants/testIds';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';
import ListDetailSearchBar from './ListDetailSearchBar';
import ListDetailStickyHeader from './ListDetailStickyHeader';
import ListDetailSelectAllRow from './ListDetailSelectAllRow';
import ItemList from './ItemList';
import ListDetailBottomBar from './ListDetailBottomBar';
import { SPACING } from '../constants/layout';

export interface ListDetailBodyProps {
  keyboardOpen: boolean;
  keyboardHeight: number;
  searchBar: Omit<ComponentProps<typeof ListDetailSearchBar>, 'style'>;
  stickyHeader: Omit<ComponentProps<typeof ListDetailStickyHeader>, 'surfaceStyle'>;
  selectAll: ComponentProps<typeof ListDetailSelectAllRow>;
  itemList: ComponentProps<typeof ItemList>;
  bottomBar: ComponentProps<typeof ListDetailBottomBar>;
}

/** Scrollable list-detail body: search, sticky header, items and bottom bar. */
export default function ListDetailBody({
  keyboardOpen,
  keyboardHeight,
  searchBar,
  stickyHeader,
  selectAll,
  itemList,
  bottomBar,
}: ListDetailBodyProps) {
  return (
    <View
      testID={DETAIL_TEST_IDS.listBody}
      style={[styles.body, keyboardOpen && { paddingBottom: keyboardHeight }]}
    >
      <ListDetailSearchBar {...searchBar} style={styles.topPad} />
      <ListDetailStickyHeader {...stickyHeader} surfaceStyle={styles.headerSurface} />
      <ListDetailSelectAllRow {...selectAll} />
      <ItemList {...itemList} />
      <ListDetailBottomBar {...bottomBar} />
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
  },
  headerSurface: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.smMid,
    paddingBottom: SPACING.xsMid,
    borderBottomWidth: 1,
  },
  topPad: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
  },
});
