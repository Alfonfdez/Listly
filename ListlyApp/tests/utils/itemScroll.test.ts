import { describe, expect, it } from 'vitest';
import { shouldScrollToNewItem } from '../../src/utils/itemScroll';

describe('shouldScrollToNewItem', () => {
  it('scrolls in the manual, unfiltered view', () => {
    expect(shouldScrollToNewItem({ sortActive: false, query: '' })).toBe(true);
    expect(shouldScrollToNewItem({ sortActive: false, query: '   ' })).toBe(true);
  });

  it('does not scroll while a sort is active', () => {
    expect(shouldScrollToNewItem({ sortActive: true, query: '' })).toBe(false);
  });

  it('does not scroll while searching', () => {
    expect(shouldScrollToNewItem({ sortActive: false, query: 'milk' })).toBe(false);
    expect(shouldScrollToNewItem({ sortActive: true, query: 'milk' })).toBe(false);
  });
});
