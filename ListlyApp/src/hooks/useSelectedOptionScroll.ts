import { useCallback, useEffect, useRef } from 'react';
import { ScrollView, type LayoutChangeEvent } from 'react-native';
import { selectedOptionScrollOffset } from '../utils/pickerScroll';

/**
 * Scrolls the selected option into view once when a picker opens.
 *
 * The selected row, scroll viewport and content height are measured through
 * layout callbacks; the pending scroll waits until the measured content is
 * large enough to contain the selected row, so stale layout events cannot
 * consume it.
 */
export function useSelectedOptionScroll(visible: boolean) {
  const scrollRef = useRef<ScrollView>(null);
  const selectedLayoutRef = useRef<{ y: number; height: number } | null>(null);
  const viewportHeightRef = useRef(0);
  const contentHeightRef = useRef(0);
  const pendingScrollRef = useRef(false);

  const scrollToSelectedIfNeeded = useCallback(() => {
    if (!pendingScrollRef.current) return;
    const selectedLayout = selectedLayoutRef.current;
    const viewportHeight = viewportHeightRef.current;
    const contentHeight = contentHeightRef.current;
    if (!selectedLayout || viewportHeight <= 0 || contentHeight <= 0) return;
    // A layout event can arrive before the content-size event that reflects the
    // full list; do not consume the pending scroll against an undersized height.
    if (contentHeight + 1 < selectedLayout.y + selectedLayout.height) return;
    const offset = selectedOptionScrollOffset({
      rowY: selectedLayout.y,
      rowHeight: selectedLayout.height,
      viewportHeight,
      contentHeight,
    });
    if (offset !== null) {
      const scroller = scrollRef.current;
      if (!scroller) return;
      scroller.scrollTo({ y: offset, animated: false });
    }
    pendingScrollRef.current = false;
  }, []);

  const onSelectedRowLayout = useCallback((event: LayoutChangeEvent) => {
    const { y, height } = event.nativeEvent.layout;
    selectedLayoutRef.current = { y, height };
    scrollToSelectedIfNeeded();
  }, [scrollToSelectedIfNeeded]);

  const onScrollLayout = useCallback((event: LayoutChangeEvent) => {
    viewportHeightRef.current = event.nativeEvent.layout.height;
    scrollToSelectedIfNeeded();
  }, [scrollToSelectedIfNeeded]);

  const onContentSizeChange = useCallback((_width: number, height: number) => {
    contentHeightRef.current = height;
    scrollToSelectedIfNeeded();
  }, [scrollToSelectedIfNeeded]);

  useEffect(() => {
    if (!visible) {
      pendingScrollRef.current = false;
      selectedLayoutRef.current = null;
      viewportHeightRef.current = 0;
      contentHeightRef.current = 0;
      return;
    }
    pendingScrollRef.current = true;
    scrollToSelectedIfNeeded();
  }, [visible, scrollToSelectedIfNeeded]);

  return {
    scrollRef,
    onSelectedRowLayout,
    onScrollLayout,
    onContentSizeChange,
  };
}
