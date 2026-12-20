import { useCallback, useMemo } from 'react';
import type { ScrollView } from 'react-native';
import { useAnimatedRef } from 'react-native-reanimated';
import type { Item } from '../database/types';
import type { AmountFormatOptions } from '../utils/numeric';
import { useDragOrder } from './useDragOrder';
import { useItemSort } from './useItemSort';
import { useItemScroll } from './useItemScroll';
import { useListDetailProgress } from './useListDetailProgress';

interface Options {
  filteredItems: Item[];
  items: Item[];
  reorder: (ids: number[]) => Promise<void>;
  keyboardOpen: boolean;
  numeric: boolean;
  listFormat: Required<AmountFormatOptions>;
}

/** Drag/sort ordering, scroll reveal and progress wiring for list detail items. */
export function useListDetailItemOrdering({
  filteredItems,
  items,
  reorder,
  keyboardOpen,
  numeric,
  listFormat,
}: Options) {
  const { display: dragItems, onDragEnd: handleDragEnd } = useDragOrder(
    filteredItems,
    useCallback((ids: number[]) => {
      void reorder(ids);
    }, [reorder]),
  );

  const sort = useItemSort({ filteredItems, dragItems });
  const {
    sortDirection,
    openSortModal,
    sortActive,
    displayItems,
    sortLabel,
  } = sort;

  const selectableItemIds = useMemo(() => displayItems.map(item => item.id), [displayItems]);
  const itemsScrollRef = useAnimatedRef<ScrollView>();

  const {
    registerRow,
    requestReveal,
    onScroll: handleItemsScroll,
    onLayout: handleItemsLayout,
    onContentSizeChange: handleItemsContentSize,
  } = useItemScroll({ scrollRef: itemsScrollRef, keyboardOpen });

  const { done, total, pct, countPercentText, valueProgress } = useListDetailProgress(items, numeric, listFormat);

  return {
    handleDragEnd,
    sort,
    sortLabel,
    sortActive,
    sortDirection,
    openSortModal,
    displayItems,
    selectableItemIds,
    registerRow,
    requestReveal,
    itemsScrollRef,
    handleItemsScroll,
    handleItemsLayout,
    handleItemsContentSize,
    done,
    total,
    pct,
    countPercentText,
    valueProgress,
  };
}
