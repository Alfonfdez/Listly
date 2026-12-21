import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import {
  useKeyboardEventHeight,
  type KeyboardHideEvent,
  type KeyboardShowEvent,
} from '../../src/hooks/useKeyboardEventHeight';

const { listeners } = vi.hoisted(() => ({
  listeners: new Map<string, (event: unknown) => void>(),
}));

vi.mock('react-native', async () => {
  const actual = await vi.importActual<typeof import('react-native')>('react-native');
  return {
    ...actual,
    Keyboard: {
      addListener: (name: string, handler: (event: unknown) => void) => {
        listeners.set(name, handler);
        return { remove: () => listeners.delete(name) };
      },
    },
  };
});

describe('useKeyboardEventHeight', () => {
  beforeEach(() => {
    listeners.clear();
  });

  it('tracks show heights, updates them and resets on hide', async () => {
    const { result } = await renderHook(() =>
      useKeyboardEventHeight('keyboardWillShow', 'keyboardWillHide'));
    expect(result.current).toBe(0);

    await act(async () => {
      listeners.get('keyboardWillShow')?.({ endCoordinates: { height: 312 } });
    });
    expect(result.current).toBe(312);

    await act(async () => {
      listeners.get('keyboardWillShow')?.({ endCoordinates: { height: 250 } });
    });
    expect(result.current).toBe(250);

    await act(async () => {
      listeners.get('keyboardWillHide')?.({});
    });
    expect(result.current).toBe(0);
  });

  it('registers the passed event names and removes them on unmount', async () => {
    const { unmount } = await renderHook(() =>
      useKeyboardEventHeight('keyboardDidShow', 'keyboardDidHide'));

    expect([...listeners.keys()].sort()).toEqual(['keyboardDidHide', 'keyboardDidShow']);
    await act(async () => {
      unmount();
    });
    expect(listeners.size).toBe(0);
  });

  it('registers no listeners and returns 0 when disabled', async () => {
    const { result } = await renderHook(() =>
      useKeyboardEventHeight('keyboardDidShow', 'keyboardDidHide', false));

    expect(listeners.size).toBe(0);
    await act(async () => {
      listeners.get('keyboardDidShow')?.({ endCoordinates: { height: 300 } });
    });
    expect(result.current).toBe(0);
  });

  it('swaps listeners when the event names change on rerender', async () => {
    const { result, rerender } = await renderHook(
      ({ show, hide }: { show: KeyboardShowEvent; hide: KeyboardHideEvent }) =>
        useKeyboardEventHeight(show, hide),
      { initialProps: { show: 'keyboardDidShow' as KeyboardShowEvent, hide: 'keyboardDidHide' as KeyboardHideEvent } },
    );

    await act(async () => {
      listeners.get('keyboardDidShow')?.({ endCoordinates: { height: 120 } });
    });
    expect(result.current).toBe(120);

    await rerender({ show: 'keyboardWillShow', hide: 'keyboardWillHide' });
    expect([...listeners.keys()].sort()).toEqual(['keyboardWillHide', 'keyboardWillShow']);

    await act(async () => {
      listeners.get('keyboardWillShow')?.({ endCoordinates: { height: 240 } });
    });
    expect(result.current).toBe(240);
    await act(async () => {
      listeners.get('keyboardWillHide')?.({});
    });
    expect(result.current).toBe(0);
  });

  it('removes the latest listeners after rerender and unmount', async () => {
    const { rerender, unmount } = await renderHook(
      ({ show, hide }: { show: KeyboardShowEvent; hide: KeyboardHideEvent }) =>
        useKeyboardEventHeight(show, hide),
      { initialProps: { show: 'keyboardDidShow' as KeyboardShowEvent, hide: 'keyboardDidHide' as KeyboardHideEvent } },
    );

    await rerender({ show: 'keyboardWillShow', hide: 'keyboardWillHide' });
    expect(listeners.size).toBe(2);
    await act(async () => {
      unmount();
    });
    expect(listeners.size).toBe(0);
  });
});
