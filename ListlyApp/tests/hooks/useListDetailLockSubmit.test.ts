import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useListDetailLockSubmit } from '../../src/hooks/useListDetailLockSubmit';

function makeCallbacks() {
  return {
    changePassphrase: vi.fn(async () => {}),
    lockList: vi.fn(async () => {}),
    setLockModalVisible: vi.fn(),
    markPassphraseChanged: vi.fn(),
    refresh: vi.fn(async () => true),
  };
}

describe('useListDetailLockSubmit', () => {
  it('locks then closes and refreshes in order', async () => {
    const callbacks = makeCallbacks();
    const order: string[] = [];
    callbacks.lockList.mockImplementation(async () => {
      order.push('lock');
    });
    callbacks.setLockModalVisible.mockImplementation(() => {
      order.push('close');
    });
    callbacks.refresh.mockImplementation(async () => {
      order.push('refresh');
      return true;
    });
    const { result } = await renderHook(() => useListDetailLockSubmit({
      locked: false,
      ...callbacks,
    }));

    await act(async () => {
      await result.current('secret', '');
    });

    expect(callbacks.lockList).toHaveBeenCalledWith('secret');
    expect(order).toEqual(['lock', 'close', 'refresh']);
    expect(callbacks.changePassphrase).not.toHaveBeenCalled();
    expect(callbacks.markPassphraseChanged).not.toHaveBeenCalled();
  });

  it('keeps the modal open when locking fails', async () => {
    const callbacks = makeCallbacks();
    callbacks.lockList.mockRejectedValue(new Error('vault failed'));
    const { result } = await renderHook(() => useListDetailLockSubmit({
      locked: false,
      ...callbacks,
    }));

    await act(async () => {
      await expect(result.current('secret', '')).rejects.toThrow('vault failed');
    });

    expect(callbacks.setLockModalVisible).not.toHaveBeenCalled();
    expect(callbacks.refresh).not.toHaveBeenCalled();
  });

  it('changes the passphrase, closes and marks changed in order when locked', async () => {
    const callbacks = makeCallbacks();
    const order: string[] = [];
    callbacks.changePassphrase.mockImplementation(async () => {
      order.push('change');
    });
    callbacks.setLockModalVisible.mockImplementation(() => {
      order.push('close');
    });
    callbacks.markPassphraseChanged.mockImplementation(() => {
      order.push('mark');
    });
    const { result } = await renderHook(() => useListDetailLockSubmit({
      locked: true,
      ...callbacks,
    }));

    await act(async () => {
      await result.current('new-secret', 'old-secret');
    });

    expect(callbacks.changePassphrase).toHaveBeenCalledWith('old-secret', 'new-secret');
    expect(order).toEqual(['change', 'close', 'mark']);
    expect(callbacks.lockList).not.toHaveBeenCalled();
    expect(callbacks.refresh).not.toHaveBeenCalled();
  });

  it('keeps the modal open when changing the passphrase fails', async () => {
    const callbacks = makeCallbacks();
    callbacks.changePassphrase.mockRejectedValue(new Error('wrong current'));
    const { result } = await renderHook(() => useListDetailLockSubmit({
      locked: true,
      ...callbacks,
    }));

    await act(async () => {
      await expect(result.current('new-secret', 'bad')).rejects.toThrow('wrong current');
    });

    expect(callbacks.setLockModalVisible).not.toHaveBeenCalled();
    expect(callbacks.markPassphraseChanged).not.toHaveBeenCalled();
  });

  it('switches to the change-passphrase branch after rerender with locked true', async () => {
    const callbacks = makeCallbacks();
    const { result, rerender } = await renderHook(
      ({ locked }: { locked: boolean }) => useListDetailLockSubmit({
        locked,
        ...callbacks,
      }),
      { initialProps: { locked: false } },
    );

    await act(async () => {
      await result.current('first', '');
    });
    expect(callbacks.lockList).toHaveBeenCalledTimes(1);

    await rerender({ locked: true });
    await act(async () => {
      await result.current('next', 'current');
    });
    expect(callbacks.changePassphrase).toHaveBeenCalledWith('current', 'next');
    expect(callbacks.lockList).toHaveBeenCalledTimes(1);
  });
});
