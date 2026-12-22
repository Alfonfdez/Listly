import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useBusyGuard } from '../../src/hooks/useBusyGuard';

describe('useBusyGuard', () => {
  it('starts idle and runs a task while tracking busy state', async () => {
    const { result } = await renderHook(() => useBusyGuard());
    expect(result.current.busy).toBe(false);
    expect(result.current.isBusy()).toBe(false);

    let finish!: (value: string) => void;
    const task = vi.fn(() => new Promise<string>(resolve => {
      finish = resolve;
    }));

    let pending!: Promise<string | undefined>;
    await act(async () => {
      pending = result.current.run(task);
    });
    expect(result.current.busy).toBe(true);
    expect(result.current.isBusy()).toBe(true);

    let value: string | undefined;
    await act(async () => {
      finish('done');
      value = await pending;
    });
    expect(value).toBe('done');
    expect(result.current.busy).toBe(false);
    expect(result.current.isBusy()).toBe(false);
  });

  it('resets on rejection and rethrows the task error', async () => {
    const { result } = await renderHook(() => useBusyGuard());

    await act(async () => {
      await expect(result.current.run(async () => {
        throw new Error('boom');
      })).rejects.toThrow('boom');
    });

    expect(result.current.busy).toBe(false);
    expect(result.current.isBusy()).toBe(false);
  });

  it('ignores a second same-tick run while the first is pending', async () => {
    let finish!: () => void;
    const firstTask = vi.fn(() => new Promise<void>(resolve => {
      finish = resolve;
    }));
    const secondTask = vi.fn(async () => {});
    const { result } = await renderHook(() => useBusyGuard());

    let first!: Promise<void | undefined>;
    let second!: Promise<void | undefined>;
    await act(async () => {
      first = result.current.run(firstTask);
      second = result.current.run(secondTask);
    });
    expect(firstTask).toHaveBeenCalledTimes(1);
    expect(secondTask).not.toHaveBeenCalled();

    await act(async () => {
      finish();
      await Promise.all([first, second]);
    });
    expect(await second).toBeUndefined();
    expect(result.current.busy).toBe(false);
  });

  it('lets setBusy update state and the synchronous check together', async () => {
    const { result } = await renderHook(() => useBusyGuard());

    await act(async () => {
      result.current.setBusy(true);
      expect(result.current.isBusy()).toBe(true);
    });
    expect(result.current.busy).toBe(true);

    await act(async () => {
      result.current.setBusy(false);
      expect(result.current.isBusy()).toBe(false);
    });
    expect(result.current.busy).toBe(false);
  });

  it('allows a new run after a previous task settles', async () => {
    const { result } = await renderHook(() => useBusyGuard());

    await act(async () => {
      await result.current.run(async () => {});
    });
    await act(async () => {
      await expect(result.current.run(async () => 'again')).resolves.toBe('again');
    });
    expect(result.current.busy).toBe(false);
  });
});
