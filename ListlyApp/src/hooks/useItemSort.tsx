import { useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from './useLabels';
import {
  DEFAULT_ITEM_SORT,
  itemSortValue,
  parseItemSortValue,
  sortItems,
  SORT_DIRECTIONS,
  SORT_KEYS,
  type ItemSort,
  type ItemSortValue,
  type SortDirection,
} from '../utils/itemSort';
import { ICONS, ICON_SIZES } from '../constants/icons';
import type { IconName } from '../constants/types';
import type { Item } from '../database/types';
import type { Option } from '../components/settings/SelectorInline';

interface Options {
  filteredItems: Item[];
  dragItems: Item[];
}

export function useItemSort({ filteredItems, dragItems }: Options) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();
  const [sort, setSort] = useState<ItemSort>(DEFAULT_ITEM_SORT);
  const [sortModalVisible, setSortModalVisible] = useState(false);

  const sortActive = sort.key !== SORT_KEYS.manual;
  const displayItems = useMemo(
    () => (sortActive ? sortItems(filteredItems, sort) : dragItems),
    [sortActive, sort, filteredItems, dragItems],
  );

  const sortOptions = useMemo<Option<ItemSortValue>[]>(() => {
    const directionIcon = (direction: SortDirection) => (
      <Ionicons
        name={direction === SORT_DIRECTIONS.asc ? ICONS.sortAsc : ICONS.sortDesc}
        size={ICON_SIZES.xs}
        color={c.primary}
      />
    );
    const modeIcon = (name: IconName) => <Ionicons name={name} size={ICON_SIZES.xs} color={c.primary} />;
    return [
      {
        value: itemSortValue(DEFAULT_ITEM_SORT),
        label: labels.item_sort_manual,
        icon: modeIcon(ICONS.sort),
      },
      {
        value: itemSortValue({ key: SORT_KEYS.name, direction: SORT_DIRECTIONS.asc }),
        label: `${labels.item_sort_name} ${labels.item_sort_asc}`,
        icon: directionIcon(SORT_DIRECTIONS.asc),
      },
      {
        value: itemSortValue({ key: SORT_KEYS.name, direction: SORT_DIRECTIONS.desc }),
        label: `${labels.item_sort_name} ${labels.item_sort_desc}`,
        icon: directionIcon(SORT_DIRECTIONS.desc),
      },
      {
        value: itemSortValue({ key: SORT_KEYS.created, direction: SORT_DIRECTIONS.asc }),
        label: `${labels.item_sort_created} ${labels.item_sort_asc}`,
        icon: directionIcon(SORT_DIRECTIONS.asc),
      },
      {
        value: itemSortValue({ key: SORT_KEYS.created, direction: SORT_DIRECTIONS.desc }),
        label: `${labels.item_sort_created} ${labels.item_sort_desc}`,
        icon: directionIcon(SORT_DIRECTIONS.desc),
      },
    ];
  }, [c, labels]);

  const sortModeLabel =
    sort.key === SORT_KEYS.manual
      ? labels.item_sort_manual
      : sort.key === SORT_KEYS.name
        ? labels.item_sort_name
        : labels.item_sort_created;
  // Icon-only pill: the mode word is gone, so the a11y label keeps the full
  // description ("Sort items: Manual") for screen readers.
  const sortLabel = sortActive
    ? `${labels.item_sort}: ${sortModeLabel} ${sort.direction === SORT_DIRECTIONS.asc ? labels.item_sort_asc : labels.item_sort_desc}`
    : `${labels.item_sort}: ${labels.item_sort_manual}`;

  return {
    sort,
    sortValue: itemSortValue(sort),
    sortDirection: sort.direction,
    selectSort: (value: ItemSortValue) => setSort(parseItemSortValue(value)),
    sortModalVisible,
    openSortModal: () => setSortModalVisible(true),
    closeSortModal: () => setSortModalVisible(false),
    sortActive,
    displayItems,
    sortOptions,
    sortLabel,
  };
}
