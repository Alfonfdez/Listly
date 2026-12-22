import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import type { LayoutChangeEvent, ScrollView } from 'react-native';
import { useSelectedOptionScroll } from '../../src/hooks/useSelectedOptionScroll';

const layoutEvent = (height: number, y = 0) =>
  ({ nativeEvent: { layout: { x: 0, y, width: 300, height } } }) as LayoutChangeEvent;

function fakeScrollView(scrollTo: ReturnType<typeof vi.fn>) {
  return { scrollTo } as unknown as ScrollView;
}

function renderScroll(visible = true) {
  return renderHook(
    (props: { visible: boolean }) => useSelectedOptionScroll(props.visible),
    { initialProps: { visible } },
  );
}

describe('useSelectedOptionScroll', () => {
  it('scrolls an offscreen selected row into view once on open without animation', async () => {
    const scrollTo = vi.fn();
    const { result } = await renderScroll();
    result.current.scrollRef.current = fakeScrollView(scrollTo);

    await act(async () => {
      result.current.onSelectedRowLayout(layoutEvent(50, 400));
      result.current.onScrollLayout(layoutEvent(200));
      result.current.onContentSizeChange(300, 800);
    });

    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenCalledWith({ y: 325, animated: false });
  });

  it('does not scroll a visible row or repeat a consumed open scroll', async () => {
    const scrollTo = vi.fn();
    const { result } = await renderScroll();
    result.current.scrollRef.current = fakeScrollView(scrollTo);

    await act(async () => {
      result.current.onSelectedRowLayout(layoutEvent(50, 0));
      result.current.onScrollLayout(layoutEvent(200));
      result.current.onContentSizeChange(300, 800);
    });
    expect(scrollTo).not.toHaveBeenCalled();

    await act(async () => {
      result.current.onSelectedRowLayout(layoutEvent(50, 400));
      result.current.onContentSizeChange(300, 900);
    });
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('ignores an undersized content height until the selected row fits', async () => {
    const scrollTo = vi.fn();
    const { result } = await renderScroll();
    result.current.scrollRef.current = fakeScrollView(scrollTo);

    await act(async () => {
      result.current.onSelectedRowLayout(layoutEvent(50, 420));
      result.current.onScrollLayout(layoutEvent(200));
      result.current.onContentSizeChange(300, 100);
    });
    expect(scrollTo).not.toHaveBeenCalled();

    await act(async () => {
      result.current.onContentSizeChange(300, 800);
    });
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenCalledWith({ y: 345, animated: false });
  });

  it('resets measurements and scrolls again after closing and reopening', async () => {
    const scrollTo = vi.fn();
    const { result, rerender } = await renderScroll();
    result.current.scrollRef.current = fakeScrollView(scrollTo);

    await act(async () => {
      result.current.onSelectedRowLayout(layoutEvent(50, 400));
      result.current.onScrollLayout(layoutEvent(200));
      result.current.onContentSizeChange(300, 800);
    });
    expect(scrollTo).toHaveBeenCalledTimes(1);

    await rerender({ visible: false });
    await rerender({ visible: true });
    result.current.scrollRef.current = fakeScrollView(scrollTo);
    await act(async () => {
      result.current.onSelectedRowLayout(layoutEvent(50, 420));
      result.current.onScrollLayout(layoutEvent(200));
      result.current.onContentSizeChange(300, 800);
    });

    expect(scrollTo).toHaveBeenCalledTimes(2);
    expect(scrollTo).toHaveBeenLastCalledWith({ y: 345, animated: false });
  });

  it('skips scrolling when the selected row layout is unavailable', async () => {
    const scrollTo = vi.fn();
    const { result } = await renderScroll();
    result.current.scrollRef.current = fakeScrollView(scrollTo);

    await act(async () => {
      result.current.onScrollLayout(layoutEvent(200));
      result.current.onContentSizeChange(300, 800);
    });

    expect(scrollTo).not.toHaveBeenCalled();
  });
});
