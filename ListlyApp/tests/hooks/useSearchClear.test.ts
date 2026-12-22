import { describe, expect, it, vi } from 'vitest';
import type { TextInput } from 'react-native';
import { act, renderHook } from '@testing-library/react-native';
import { useSearchClear } from '../../src/hooks/useSearchClear';

describe('useSearchClear', () => {
  it('clears the query and focuses the input', async () => {
    const onChangeText = vi.fn();
    const { result } = await renderHook(() => useSearchClear(onChangeText));
    const focus = vi.fn();
    result.current.inputRef.current = { focus } as unknown as TextInput;

    await act(async () => {
      result.current.handleClear();
    });

    expect(onChangeText).toHaveBeenCalledWith('');
    expect(focus).toHaveBeenCalledTimes(1);
  });

  it('clears without throwing when the input ref is null', async () => {
    const onChangeText = vi.fn();
    const { result } = await renderHook(() => useSearchClear(onChangeText));
    result.current.inputRef.current = null;

    await act(async () => {
      result.current.handleClear();
    });

    expect(onChangeText).toHaveBeenCalledWith('');
  });

  it('uses the updated callback after rerender', async () => {
    const first = vi.fn();
    const second = vi.fn();
    const { result, rerender } = await renderHook(
      ({ onChangeText }: { onChangeText: (text: string) => void }) => useSearchClear(onChangeText),
      { initialProps: { onChangeText: first } },
    );
    const focus = vi.fn();
    result.current.inputRef.current = { focus } as unknown as TextInput;

    await rerender({ onChangeText: second });
    await act(async () => {
      result.current.handleClear();
    });

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith('');
    expect(focus).toHaveBeenCalledTimes(1);
  });
});
