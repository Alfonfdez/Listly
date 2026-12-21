import { useCallback, useEffect, useRef } from 'react';
import type { ScrollView, View } from 'react-native';
import { isValidRevealMeasurement, revealScrollTarget } from '../utils/itemScroll';

type MeasureCallback = (x: number, y: number, width: number, height: number, pageX: number, pageY: number) => void;
type MeasureLayoutCallback = (x: number, y: number, width: number, height: number) => void;
type MeasuredHandle = {
  measure?: (callback: MeasureCallback) => void;
  measureLayout?: (
    relativeTo: unknown,
    onSuccess: MeasureLayoutCallback,
    onFail?: () => void,
  ) => void;
};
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
/** A row/metrics value counts as settled when it moves less than this. */
const STABLE_TOLERANCE_PX = 0.5;
/** Consecutive settled frames before the reveal scrolls. */
const STABLE_FRAMES = 4;
/** Stop measuring after this many frames; never scroll with an unstable value. */
const MAX_MEASURE_ATTEMPTS = 60;

export type FrameHandle = number;

interface Measurement {
  rowTop: number;
  rowHeight: number;
  metrics: RevealMetrics;
}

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

function metricsMatch(a: RevealMetrics, b: RevealMetrics): boolean {
  return Math.abs(a.offset - b.offset) <= STABLE_TOLERANCE_PX
    && Math.abs(a.contentHeight - b.contentHeight) <= STABLE_TOLERANCE_PX
    && Math.abs(a.viewportHeight - b.viewportHeight) <= STABLE_TOLERANCE_PX;
}

/**
 * Brings a just-added row into view with the minimum scroll. The row may mount
 * a frame or two after the add callback, and the grid may position it after
 * that, so measurement retries until the row and the scroll metrics settle.
 */
export function useRowReveal({ scrollRef, getMetrics, gap }: Options) {
  const rowRefs = useRef(new Map<number, View>());
  const pendingIdRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const frameRef = useRef<FrameHandle | null>(null);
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
      const rowHandle = row as unknown as MeasuredHandle | undefined;
      const canMeasure = Boolean(inner && rowHandle && (rowHandle.measureLayout || (rowHandle.measure && inner.measure)));
      // The grid can mount the row (and react-native-web decorates the ref
      // with measure) a frame or two after the add callback returns.
      if (!canMeasure) {
        flushReveal();
        return;
      }

      const finish = (measurement: Measurement | null) => {
        if (revealTokenRef.current !== token) return;
        pendingIdRef.current = null;
        clearTimer();
        if (!measurement) return;
        const target = revealScrollTarget({
          rowTop: measurement.rowTop,
          rowHeight: measurement.rowHeight,
          ...measurement.metrics,
          gap,
        });
        if (target !== null) scrollRef.current?.scrollTo({ y: target, animated: true });
      };

      const scheduleNext = (previous: Measurement | null, stable: number, attemptsLeft: number) => {
        if (attemptsLeft <= 0) {
          finish(null);
          return;
        }
        frameRef.current = requestFrame(() => {
          frameRef.current = null;
          if (revealTokenRef.current !== token) return;
          step(previous, stable, attemptsLeft);
        });
      };

      const accept = (
        measured: { rowTop: number; rowHeight: number } | null,
        previous: Measurement | null,
        stable: number,
        attemptsLeft: number,
      ) => {
        if (revealTokenRef.current !== token) return;
        const metrics = getMetrics();
        if (!measured || !isValidRevealMeasurement({
          rowTop: measured.rowTop,
          rowHeight: measured.rowHeight,
          contentHeight: metrics.contentHeight,
        })) {
          scheduleNext(null, 0, attemptsLeft - 1);
          return;
        }
        const nextStable = previous !== null
          && Math.abs(measured.rowTop - previous.rowTop) <= STABLE_TOLERANCE_PX
          && Math.abs(measured.rowHeight - previous.rowHeight) <= STABLE_TOLERANCE_PX
          && metricsMatch(metrics, previous.metrics)
          ? stable + 1
          : 0;
        const current: Measurement = { ...measured, metrics };
        if (nextStable >= STABLE_FRAMES) {
          finish(current);
          return;
        }
        scheduleNext(current, nextStable, attemptsLeft - 1);
      };

      const measure = (
        previous: Measurement | null,
        stable: number,
        attemptsLeft: number,
      ) => {
        if (rowHandle?.measureLayout) {
          let settled = false;
          const onFail = () => {
            if (settled) return;
            settled = true;
            accept(null, previous, stable, attemptsLeft);
          };
          try {
            rowHandle.measureLayout(
              inner,
              (_x, y, _width, height) => {
                if (settled) return;
                settled = true;
                accept({ rowTop: y, rowHeight: height }, previous, stable, attemptsLeft);
              },
              onFail,
            );
          } catch {
            onFail();
          }
          return;
        }
        // Fallback for handles without measureLayout: page coordinates are
        // only valid when the scroll offset did not change between the two
        // measurements, so measure the content view before and after the row.
        const rowMeasure = rowHandle?.measure;
        const innerMeasure = inner?.measure;
        if (!rowMeasure || !innerMeasure) {
          accept(null, previous, stable, attemptsLeft);
          return;
        }
        innerMeasure((_ix, _iy, _iw, _ih, _ipx, innerBefore) => {
          if (revealTokenRef.current !== token) return;
          rowMeasure((_x, _y, _width, height, _px, rowPageY) => {
            if (revealTokenRef.current !== token) return;
            innerMeasure((_ix2, _iy2, _iw2, _ih2, _ipx2, innerAfter) => {
              if (revealTokenRef.current !== token) return;
              if (Math.abs(innerAfter - innerBefore) > STABLE_TOLERANCE_PX) {
                accept(null, previous, stable, attemptsLeft);
                return;
              }
              accept({ rowTop: rowPageY - innerBefore, rowHeight: height }, previous, stable, attemptsLeft);
            });
          });
        });
      };

      const step = (previous: Measurement | null, stable: number, attemptsLeft: number) => {
        if (revealTokenRef.current !== token) return;
        if (attemptsLeft <= 0) {
          finish(null);
          return;
        }
        measure(previous, stable, attemptsLeft);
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
        // Drop a reveal that never settled instead of scrolling with a stale
        // measurement (which could jump to the top or the wrong row).
        revealTokenRef.current += 1;
        pendingIdRef.current = null;
        if (frameRef.current !== null) {
          cancelFrame(frameRef.current);
          frameRef.current = null;
        }
      }
    }, REVEAL_TIMEOUT_MS);
    flushReveal();
  }, [clearTimer, flushReveal]);

  const hasPendingReveal = useCallback(() => pendingIdRef.current !== null, []);

  useEffect(() => () => {
    revealTokenRef.current += 1;
    pendingIdRef.current = null;
    clearTimer();
    if (frameRef.current !== null) {
      cancelFrame(frameRef.current);
      frameRef.current = null;
    }
  }, [clearTimer]);

  return { registerRow, requestReveal, hasPendingReveal };
}
