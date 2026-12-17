import type { Translations } from '../i18n/en';
import { SORT_DIRECTIONS, SORT_KEYS, type ItemSort } from './itemSort';

export function sortModeLabelFor(sort: ItemSort, labels: Translations): string {
  return sort.key === SORT_KEYS.manual
    ? labels.item_sort_manual
    : sort.key === SORT_KEYS.name
      ? labels.item_sort_name
      : labels.item_sort_created;
}

/** Accessible sort control label, including direction when not manual. */
export function sortLabelFor(sort: ItemSort, labels: Translations): string {
  if (sort.key === SORT_KEYS.manual) {
    return `${labels.item_sort}: ${labels.item_sort_manual}`;
  }
  const direction = sort.direction === SORT_DIRECTIONS.asc
    ? labels.item_sort_asc
    : labels.item_sort_desc;
  return `${labels.item_sort}: ${sortModeLabelFor(sort, labels)} ${direction}`;
}
