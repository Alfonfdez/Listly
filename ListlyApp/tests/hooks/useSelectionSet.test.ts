import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useSelectionSet } from '../../src/hooks/useSelectionSet';

const A = 'a';
const B = 'b';
const C = 'c';

describe('useSelectionSet', () => {
  it('starts idle and toggles select mode', async () => {
    const { result } = await renderHook(() => useSelectionSet<string>());

    expect(result.current.selectMode).toBe(false);
    expect(result.current.selectedIds.size).toBe(0);

    await act(async () => result.current.toggleSelectMode());
    expect(result.current.selectMode).toBe(true);

    await act(async () => result.current.toggleSelectMode());
    expect(result.current.selectMode).toBe(false);
    expect(result.current.selectedIds.size).toBe(0);
  });

  it('toggles keys and reports whether a visible list is fully selected', async () => {
    const { result } = await renderHook(() => useSelectionSet<string>());

    await act(async () => result.current.toggleItem(A));
    expect(result.current.selectedIds.has(A)).toBe(true);
    expect(result.current.allSelected([A, B])).toBe(false);

    await act(async () => result.current.toggleSelectAll([A, B]));
    expect([...result.current.selectedIds].sort()).toEqual([A, B].sort());
    expect(result.current.allSelected([A, B])).toBe(true);
    expect(result.current.allSelected([])).toBe(false);
  });

  it('sets and clears the selection explicitly', async () => {
    const { result } = await renderHook(() => useSelectionSet<string>());

    await act(async () => result.current.setSelection([A, B]));
    expect([...result.current.selectedIds].sort()).toEqual([A, B].sort());

    await act(async () => result.current.setSelection([]));
    expect(result.current.selectedIds.size).toBe(0);
  });

  it('drops keys that are no longer visible', async () => {
    const { result } = await renderHook(() => useSelectionSet<string>());

    await act(async () => result.current.setSelection([A, B, C]));
    await act(async () => result.current.reconcileSelection([B]));

    expect([...result.current.selectedIds]).toEqual([B]);
  });

  it('clears everything on exit', async () => {
    const { result } = await renderHook(() => useSelectionSet<string>());

    await act(async () => result.current.toggleSelectMode());
    await act(async () => result.current.setSelection([A, B]));
    await act(async () => result.current.exitSelectMode());

    expect(result.current.selectMode).toBe(false);
    expect(result.current.selectedIds.size).toBe(0);
  });
});
