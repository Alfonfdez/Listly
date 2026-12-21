import { describe, expect, it, vi } from 'vitest';
import {
  isListAtBottom,
  isValidRevealMeasurement,
  measureRevealRow,
  revealScrollTarget,
  sameRevealMeasurement,
  type MeasuredHandle,
} from '../../src/utils/itemScroll';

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

describe('isValidRevealMeasurement', () => {
  it('accepts a real row at or below the content origin', () => {
    expect(isValidRevealMeasurement({ rowTop: 0, rowHeight: 60, contentHeight: 1200 })).toBe(true);
    expect(isValidRevealMeasurement({ rowTop: 800, rowHeight: 60, contentHeight: 1200 })).toBe(true);
  });

  it('rejects zero/negative row heights and zero content heights', () => {
    expect(isValidRevealMeasurement({ rowTop: 0, rowHeight: 0, contentHeight: 1200 })).toBe(false);
    expect(isValidRevealMeasurement({ rowTop: 0, rowHeight: -10, contentHeight: 1200 })).toBe(false);
    expect(isValidRevealMeasurement({ rowTop: 0, rowHeight: 60, contentHeight: 0 })).toBe(false);
  });

  it('rejects a negative row top', () => {
    expect(isValidRevealMeasurement({ rowTop: -20, rowHeight: 60, contentHeight: 1200 })).toBe(false);
  });

  it('keeps accepting a row past a stale content height', () => {
    expect(isValidRevealMeasurement({ rowTop: 1100, rowHeight: 100, contentHeight: 1100 })).toBe(true);
  });
});

describe('measureRevealRow', () => {
  it('returns the row position from measureLayout when available', () => {
    const measureLayout = vi.fn((
      _relativeTo: unknown,
      onSuccess: (x: number, y: number, width: number, height: number) => void,
    ) => onSuccess(0, 400, 300, 60));
    const row: MeasuredHandle = { measureLayout };
    const inner: MeasuredHandle = {};
    const onResult = vi.fn();

    measureRevealRow(row, inner, onResult);

    expect(measureLayout).toHaveBeenCalledWith(inner, expect.any(Function), expect.any(Function));
    expect(onResult).toHaveBeenCalledWith({ rowTop: 400, rowHeight: 60 });
  });

  it('returns a stable paired page measurement when measureLayout is unavailable', () => {
    const inner: MeasuredHandle = {
      measure: callback => callback(0, 0, 375, 1200, 0, 0),
    };
    const row: MeasuredHandle = {
      measure: callback => callback(0, 800, 300, 60, 0, 800),
    };
    const onResult = vi.fn();

    measureRevealRow(row, inner, onResult);

    expect(onResult).toHaveBeenCalledWith({ rowTop: 800, rowHeight: 60 });
  });

  it('rejects paired measurements when the content view moves between them', () => {
    let calls = 0;
    const inner: MeasuredHandle = {
      measure: (callback) => {
        calls += 1;
        callback(0, 0, 375, 1200, 0, calls === 1 ? 0 : 100);
      },
    };
    const row: MeasuredHandle = {
      measure: callback => callback(0, 800, 300, 60, 0, 800),
    };
    const onResult = vi.fn();

    measureRevealRow(row, inner, onResult);

    expect(onResult).toHaveBeenCalledWith(null);
  });

  it('reports null when measureLayout fails or throws', () => {
    const failing: MeasuredHandle = {
      measureLayout: (_relativeTo, _onSuccess, onFail) => onFail?.(),
    };
    const throwing: MeasuredHandle = {
      measureLayout: () => {
        throw new Error('not mounted');
      },
    };
    const onFailResult = vi.fn();
    const onThrowResult = vi.fn();

    measureRevealRow(failing, {}, onFailResult);
    measureRevealRow(throwing, {}, onThrowResult);

    expect(onFailResult).toHaveBeenCalledWith(null);
    expect(onThrowResult).toHaveBeenCalledWith(null);
  });

  it('requires stable row geometry and scroll metrics between frames', () => {
    const frame = {
      rowTop: 800,
      rowHeight: 60,
      metrics: { offset: 0, contentHeight: 1200, viewportHeight: 500 },
    };

    expect(sameRevealMeasurement(null, frame)).toBe(false);
    expect(sameRevealMeasurement(frame, { ...frame })).toBe(true);
    expect(sameRevealMeasurement(frame, { ...frame, rowTop: 810 })).toBe(false);
    expect(sameRevealMeasurement(frame, { ...frame, rowHeight: 70 })).toBe(false);
    expect(sameRevealMeasurement(frame, {
      ...frame,
      metrics: { ...frame.metrics, viewportHeight: 600 },
    })).toBe(false);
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
    expect(revealScrollTarget({ ...base, rowTop: 200, rowHeight: 0 })).toBeNull();
    expect(revealScrollTarget({ ...base, rowTop: -1, rowHeight: 60 })).toBeNull();
  });
});
