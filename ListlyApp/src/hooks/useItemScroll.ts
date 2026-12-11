import { useCallback, useEffect, useRef } from 'react';
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent, ScrollView, View } from 'react-native';
import { ITEM_LIST_EDGE_GAP } from '../constants/layout';
import { isListAtBottom, revealScrollTarget } from '../utils/itemScroll';

type MeasureCallback = (x: number, y: number, width: number, height: number, pageX: number, pageY: number) => void;
type MeasuredHandle = { measure?: (callback: MeasureCallback) => void };
type ScrollHandle = Pick<ScrollView, 'scrollTo' | 'scrollToEnd'> & {
  getInnerViewRef?: () => MeasuredHandle | null;
};
export type ItemListScrollRef = { current: ScrollHandle | null };

interface Options {
  scrollRef: ItemListScrollRef;
  keyboardOpen: boolean;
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
function requestFrame(callback: () => void): FrameHandle {
  return typeof requestAnimationFrame === 'function'
    ? requestAnimationFrame(callback)
    : (setTimeout(callback, FRAME_FALLBACK_MS) as unknown as FrameHandle);
}

function cancelFrame(handle: FrameHandle) {
  if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(handle);
  else clearTimeout(handle as unknown as ReturnType<typeof setTimeout>);
}

/**
 * Scroll behaviour for the item list.
 *
 * `requestReveal(id)` brings a just-added row into view with the minimum
 * scroll, so it works in any sort. `keyboardOpen` keeps the bottom rows above
 * the add bar when the keyboard shrinks the list. Both need the live
 * offset/viewport/content size, tracked from the ScrollView's own events.
 */
export function useItemScroll({ scrollRef, keyboardOpen }: Options) {
  const rowRefs = useRef(new Map<number, View>());
  const offsetRef = useRef(0);
  const viewportRef = useRef(0);
  const contentRef = useRef(0);
  const atBottomRef = useRef(false);
  const pendingIdRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const frameRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  /** Scrolls to the pending row once it is mounted and laid out. */
  const flushReveal = useCallback(() => {
    if (pendingIdRef.current === null || frameRef.current !== null) return;
    frameRef.current = requestFrame(() => {
      frameRef.current = null;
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
        const target = revealScrollTarget({
          rowTop,
          rowHeight,
          offset: offsetRef.current,
          contentHeight: contentRef.current,
          viewportHeight: viewportRef.current,
          gap: ITEM_LIST_EDGE_GAP,
        });
        if (target !== null) scrollRef.current?.scrollTo({ y: target, animated: true });
      };

      // The new cell is mounted at the content origin before the grid lays it
      // out. Measure until the content-relative top stops moving, comparing
      // page coordinates (immune to an animated scroll in flight).
      const step = (previousTop: number | null, stable: number, remaining: number) => {
        row.measure((_x, _y, _width, rowHeight, _pageX, rowPageY) => {
          inner.measure!((_ix, _iy, _iw, _ih, _innerPageX, innerPageY) => {
            const rowTop = rowPageY - innerPageY;
            const nextStable = previousTop !== null && Math.abs(rowTop - previousTop) <= ROW_STABLE_TOLERANCE_PX
              ? stable + 1
              : 0;
            if (remaining > 0 && nextStable < ROW_STABLE_FRAMES) {
              frameRef.current = requestFrame(() => {
                frameRef.current = null;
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
  }, [clearTimer, scrollRef]);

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
    pendingIdRef.current = id;
    clearTimer();
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      if (pendingIdRef.current === id) pendingIdRef.current = null;
    }, REVEAL_TIMEOUT_MS);
    flushReveal();
  }, [clearTimer, flushReveal]);

  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    offsetRef.current = event.nativeEvent.contentOffset.y;
    atBottomRef.current = isListAtBottom({
      offset: offsetRef.current,
      contentHeight: contentRef.current,
      viewportHeight: viewportRef.current,
    });
  }, []);

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    viewportRef.current = event.nativeEvent.layout.height;
  }, []);

  const onContentSizeChange = useCallback((_width: number, height: number) => {
    contentRef.current = height;
    atBottomRef.current = isListAtBottom({
      offset: offsetRef.current,
      contentHeight: height,
      viewportHeight: viewportRef.current,
    });
  }, []);

  // Keep the last rows above the add bar when the keyboard shrinks the list.
  // Only anchors a list that was already at the bottom; a mid-list position
  // must not jump. `atBottomRef` comes from scroll/content events, not from
  // the resize itself, so it still reflects the pre-keyboard position.
  const wasKeyboardOpenRef = useRef(keyboardOpen);
  useEffect(() => {
    const wasOpen = wasKeyboardOpenRef.current;
    wasKeyboardOpenRef.current = keyboardOpen;
    if (!keyboardOpen || wasOpen || !atBottomRef.current) return undefined;
    const frame = requestFrame(() => {
      scrollRef.current?.scrollToEnd({ animated: false });
    });
    return () => cancelFrame(frame);
  }, [keyboardOpen, scrollRef]);

  useEffect(() => () => {
    clearTimer();
    if (frameRef.current !== null) cancelFrame(frameRef.current);
  }, [clearTimer]);

  return { registerRow, requestReveal, onScroll, onLayout, onContentSizeChange };
}

