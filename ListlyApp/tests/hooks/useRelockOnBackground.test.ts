import { act, renderHook } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppState, type AppStateStatus } from 'react-native';
import { useRelockOnBackground } from '../../src/hooks/useRelockOnBackground';

type Handler = (state: AppStateStatus) => void;

describe('useRelockOnBackground', () => {
  let handler: Handler | null = null;
  const remove = vi.fn();

  beforeEach(() => {
    handler = null;
    remove.mockClear();
    vi.spyOn(AppState, 'addEventListener').mockImplementation((_type, next) => {
      handler = next as Handler;
      return { remove } as unknown as ReturnType<typeof AppState.addEventListener>;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('does not subscribe while the vault is locked', async () => {
    const relock = vi.fn();
    await renderHook(() => useRelockOnBackground(false, relock));

    expect(AppState.addEventListener).not.toHaveBeenCalled();
  });

  it('relocks on background and ignores inactive', async () => {
    const relock = vi.fn();
    await renderHook(() => useRelockOnBackground(true, relock));

    expect(handler).not.toBeNull();
    await act(async () => {
      handler?.('background');
    });
    expect(relock).toHaveBeenCalledTimes(1);

    await act(async () => {
      handler?.('inactive');
    });
    expect(relock).toHaveBeenCalledTimes(1);
  });

  it('removes the listener on unmount', async () => {
    const { unmount } = await renderHook(() => useRelockOnBackground(true, vi.fn()));
    await act(async () => {
      unmount();
    });

    expect(remove).toHaveBeenCalledTimes(1);
  });
});
