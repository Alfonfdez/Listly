import type { ScrollView } from 'react-native';
import type { AnimatedRef } from 'react-native-reanimated';
import type {
  ActiveItemDroppedCallback,
  DragStartCallback,
  SortableGridDragEndParams,
  SortableGridRenderItem,
} from 'react-native-sortables';
import type { IconName } from '../constants/types';
import SectionTitle from './SectionTitle';
import ListsSectionGrid from './ListsSectionGrid';

export interface ListsGridSectionProps<T extends { id: number }> {
  showTitle: boolean;
  titleIcon: IconName;
  titleLabel: string;
  showGrid: boolean;
  gridKey: string;
  data: T[];
  renderItem: SortableGridRenderItem<T>;
  columns: number;
  sortEnabled: boolean;
  columnGap: number;
  rowGap: number;
  scrollRef: AnimatedRef<ScrollView>;
  onDragEnd: (params: SortableGridDragEndParams<T>) => void;
  onDragStart: DragStartCallback;
  onActiveItemDropped?: ActiveItemDroppedCallback;
}

/** Optional section heading plus its sortable entity grid. */
export default function ListsGridSection<T extends { id: number }>({
  showTitle,
  titleIcon,
  titleLabel,
  showGrid,
  gridKey,
  data,
  renderItem,
  columns,
  sortEnabled,
  columnGap,
  rowGap,
  scrollRef,
  onDragEnd,
  onDragStart,
  onActiveItemDropped,
}: ListsGridSectionProps<T>) {
  return (
    <>
      {showTitle ? <SectionTitle icon={titleIcon} label={titleLabel} /> : null}
      {showGrid ? (
        <ListsSectionGrid
          gridKey={gridKey}
          data={data}
          renderItem={renderItem}
          columns={columns}
          sortEnabled={sortEnabled}
          columnGap={columnGap}
          rowGap={rowGap}
          scrollRef={scrollRef}
          onDragEnd={onDragEnd}
          onDragStart={onDragStart}
          onActiveItemDropped={onActiveItemDropped}
        />
      ) : null}
    </>
  );
}
