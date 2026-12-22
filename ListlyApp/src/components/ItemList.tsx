import { DETAIL_TEST_IDS } from '../constants/testIds';
import { StyleSheet, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollView } from 'react-native';
import Animated, { type AnimatedRef } from 'react-native-reanimated';
import type { SortableGridDragEndCallback, SortableGridRenderItem } from 'react-native-sortables';
import { SCROLL_EVENT_THROTTLE_MS, type IconName } from '../constants/types';
import { SPACING, ITEM_LIST_EDGE_GAP } from '../constants/layout';
import type { Item } from '../database/types';
import ItemListEmpty from './ItemListEmpty';
import ItemListGrid from './ItemListGrid';

interface Props {
  /** Items in display order (already filtered and sorted). */
  displayItems: Item[];
  renderItem: SortableGridRenderItem<Item>;
  sortEnabled: boolean;
  onDragEnd: SortableGridDragEndCallback<Item>;
  noResults: boolean;
  emptyIcon: IconName;
  scrollRef: AnimatedRef<ScrollView>;
  /** Fired when the content grows, e.g. to scroll to a just-added row. */
  onContentSizeChange?: (width: number, height: number) => void;
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  onLayout?: (event: LayoutChangeEvent) => void;
  /** Gap above the first row; used when the batch toolbar is hidden. */
  contentPaddingTop?: number;
  /** Select mode hides the batch toolbar; keep the same gap above the grid. */
  selectMode?: boolean;
}

/** Scrolling item list with the empty / no-results states and drag reordering. */
export default function ItemList({
  displayItems,
  renderItem,
  sortEnabled,
  onDragEnd,
  noResults,
  emptyIcon,
  scrollRef,
  onContentSizeChange,
  onScroll,
  onLayout,
  contentPaddingTop = 0,
  selectMode = false,
}: Props) {
  return (
    <Animated.ScrollView
      ref={scrollRef}
      testID={DETAIL_TEST_IDS.itemList}
      style={styles.list}
      contentContainerStyle={[
        styles.content,
        selectMode && styles.selectContent,
        contentPaddingTop > 0 && { paddingTop: contentPaddingTop },
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      scrollEventThrottle={SCROLL_EVENT_THROTTLE_MS}
      onScroll={onScroll}
      onLayout={onLayout}
      onContentSizeChange={onContentSizeChange}
    >
      {displayItems.length === 0 ? (
        <ItemListEmpty noResults={noResults} emptyIcon={emptyIcon} />
      ) : (
        <ItemListGrid
          displayItems={displayItems}
          renderItem={renderItem}
          sortEnabled={sortEnabled}
          onDragEnd={onDragEnd}
          scrollRef={scrollRef}
        />
      )}
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: SPACING.md,
    paddingBottom: ITEM_LIST_EDGE_GAP,
  },
  selectContent: {
    paddingTop: ITEM_LIST_EDGE_GAP,
  },
});
