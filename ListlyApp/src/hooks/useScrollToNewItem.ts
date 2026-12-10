import { useCallback, useRef } from 'react';
import type { ScrollView } from 'react-native';
import { shouldScrollToNewItem } from '../utils/itemScroll';

/** The item list's animated ref only needs the scroll-to-end method here. */
type ScrollToEndRef = { current: Pick<ScrollView, 'scrollToEnd'> | null };

interface Options {
  scrollRef: ScrollToEndRef;
  sortActive: boolean;
  query: string;
}

/**
 * Scrolls the item list to the end once the row added at the end is laid out.
 *
 * Call `scrollToNewItem` only after a successful insert. The scroll waits for
 * the list's next content-size change, so the new row's height is already part
 * of the scroll target (scrolling on the awaited insert lands one row short,
 * before the list has measured the new row).
 */
export function useScrollToNewItem({ scrollRef, sortActive, query }: Options) {
  const pendingRef = useRef(false);

  const scrollToNewItem = useCallback(() => {
    pendingRef.current = shouldScrollToNewItem({ sortActive, query });
  }, [sortActive, query]);

  const onContentSizeChange = useCallback(() => {
    if (!pendingRef.current) return;
    pendingRef.current = false;
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [scrollRef]);

  return { scrollToNewItem, onContentSizeChange };
}
