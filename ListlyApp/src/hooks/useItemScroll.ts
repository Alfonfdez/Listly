import { useCallback, useEffect, useRef } from 'react';
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { ITEM_LIST_EDGE_GAP } from '../constants/layout';
import { cancelFrame, requestFrame, type FrameHandle } from '../utils/frame';
import { isListAtBottom } from '../utils/itemScroll';
import { useRowReveal, type ItemListScrollRef } from './useRowReveal';

export type { ItemListScrollRef } from './useRowReveal';

interface Options {
  scrollRef: ItemListScrollRef;
  keyboardOpen: boolean;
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
  const offsetRef = useRef(0);
  const viewportRef = useRef(0);
  const contentRef = useRef(0);
  const atBottomRef = useRef(false);

  const getMetrics = useCallback(() => ({
    offset: offsetRef.current,
    contentHeight: contentRef.current,
    viewportHeight: viewportRef.current,
  }), []);

  const { registerRow, requestReveal: revealRow, hasPendingReveal } = useRowReveal({
    scrollRef,
    getMetrics,
    gap: ITEM_LIST_EDGE_GAP,
  });
  const anchorFrameRef = useRef<FrameHandle | null>(null);
  const cancelAnchor = useCallback(() => {
    if (anchorFrameRef.current !== null) {
      cancelFrame(anchorFrameRef.current);
      anchorFrameRef.current = null;
    }
  }, []);
  const requestReveal = useCallback((id: number | null | undefined) => {
    // A reveal owns the next scroll; do not let a keyboard anchor override it.
    cancelAnchor();
    revealRow(id);
  }, [cancelAnchor, revealRow]);

  const clampOffset = useCallback((contentHeight: number, viewportHeight: number) => {
    const maxOffset = Math.max(0, contentHeight - viewportHeight);
    if (offsetRef.current > maxOffset) offsetRef.current = maxOffset;
  }, []);

  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    offsetRef.current = event.nativeEvent.contentOffset.y;
    atBottomRef.current = isListAtBottom({
      offset: offsetRef.current,
      contentHeight: contentRef.current,
      viewportHeight: viewportRef.current,
    });
  }, []);

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const nextViewport = event.nativeEvent.layout.height;
    const previousViewport = viewportRef.current;
    viewportRef.current = nextViewport;
    // The keyboard closing grows the viewport and the native view clamps the
    // offset (often to 0) without necessarily emitting a scroll event.
    clampOffset(contentRef.current, nextViewport);
    if (nextViewport > previousViewport) {
      // A growing viewport (keyboard closing / layout expansion) can make the
      // list fit or move the bottom; refresh the flag so a later keyboard open
      // still anchors. A shrink is the keyboard opening and keeps the
      // pre-keyboard value for the anchor effect.
      atBottomRef.current = isListAtBottom({
        offset: offsetRef.current,
        contentHeight: contentRef.current,
        viewportHeight: nextViewport,
      });
    }
  }, [clampOffset]);

  const onContentSizeChange = useCallback((_width: number, height: number) => {
    contentRef.current = height;
    clampOffset(contentRef.current, viewportRef.current);
    atBottomRef.current = isListAtBottom({
      offset: offsetRef.current,
      contentHeight: height,
      viewportHeight: viewportRef.current,
    });
  }, [clampOffset]);

  // Keep the last rows above the add bar when the keyboard shrinks the list.
  // Only anchors a list that was already at the bottom; a mid-list position
  // must not jump. A shrinking viewport (keyboard opening) does not update
  // `atBottomRef`, so it still reflects the pre-keyboard position.
  const wasKeyboardOpenRef = useRef(keyboardOpen);
  useEffect(() => {
    const wasOpen = wasKeyboardOpenRef.current;
    wasKeyboardOpenRef.current = keyboardOpen;
    if (!keyboardOpen || wasOpen || !atBottomRef.current || hasPendingReveal()) return undefined;
    anchorFrameRef.current = requestFrame(() => {
      anchorFrameRef.current = null;
      if (hasPendingReveal()) return;
      scrollRef.current?.scrollToEnd({ animated: false });
    });
    return cancelAnchor;
  }, [keyboardOpen, scrollRef, hasPendingReveal, cancelAnchor]);

  return { registerRow, requestReveal, onScroll, onLayout, onContentSizeChange };
}
