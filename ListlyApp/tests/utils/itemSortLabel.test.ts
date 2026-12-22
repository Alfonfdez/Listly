import { describe, expect, it } from 'vitest';
import { sortLabelFor, sortModeLabelFor } from '../../src/utils/itemSortLabel';
import { SORT_DIRECTIONS, SORT_KEYS } from '../../src/utils/itemSort';
import { en } from '../../src/i18n/en';

describe('itemSortLabel', () => {
  it('returns manual mode and accessible label for manual sort', () => {
    const sort = { key: SORT_KEYS.manual, direction: SORT_DIRECTIONS.asc } as const;
    expect(sortModeLabelFor(sort, en)).toBe(en.item_sort_manual);
    expect(sortLabelFor(sort, en)).toBe(`${en.item_sort}: ${en.item_sort_manual}`);
  });

  it('returns name ascending label', () => {
    const sort = { key: SORT_KEYS.name, direction: SORT_DIRECTIONS.asc } as const;
    expect(sortModeLabelFor(sort, en)).toBe(en.item_sort_name);
    expect(sortLabelFor(sort, en)).toBe(`${en.item_sort}: ${en.item_sort_name} ${en.item_sort_asc}`);
  });

  it('returns name descending label', () => {
    const sort = { key: SORT_KEYS.name, direction: SORT_DIRECTIONS.desc } as const;
    expect(sortLabelFor(sort, en)).toBe(`${en.item_sort}: ${en.item_sort_name} ${en.item_sort_desc}`);
  });

  it('returns created ascending label', () => {
    const sort = { key: SORT_KEYS.created, direction: SORT_DIRECTIONS.asc } as const;
    expect(sortModeLabelFor(sort, en)).toBe(en.item_sort_created);
    expect(sortLabelFor(sort, en)).toBe(`${en.item_sort}: ${en.item_sort_created} ${en.item_sort_asc}`);
  });

  it('returns created descending label', () => {
    const sort = { key: SORT_KEYS.created, direction: SORT_DIRECTIONS.desc } as const;
    expect(sortLabelFor(sort, en)).toBe(`${en.item_sort}: ${en.item_sort_created} ${en.item_sort_desc}`);
  });
});
