import { StyleSheet, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollView } from 'react-native';
import Animated, { type AnimatedRef } from 'react-native-reanimated';
import Sortable, { type SortableGridDragEndCallback, type SortableGridRenderItem } from 'react-native-sortables';
import { useLabels } from '../hooks/useLabels';
import { AUTO_SCROLL_ACTIVATION_OFFSET, AUTO_SCROLL_MAX_VELOCITY, SCROLL_EVENT_THROTTLE_MS, type IconName } from '../constants/types';
import { ITEM_LIST_EDGE_GAP, ITEM_ROW_GAP } from '../constants/layout';
import type { Item } from '../database/types';
import { ICONS } from '../constants/icons';
import EmptyState from './EmptyState';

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
  const labels = useLabels();

  return (
    <Animated.ScrollView
      ref={scrollRef}
      testID="item-list"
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
        noResults ? (
          <EmptyState icon={ICONS.search} message={labels.home_no_results} />
        ) : (
          <EmptyState
            icon={emptyIcon}
            message={labels.item_empty}
            hint={labels.item_empty_hint}
          />
        )
      ) : (
        <Sortable.Grid
          data={displayItems}
          keyExtractor={item => String(item.id)}
          renderItem={renderItem}
          columns={1}
          // The default scale-in starts new rows at 0.5; collapsing the add
          // bar's note/photo details interrupts it and leaves a half-size row.
          itemEntering={null}
          itemExiting={null}
          sortEnabled={sortEnabled}
          rowGap={ITEM_ROW_GAP}
          scrollableRef={scrollRef}
          autoScrollDirection="vertical"
          autoScrollActivationOffset={AUTO_SCROLL_ACTIVATION_OFFSET}
          autoScrollMaxVelocity={AUTO_SCROLL_MAX_VELOCITY}
          onDragEnd={onDragEnd}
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
    paddingHorizontal: 12,
    paddingBottom: ITEM_LIST_EDGE_GAP,
  },
  selectContent: {
    paddingTop: ITEM_LIST_EDGE_GAP,
  },
});
