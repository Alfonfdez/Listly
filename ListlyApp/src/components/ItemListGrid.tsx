import type { ScrollView } from 'react-native';
import type { AnimatedRef } from 'react-native-reanimated';
import Sortable, {
  type SortableGridDragEndCallback,
  type SortableGridRenderItem,
} from 'react-native-sortables';
import type { Item } from '../database/types';
import {
  AUTO_SCROLL_ACTIVATION_OFFSET,
  AUTO_SCROLL_MAX_VELOCITY,
} from '../constants/types';
import { ITEM_ROW_GAP } from '../constants/layout';

interface Props {
  displayItems: Item[];
  renderItem: SortableGridRenderItem<Item>;
  sortEnabled: boolean;
  onDragEnd: SortableGridDragEndCallback<Item>;
  scrollRef: AnimatedRef<ScrollView>;
}

/** Single-column sortable grid used by the list-detail item list. */
export default function ItemListGrid({
  displayItems,
  renderItem,
  sortEnabled,
  onDragEnd,
  scrollRef,
}: Props) {
  return (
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
  );
}
