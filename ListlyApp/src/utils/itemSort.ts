import type { Item } from '../database/types';

export const SORT_KEYS = {
  manual: 'manual',
  name: 'name',
  created: 'created',
} as const;

export const SORT_DIRECTIONS = {
  asc: 'asc',
  desc: 'desc',
} as const;

type ItemSortKey = keyof typeof SORT_KEYS;
export type SortDirection = keyof typeof SORT_DIRECTIONS;
export type ItemSortValue = 'manual' | 'name-asc' | 'name-desc' | 'created-asc' | 'created-desc';

export interface ItemSort {
  key: ItemSortKey;
  direction: SortDirection;
}

export const DEFAULT_ITEM_SORT: ItemSort = { key: SORT_KEYS.manual, direction: SORT_DIRECTIONS.asc };

export const ITEM_SORT_VALUES: readonly ItemSortValue[] = [
  'manual',
  'name-asc',
  'name-desc',
  'created-asc',
  'created-desc',
];

export function itemSortValue(sort: ItemSort): ItemSortValue {
  return sort.key === SORT_KEYS.manual
    ? 'manual'
    : `${sort.key}-${sort.direction}` as ItemSortValue;
}

export function parseItemSortValue(value: ItemSortValue): ItemSort {
  if (value === SORT_KEYS.manual) return DEFAULT_ITEM_SORT;
  const [key, direction] = value.split('-');
  if (
    (key === SORT_KEYS.name || key === SORT_KEYS.created)
    && (direction === SORT_DIRECTIONS.asc || direction === SORT_DIRECTIONS.desc)
  ) {
    return { key, direction };
  }
  return DEFAULT_ITEM_SORT;
}

function compareName(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

export function sortItems(items: Item[], sort: ItemSort): Item[] {
  if (sort.key === SORT_KEYS.manual) return items;
  const factor = sort.direction === SORT_DIRECTIONS.asc ? 1 : -1;
  return [...items].sort((a, b) => {
    const cmp = sort.key === SORT_KEYS.name
      ? compareName(a.name, b.name)
      : a.created_at.localeCompare(b.created_at);
    return cmp === 0 ? 0 : cmp * factor;
  });
}
