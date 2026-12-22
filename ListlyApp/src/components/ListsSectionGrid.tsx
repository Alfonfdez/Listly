import type { ScrollView } from 'react-native';
import type { AnimatedRef } from 'react-native-reanimated';
import Sortable, {
  type ActiveItemDroppedCallback,
  type DragStartCallback,
  type SortableGridDragEndParams,
  type SortableGridRenderItem,
} from 'react-native-sortables';
import {
  AUTO_SCROLL_ACTIVATION_OFFSET,
  AUTO_SCROLL_MAX_VELOCITY,
} from '../constants/types';

interface Props<T extends { id: number }> {
  gridKey: string;
  data: T[];
  renderItem: SortableGridRenderItem<T>;
  columns: number;
  columnGap: number;
  rowGap: number;
  sortEnabled: boolean;
  scrollRef: AnimatedRef<ScrollView>;
  onDragEnd: (params: SortableGridDragEndParams<T>) => void;
  onDragStart: DragStartCallback;
  onActiveItemDropped?: ActiveItemDroppedCallback;
}

/** Shared sortable grid configuration for the Home/Collections lists sections. */
export default function ListsSectionGrid<T extends { id: number }>({
  gridKey,
  data,
  renderItem,
  columns,
  columnGap,
  rowGap,
  sortEnabled,
  scrollRef,
  onDragEnd,
  onDragStart,
  onActiveItemDropped,
}: Props<T>) {
  return (
    <Sortable.Grid
      key={gridKey}
      data={data}
      renderItem={renderItem}
      keyExtractor={item => String(item.id)}
      columns={columns}
      sortEnabled={sortEnabled}
      columnGap={columnGap}
      rowGap={rowGap}
      scrollableRef={scrollRef}
      autoScrollDirection="vertical"
      autoScrollActivationOffset={AUTO_SCROLL_ACTIVATION_OFFSET}
      autoScrollMaxVelocity={AUTO_SCROLL_MAX_VELOCITY}
      onDragEnd={onDragEnd}
      onDragStart={onDragStart}
      {...(onActiveItemDropped ? { onActiveItemDropped } : {})}
    />
  );
}
