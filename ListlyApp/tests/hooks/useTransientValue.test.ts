import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useTransientValue } from '../../src/hooks/useTransientValue';

describe('useTransientValue', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows a value and clears it after the duration', async () => {
    const { result } = await renderHook(() => useTransientValue<string>(1000));
    expect(result.current.value).toBeNull();

    await act(async () => {
      result.current.show('saved');
    });
    expect(result.current.value).toBe('saved');

    await act(async () => {
      vi.advanceTimersByTime(999);
    });
    expect(result.current.value).toBe('saved');

    await act(async () => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current.value).toBeNull();
  });

  it('replaces the value and restarts the timer when shown again', async () => {
    const { result } = await renderHook(() => useTransientValue<string>(1000));

    await act(async () => {
      result.current.show('first');
      vi.advanceTimersByTime(600);
      result.current.show('second');
      vi.advanceTimersByTime(600);
    });
    expect(result.current.value).toBe('second');

    await act(async () => {
      vi.advanceTimersByTime(400);
    });
    expect(result.current.value).toBeNull();
  });

  it('clear resets immediately and cancels the pending clear', async () => {
    const { result } = await renderHook(() => useTransientValue<string>(1000));

    await act(async () => {
      result.current.show('saved');
      result.current.clear();
    });
    expect(result.current.value).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('cleans up the timer on unmount', async () => {
    const { result, unmount } = await renderHook(() => useTransientValue<string>(1000));

    await act(async () => {
      result.current.show('saved');
    });
    expect(vi.getTimerCount()).toBe(1);
    await act(async () => {
      unmount();
    });
    expect(vi.getTimerCount()).toBe(0);
  });
});
