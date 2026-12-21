import { describe, expect, it } from 'vitest';
import { isListAtBottom, revealScrollTarget } from '../../src/utils/itemScroll';

const METRICS = {
  offset: 0,
  contentHeight: 1200,
  viewportHeight: 500,
};

describe('isListAtBottom', () => {
  it('treats a short or fully scrolled list as at the bottom', () => {
    expect(isListAtBottom({ offset: 0, contentHeight: 400, viewportHeight: 500 })).toBe(true);
    expect(isListAtBottom({ ...METRICS, offset: 700 })).toBe(true);
    expect(isListAtBottom({ ...METRICS, offset: 680 })).toBe(true);
  });

  it('is false above the bottom threshold', () => {
    expect(isListAtBottom({ ...METRICS, offset: 600 })).toBe(false);
    expect(isListAtBottom({ ...METRICS, offset: 0 })).toBe(false);
  });
});

describe('revealScrollTarget', () => {
  const base = { ...METRICS, gap: 12 };

  it('does not scroll a row that is already visible', () => {
    expect(revealScrollTarget({ ...base, rowTop: 200, rowHeight: 60 })).toBeNull();
  });

  it('brings a row above the viewport to the top with the gap', () => {
    expect(revealScrollTarget({ ...base, offset: 400, rowTop: 200, rowHeight: 60 })).toBe(188);
    expect(revealScrollTarget({ ...base, offset: 400, rowTop: 0, rowHeight: 60 })).toBe(0);
  });

  it('brings a row below the viewport to the bottom with the gap', () => {
    expect(revealScrollTarget({ ...base, rowTop: 800, rowHeight: 60 })).toBe(372);
  });

  it('does not clamp below a row whose bottom exceeds the cached content height', () => {
    expect(
      revealScrollTarget({ ...base, rowTop: 1100, rowHeight: 100, contentHeight: 1100 }),
    ).toBe(712);
    expect(
      revealScrollTarget({ ...base, rowTop: 0, rowHeight: 60, offset: 700, viewportHeight: 500 }),
    ).toBe(0);
  });

  it('reveals a below-viewport row when the cached content height still fits the viewport', () => {
    expect(
      revealScrollTarget({ ...base, contentHeight: 500, viewportHeight: 500, rowTop: 500, rowHeight: 60 }),
    ).toBe(72);
  });

  it('waits until the list has been measured', () => {
    expect(revealScrollTarget({ ...base, viewportHeight: 0, rowTop: 200, rowHeight: 60 })).toBeNull();
    expect(revealScrollTarget({ ...base, contentHeight: 0, rowTop: 200, rowHeight: 60 })).toBeNull();
  });
});
