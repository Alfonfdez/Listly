import { describe, expect, it } from 'vitest';
import { buildItemDraftPayload } from '../../src/utils/itemDraft';
import { MAX_QUANTITY } from '../../src/constants/types';

const BASE = {
  name: '  Milk  ',
  note: '  whole milk  ',
  photos: ['data:image/a'],
  numeric: false,
  amountMinor: 450,
  quantity: 2,
};

describe('buildItemDraftPayload', () => {
  it('trims the name and a non-blank note', () => {
    expect(buildItemDraftPayload(BASE)).toMatchObject({
      name: 'Milk',
      note: 'whole milk',
    });
  });

  it('maps an empty or whitespace-only note to null', () => {
    expect(buildItemDraftPayload({ ...BASE, note: '' }).note).toBeNull();
    expect(buildItemDraftPayload({ ...BASE, note: '   \t ' }).note).toBeNull();
  });

  it('clears amount and zeroes quantity for non-numeric drafts', () => {
    expect(buildItemDraftPayload({
      ...BASE,
      numeric: false,
      amountMinor: 1234,
      quantity: 5,
    })).toMatchObject({ amountMinor: null, quantity: 0 });
  });

  it('keeps amount and clamps quantity for numeric drafts', () => {
    const payload = buildItemDraftPayload({
      ...BASE,
      numeric: true,
      amountMinor: 1234,
      quantity: MAX_QUANTITY + 100,
    });
    expect(payload.amountMinor).toBe(1234);
    expect(payload.quantity).toBe(MAX_QUANTITY);
  });

  it('preserves photos and handles null numeric amount', () => {
    const photos = ['data:image/a', 'data:image/b'];
    const payload = buildItemDraftPayload({
      ...BASE,
      photos,
      numeric: true,
      amountMinor: null,
      quantity: 3,
    });
    expect(payload.photos).toEqual(photos);
    expect(payload.amountMinor).toBeNull();
    expect(payload.quantity).toBe(3);
  });
});
