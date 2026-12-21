import { describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { View } from 'react-native';
import {
  useRowReveal,
  type ItemListScrollRef,
  type RevealMetrics,
} from '../../src/hooks/useRowReveal';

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

function renderReveal(metrics: RevealMetrics = { offset: 0, contentHeight: 1200, viewportHeight: 500 }) {
  const scroll = fakeScroll();
  const getMetrics = () => metrics;
  return {
    ...scroll,
    metrics,
    render: () => renderHook(
      ({ gap = 12 }: { gap?: number } = {}) =>
        useRowReveal({ scrollRef: scroll.scrollRef, getMetrics, gap }),
    ),
  };
}

describe('useRowReveal', () => {
  it('scrolls a row below the viewport just into view', async () => {
    const reveal = renderReveal();
    const { result } = await reveal.render();
    const row = fakeRow(800, 60);

    await act(async () => {
      result.current.registerRow(9, row.node);
      result.current.requestReveal(9);
    });

    await waitFor(() => expect(reveal.scrollTo).toHaveBeenCalledWith({ y: 372, animated: true }));
    expect(row.measure).toHaveBeenCalled();
  });

  it('scrolls a row above the viewport to the top with the edge gap', async () => {
    const reveal = renderReveal({ offset: 400, contentHeight: 1200, viewportHeight: 500 });
    const { result } = await reveal.render();
    const row = fakeRow(200, 60);

    await act(async () => {
      result.current.registerRow(9, row.node);
      result.current.requestReveal(9);
    });

    await waitFor(() => expect(reveal.scrollTo).toHaveBeenCalledWith({ y: 188, animated: true }));
  });

  it('measures an already-visible row without scrolling', async () => {
    const reveal = renderReveal();
    const { result } = await reveal.render();
    const row = fakeRow(200, 60);

    await act(async () => {
      result.current.registerRow(9, row.node);
      result.current.requestReveal(9);
    });
    await settle();

    expect(row.measure).toHaveBeenCalled();
    expect(reveal.scrollTo).not.toHaveBeenCalled();
  });

  it('reveals a row mounted after the request', async () => {
    const reveal = renderReveal();
    const { result } = await reveal.render();
    const row = fakeRow(800, 60);

    await act(async () => {
      result.current.requestReveal(9);
    });
    await settle();
    expect(reveal.scrollTo).not.toHaveBeenCalled();

    await act(async () => {
      result.current.registerRow(9, row.node);
    });
    await waitFor(() => expect(reveal.scrollTo).toHaveBeenCalledWith({ y: 372, animated: true }));
  });

  it('supersedes an in-flight reveal when a newer row is requested', async () => {
    const reveal = renderReveal();
    const { result } = await reveal.render();
    let resolveFirstMeasure: ((x: number, y: number, w: number, h: number, px: number, py: number) => void) | null = null;
    const first = {
      node: {
        measure: vi.fn((callback: (x: number, y: number, w: number, h: number, px: number, py: number) => void) => {
          resolveFirstMeasure = callback;
        }),
      } as unknown as View,
    };
    const second = fakeRow(800, 60);

    await act(async () => {
      result.current.registerRow(1, first.node);
      result.current.requestReveal(1);
    });
    await waitFor(() => expect(first.node.measure).toHaveBeenCalled());

    await act(async () => {
      result.current.registerRow(2, second.node);
      result.current.requestReveal(2);
    });
    await waitFor(() => expect(reveal.scrollTo).toHaveBeenCalledWith({ y: 372, animated: true }));
    reveal.scrollTo.mockClear();

    await act(async () => {
      resolveFirstMeasure?.(0, 500, 300, 60, 0, 500);
    });
    await settle();

    expect(reveal.scrollTo).not.toHaveBeenCalled();
  });

  it('uses an updated gap, ignores unregistered rows and cleans up on unmount', async () => {
    const reveal = renderReveal();
    const { result, rerender, unmount } = await reveal.render();
    await rerender({ gap: 20 });
    const row = fakeRow(800, 60);
    await act(async () => {
      result.current.registerRow(10, row.node);
      result.current.requestReveal(10);
    });
    await waitFor(() => expect(reveal.scrollTo).toHaveBeenCalledWith({ y: 380, animated: true }));

    reveal.scrollTo.mockClear();
    const removed = fakeRow(800, 60);
    await act(async () => {
      result.current.registerRow(11, removed.node);
      result.current.registerRow(11, null);
      result.current.requestReveal(11);
    });
    await settle();
    expect(reveal.scrollTo).not.toHaveBeenCalled();

    unmount();
    await settle();
    expect(reveal.scrollTo).not.toHaveBeenCalled();
  });
});
