import { useCallback, useEffect, useRef } from 'react';
import type { ScrollView, View } from 'react-native';
import { cancelFrame, requestFrame, type FrameHandle } from '../utils/frame';
import {
  isValidRevealMeasurement,
  measureRevealRow,
  revealScrollTarget,
  sameRevealMeasurement,
  type MeasuredHandle,
  type RevealFrame,
  type RevealMetrics,
} from '../utils/itemScroll';

type ScrollHandle = Pick<ScrollView, 'scrollTo' | 'scrollToEnd'> & {
  getInnerViewRef?: () => MeasuredHandle | null;
};
export type ItemListScrollRef = { current: ScrollHandle | null };

export type { RevealMetrics } from '../utils/itemScroll';

interface Options {
  scrollRef: ItemListScrollRef;
  getMetrics: () => RevealMetrics;
  gap: number;
}

/** A pending reveal that never finds its row (filtered item) is dropped. */
const REVEAL_TIMEOUT_MS = 1000;
/** Consecutive settled frames before the reveal scrolls. */
const STABLE_FRAMES = 4;
/** Stop measuring after this many frames; never scroll with an unstable value. */
const MAX_MEASURE_ATTEMPTS = 60;

type Measurement = RevealFrame;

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
        const current: Measurement = { ...measured, metrics };
        const nextStable = sameRevealMeasurement(previous, current) ? stable + 1 : 0;
        if (nextStable >= STABLE_FRAMES) {
          finish(current);
          return;
        }
        scheduleNext(current, nextStable, attemptsLeft - 1);
      };

      const step = (previous: Measurement | null, stable: number, attemptsLeft: number) => {
        if (revealTokenRef.current !== token) return;
        if (attemptsLeft <= 0) {
          finish(null);
          return;
        }
        measureRevealRow(rowHandle, inner, measured =>
          accept(measured, previous, stable, attemptsLeft));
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
