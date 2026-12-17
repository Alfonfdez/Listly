import { describe, expect, it } from 'vitest';
import { resolveItemDraftSeed } from '../../src/utils/itemDraftSeed';

const BASE = {
  name: 'Milk',
  note: 'whole milk',
  photos: ['data:image/a'],
  amountMinor: 1250,
  quantity: 3,
};

describe('resolveItemDraftSeed', () => {
  it('collapses line breaks and tabs in the name to single-line spacing', () => {
    expect(resolveItemDraftSeed({ ...BASE, name: 'Milk\n\tBread' }).name).toBe('Milk Bread');
  });

  it('preserves note, quantity and the same photos array reference', () => {
    const photos = ['data:image/a', 'data:image/b'];
    const values = resolveItemDraftSeed({ ...BASE, photos });
    expect(values.note).toBe('whole milk');
    expect(values.quantity).toBe(3);
    expect(values.photos).toBe(photos);
  });

  it('maps a null amount to empty amount text', () => {
    expect(resolveItemDraftSeed({ ...BASE, amountMinor: null }).amount).toBe('');
  });

  it('formats positive minor units with formatMinor', () => {
    expect(resolveItemDraftSeed({ ...BASE, amountMinor: 1250 }).amount).toBe('12.50');
  });

  it('formats zero minor units as 0.00', () => {
    expect(resolveItemDraftSeed({ ...BASE, amountMinor: 0 }).amount).toBe('0.00');
  });
});
