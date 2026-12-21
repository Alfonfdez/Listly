import { useCallback, useEffect, useRef } from 'react';
import type { ScrollView, View } from 'react-native';
import { revealScrollTarget } from '../utils/itemScroll';

type MeasureCallback = (x: number, y: number, width: number, height: number, pageX: number, pageY: number) => void;
type MeasuredHandle = { measure?: (callback: MeasureCallback) => void };
type ScrollHandle = Pick<ScrollView, 'scrollTo' | 'scrollToEnd'> & {
  getInnerViewRef?: () => MeasuredHandle | null;
};
export type ItemListScrollRef = { current: ScrollHandle | null };

export interface RevealMetrics {
  offset: number;
  contentHeight: number;
  viewportHeight: number;
}

interface Options {
  scrollRef: ItemListScrollRef;
  getMetrics: () => RevealMetrics;
  gap: number;
}

/** A pending reveal that never finds its row (filtered item) is dropped. */
const REVEAL_TIMEOUT_MS = 1000;
/** Timer used where `requestAnimationFrame` is unavailable (node tests). */
const FRAME_FALLBACK_MS = 16;
/** A row counts as settled once its top moves less than this between frames. */
const ROW_STABLE_TOLERANCE_PX = 0.5;
/** Consecutive settled measurements before the reveal scrolls. */
const ROW_STABLE_FRAMES = 2;
/** Give up measuring after this many frames and scroll with the last value. */
const MAX_MEASURE_ATTEMPTS = 20;

type FrameHandle = number;

// `requestAnimationFrame` is global on native/web but not in the node test
// environment; fall back to a timer so the hook stays testable.
export function requestFrame(callback: () => void): FrameHandle {
  return typeof requestAnimationFrame === 'function'
    ? requestAnimationFrame(callback)
    : (setTimeout(callback, FRAME_FALLBACK_MS) as unknown as FrameHandle);
}

export function cancelFrame(handle: FrameHandle) {
  if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(handle);
  else clearTimeout(handle as unknown as ReturnType<typeof setTimeout>);
}

/**
 * Brings a just-added row into view with the minimum scroll. The row may mount
 * a frame or two after the add callback, and the grid may position it after
 * that, so measurement retries until the row top settles.
 */
export function useRowReveal({ scrollRef, getMetrics, gap }: Options) {
  const rowRefs = useRef(new Map<number, View>());
  const pendingIdRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const frameRef = useRef<number | null>(null);
  // Bumped by every request so an older measurement loop stops instead of
  // swallowing or scrolling over a newer reveal.
  const revealTokenRef = useRef(0);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  /** Scrolls to the pending row once it is mounted and laid out. */
  const flushReveal = useCallback(() => {
    if (pendingIdRef.current === null || frameRef.current !== null) return;
    const token = revealTokenRef.current;
    frameRef.current = requestFrame(() => {
      frameRef.current = null;
      if (revealTokenRef.current !== token) return;
      const id = pendingIdRef.current;
      if (id === null) return;
      const row = rowRefs.current.get(id);
      const inner = scrollRef.current?.getInnerViewRef?.() ?? null;
      // The grid can mount the row (and react-native-web decorates the ref
      // with measure) a frame or two after the add callback returns.
      if (!row?.measure || !inner?.measure) {
        flushReveal();
        return;
      }

      pendingIdRef.current = null;
      clearTimer();

      const finish = (rowTop: number, rowHeight: number) => {
        if (revealTokenRef.current !== token) return;
        const { offset, contentHeight, viewportHeight } = getMetrics();
        const target = revealScrollTarget({
          rowTop,
          rowHeight,
          offset,
          contentHeight,
          viewportHeight,
          gap,
        });
        if (target !== null) scrollRef.current?.scrollTo({ y: target, animated: true });
      };

      // The new cell is mounted at the content origin before the grid lays it
      // out. Measure until the content-relative top stops moving, comparing
      // page coordinates (immune to an animated scroll in flight).
      const step = (previousTop: number | null, stable: number, remaining: number) => {
        if (revealTokenRef.current !== token) return;
        row.measure((_x, _y, _width, rowHeight, _pageX, rowPageY) => {
          if (revealTokenRef.current !== token) return;
          inner.measure!((_ix, _iy, _iw, _ih, _innerPageX, innerPageY) => {
            if (revealTokenRef.current !== token) return;
            const rowTop = rowPageY - innerPageY;
            const nextStable = previousTop !== null && Math.abs(rowTop - previousTop) <= ROW_STABLE_TOLERANCE_PX
              ? stable + 1
              : 0;
            if (remaining > 0 && nextStable < ROW_STABLE_FRAMES) {
              frameRef.current = requestFrame(() => {
                frameRef.current = null;
                if (revealTokenRef.current !== token) return;
                step(rowTop, nextStable, remaining - 1);
              });
              return;
            }
            finish(rowTop, rowHeight);
          });
        });
      };
      step(null, 0, MAX_MEASURE_ATTEMPTS);
    });
  }, [clearTimer, scrollRef, getMetrics, gap]);

  /** Row ref callback: `<View ref={node => registerRow(item.id, node)}>`. */
  const registerRow = useCallback((id: number, node: View | null) => {
    if (node) {
      rowRefs.current.set(id, node);
      // The grid can mount the new row after the add callback has run.
      if (pendingIdRef.current === id) flushReveal();
    } else {
      rowRefs.current.delete(id);
    }
  }, [flushReveal]);

  const requestReveal = useCallback((id: number | null | undefined) => {
    if (id === null || id === undefined) return;
    const token = revealTokenRef.current + 1;
    revealTokenRef.current = token;
    if (frameRef.current !== null) {
      cancelFrame(frameRef.current);
      frameRef.current = null;
    }
    pendingIdRef.current = id;
    clearTimer();
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      if (pendingIdRef.current === id && revealTokenRef.current === token) {
        pendingIdRef.current = null;
      }
    }, REVEAL_TIMEOUT_MS);
    flushReveal();
  }, [clearTimer, flushReveal]);

  useEffect(() => () => {
    revealTokenRef.current += 1;
    pendingIdRef.current = null;
    clearTimer();
    if (frameRef.current !== null) {
      cancelFrame(frameRef.current);
      frameRef.current = null;
    }
  }, [clearTimer]);

  return { registerRow, requestReveal };
}
