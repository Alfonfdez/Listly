import { describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent, View } from 'react-native';
import { useItemScroll, type ItemListScrollRef } from '../../src/hooks/useItemScroll';

const layoutEvent = (height: number) =>
  ({ nativeEvent: { layout: { height } } }) as LayoutChangeEvent;
const scrollEvent = (offset: number) =>
  ({ nativeEvent: { contentOffset: { y: offset } } }) as NativeSyntheticEvent<NativeScrollEvent>;

function fakeScroll() {
  const scrollTo = vi.fn();
  const scrollToEnd = vi.fn();
  const scrollRef = {
    current: {
      scrollTo,
      scrollToEnd,
      getInnerViewRef: () => ({
        measure: (callback: (x: number, y: number, w: number, h: number, px: number, py: number) => void) =>
          callback(0, 0, 375, 1200, 0, 0),
      }),
    },
  } as unknown as ItemListScrollRef;
  return { scrollRef, scrollTo, scrollToEnd };
}

function fakeRow(top: number, height: number) {
  const measure = vi.fn(
    (callback: (x: number, y: number, width: number, height: number, pageX: number, pageY: number) => void) =>
      callback(0, top, 300, height, 0, top),
  );
  return { node: { measure } as unknown as View, measure };
}

async function settle() {
  await act(async () => {
    await new Promise(resolve => setTimeout(resolve, 200));
  });
}

describe('useItemScroll', () => {
  async function ready(metrics = { offset: 0, height: 1200, viewport: 500 }) {
    const scroll = fakeScroll();
    const hook = await renderHook(() =>
      useItemScroll({ scrollRef: scroll.scrollRef, keyboardOpen: false }));
    await act(async () => {
      hook.result.current.onLayout(layoutEvent(metrics.viewport));
      hook.result.current.onContentSizeChange(0, metrics.height);
      hook.result.current.onScroll(scrollEvent(metrics.offset));
    });
    return { ...hook, ...scroll };
  }

  describe('reveal', () => {
    it('scrolls a row below the viewport just into view', async () => {
      const { result, scrollTo } = await ready();
      const row = fakeRow(800, 60);

      await act(async () => {
        result.current.registerRow(9, row.node);
        result.current.requestReveal(9);
      });

      await waitFor(() => expect(scrollTo).toHaveBeenCalledWith({ y: 372, animated: true }));
      expect(row.measure).toHaveBeenCalled();
    });

    it('scrolls a row above the viewport to the top with the edge gap', async () => {
      const { result, scrollTo } = await ready({ offset: 400, height: 1200, viewport: 500 });
      const row = fakeRow(200, 60);

      await act(async () => {
        result.current.registerRow(9, row.node);
        result.current.requestReveal(9);
      });

      await waitFor(() => expect(scrollTo).toHaveBeenCalledWith({ y: 188, animated: true }));
    });

    it('does not move a row that is already visible', async () => {
      const { result, scrollTo } = await ready();
      const row = fakeRow(200, 60);

      await act(async () => {
        result.current.registerRow(9, row.node);
        result.current.requestReveal(9);
      });
      await settle();

      expect(row.measure).toHaveBeenCalled();
      expect(scrollTo).not.toHaveBeenCalled();
    });

    it('reveals a row when the viewport grows and the cached offset is stale', async () => {
      const { result, scrollTo } = await ready({ offset: 300, height: 800, viewport: 500 });
      await act(async () => {
        result.current.onLayout(layoutEvent(900));
      });
      const row = fakeRow(788, 176);

      await act(async () => {
        result.current.registerRow(9, row.node);
        result.current.requestReveal(9);
      });

      await waitFor(() => expect(scrollTo).toHaveBeenCalledWith({ y: 76, animated: true }));
    });

    it('does nothing when the row was never mounted', async () => {
      const { result, scrollTo } = await ready();

      await act(async () => {
        result.current.requestReveal(9);
      });
      await settle();

      expect(scrollTo).not.toHaveBeenCalled();
    });
  });

  describe('keyboard anchor', () => {
    async function keyboard(offset: number) {
      const scroll = fakeScroll();
      const hook = await renderHook(
        ({ keyboardOpen }: { keyboardOpen: boolean }) =>
          useItemScroll({ scrollRef: scroll.scrollRef, keyboardOpen }),
        { initialProps: { keyboardOpen: false } },
      );
      await act(async () => {
        hook.result.current.onLayout(layoutEvent(500));
        hook.result.current.onContentSizeChange(0, 1200);
        hook.result.current.onScroll(scrollEvent(offset));
      });
      return { ...hook, ...scroll };
    }

    it('keeps a list that was at the bottom at the bottom', async () => {
      const { rerender, scrollToEnd } = await keyboard(700);

      await act(async () => {
        rerender({ keyboardOpen: true });
      });

      await waitFor(() => expect(scrollToEnd).toHaveBeenCalledWith({ animated: false }));
    });

    it('does not jump a list that was mid-scroll', async () => {
      const { rerender, scrollToEnd } = await keyboard(200);

      await act(async () => {
        rerender({ keyboardOpen: true });
      });
      await settle();

      expect(scrollToEnd).not.toHaveBeenCalled();
    });

    it('ignores the keyboard closing', async () => {
      const { rerender, scrollToEnd } = await keyboard(700);

      await act(async () => {
        rerender({ keyboardOpen: true });
      });
      scrollToEnd.mockClear();
      await act(async () => {
        rerender({ keyboardOpen: false });
      });
      await settle();

      expect(scrollToEnd).not.toHaveBeenCalled();
    });

    it('skips the keyboard anchor while a reveal is pending', async () => {
      const { result, rerender, scrollToEnd } = await keyboard(700);

      await act(async () => {
        result.current.requestReveal(9);
      });
      await act(async () => {
        rerender({ keyboardOpen: true });
      });
      await settle();

      expect(scrollToEnd).not.toHaveBeenCalled();
    });

    it('re-anchors after the keyboard closes, the list fits, and it reopens', async () => {
      const scroll = fakeScroll();
      const hook = await renderHook(
        ({ keyboardOpen }: { keyboardOpen: boolean }) =>
          useItemScroll({ scrollRef: scroll.scrollRef, keyboardOpen }),
        { initialProps: { keyboardOpen: true } },
      );
      await act(async () => {
        hook.result.current.onLayout(layoutEvent(500));
        hook.result.current.onContentSizeChange(0, 800);
        hook.result.current.onScroll(scrollEvent(100));
      });

      await act(async () => {
        hook.rerender({ keyboardOpen: false });
      });
      await act(async () => {
        hook.result.current.onLayout(layoutEvent(900));
      });
      await act(async () => {
        hook.rerender({ keyboardOpen: true });
      });

      await waitFor(() => expect(scroll.scrollToEnd).toHaveBeenCalledWith({ animated: false }));
    });
  });
});
