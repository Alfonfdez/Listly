import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useScrollToNewItem } from '../../src/hooks/useScrollToNewItem';

type Options = Parameters<typeof useScrollToNewItem>[0];

async function setup(overrides: Partial<Options> = {}) {
  const scrollToEnd = vi.fn();
  const scrollRef = { current: { scrollToEnd } };
  const { result } = await renderHook(() =>
    useScrollToNewItem({ scrollRef, sortActive: false, query: '', ...overrides }));
  return { scrollToEnd, result };
}

describe('useScrollToNewItem', () => {
  it('scrolls once the list content has grown after a request', async () => {
    const { scrollToEnd, result } = await setup();

    await act(async () => {
      result.current.scrollToNewItem();
    });
    expect(scrollToEnd).not.toHaveBeenCalled();

    await act(async () => {
      result.current.onContentSizeChange();
    });
    expect(scrollToEnd).toHaveBeenCalledTimes(1);
    expect(scrollToEnd).toHaveBeenCalledWith({ animated: true });
  });

  it('does not scroll on a content change without a request', async () => {
    const { scrollToEnd, result } = await setup();

    await act(async () => {
      result.current.onContentSizeChange();
    });

    expect(scrollToEnd).not.toHaveBeenCalled();
  });

  it('scrolls once per request, not on every later content change', async () => {
    const { scrollToEnd, result } = await setup();

    await act(async () => {
      result.current.scrollToNewItem();
      result.current.onContentSizeChange();
      result.current.onContentSizeChange();
    });

    expect(scrollToEnd).toHaveBeenCalledTimes(1);
  });

  it('does not scroll when a sort is active', async () => {
    const { scrollToEnd, result } = await setup({ sortActive: true });

    await act(async () => {
      result.current.scrollToNewItem();
      result.current.onContentSizeChange();
    });

    expect(scrollToEnd).not.toHaveBeenCalled();
  });

  it('does not scroll while searching', async () => {
    const { scrollToEnd, result } = await setup({ query: 'milk' });

    await act(async () => {
      result.current.scrollToNewItem();
      result.current.onContentSizeChange();
    });

    expect(scrollToEnd).not.toHaveBeenCalled();
  });

  it('does nothing when the scroll ref is not attached', async () => {
    const { result } = await renderHook(() =>
      useScrollToNewItem({ scrollRef: { current: null }, sortActive: false, query: '' }));

    await act(async () => {
      result.current.scrollToNewItem();
      result.current.onContentSizeChange();
    });

    expect(result.current.scrollToNewItem).toBeTypeOf('function');
    expect(result.current.onContentSizeChange).toBeTypeOf('function');
  });
});
