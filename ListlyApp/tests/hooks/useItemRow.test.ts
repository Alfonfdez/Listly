import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useItemRow } from '../../src/hooks/useItemRow';
import { resetStub, setConfig } from '../helpers/configStub';
import { resetFontScale, setFontScale } from '../helpers/dimensions';
import { AMOUNT_FORMATS, TEXT_SIZES } from '../../src/constants/types';
import { CURRENCY_NONE } from '../../src/constants/currencies';
import type { Item } from '../../src/database/types';

function makeItem(overrides: Partial<Item> = {}): Item {
  return {
    id: 1,
    list_id: 1,
    name: 'Milk',
    checked: 0,
    note: null,
    pictures: null,
    amount_minor: null,
    quantity: 0,
    position: 0,
    created_at: 'x',
    updated_at: 'x',
    ...overrides,
  };
}

describe('useItemRow', () => {
  beforeEach(() => {
    resetStub();
    resetFontScale();
  });

  afterEach(() => {
    resetFontScale();
  });

  it('derives unchecked state, photos, visibility and the default format', async () => {
    const item = makeItem({ note: 'medium roast', pictures: JSON.stringify(['data:image/a']) });
    const { result } = await renderHook(() => useItemRow({ item }));

    expect(result.current.isDone).toBe(false);
    expect(result.current.photos).toEqual(['data:image/a']);
    expect(result.current.showNote).toBe(true);
    expect(result.current.showPhotos).toBe(true);
    expect(result.current.wideNumeric).toBe(false);
    expect(result.current.format).toEqual({
      currency: CURRENCY_NONE,
      amountFormat: AMOUNT_FORMATS.plain,
    });
  });

  it('hides notes and photos by standard flags or missing content', async () => {
    setConfig({ showNotes: false, showPhotos: false });
    const flagged = await renderHook(() => useItemRow({
      item: makeItem({ note: 'medium roast', pictures: JSON.stringify(['data:image/a']) }),
    }));
    expect(flagged.result.current.showNote).toBe(false);
    expect(flagged.result.current.showPhotos).toBe(false);

    resetStub();
    const empty = await renderHook(() => useItemRow({ item: makeItem({ note: null, pictures: null }) }));
    expect(empty.result.current.photos).toEqual([]);
    expect(empty.result.current.showNote).toBe(false);
    expect(empty.result.current.showPhotos).toBe(false);
  });

  it('applies numeric flags independently and reports wide numeric layout', async () => {
    setConfig({
      showNotes: false,
      showPhotos: false,
      showNotesNumeric: true,
      showPhotosNumeric: true,
    });
    const item = makeItem({ note: 'medium roast', pictures: JSON.stringify(['data:image/a']) });
    const numeric = await renderHook(() => useItemRow({ item, numeric: true }));
    expect(numeric.result.current.showNote).toBe(true);
    expect(numeric.result.current.showPhotos).toBe(true);

    const standard = await renderHook(() => useItemRow({ item }));
    expect(standard.result.current.showNote).toBe(false);
    expect(standard.result.current.showPhotos).toBe(false);

    resetStub();
    setConfig({ textSize: TEXT_SIZES.large });
    setFontScale(1.4);
    const wide = await renderHook(() => useItemRow({ item }));
    expect(wide.result.current.wideNumeric).toBe(true);
  });

  it('uses the global amount format and lets a per-list override win', async () => {
    setConfig({ currency: 'currency_euro', amountFormat: AMOUNT_FORMATS.comma });
    const global = await renderHook(() => useItemRow({ item: makeItem() }));
    expect(global.result.current.format).toEqual({
      currency: 'currency_euro',
      amountFormat: AMOUNT_FORMATS.comma,
    });

    const override = {
      currency: CURRENCY_NONE,
      amountFormat: AMOUNT_FORMATS.plain,
    } as const;
    const rows = await renderHook(() => useItemRow({
      item: makeItem(),
      amountFormat: override,
    }));
    expect(rows.result.current.format).toEqual(override);
  });

  it('opens and closes the photo and note viewers independently', async () => {
    const { result } = await renderHook(() => useItemRow({ item: makeItem() }));
    expect(result.current.viewerIndex).toBeNull();
    expect(result.current.noteViewerVisible).toBe(false);

    await act(async () => {
      result.current.setViewerIndex(1);
    });
    expect(result.current.viewerIndex).toBe(1);
    await act(async () => {
      result.current.setViewerIndex(null);
    });
    expect(result.current.viewerIndex).toBeNull();

    await act(async () => {
      result.current.setNoteViewerVisible(true);
    });
    expect(result.current.noteViewerVisible).toBe(true);
    await act(async () => {
      result.current.setNoteViewerVisible(false);
    });
    expect(result.current.noteViewerVisible).toBe(false);
  });
});
