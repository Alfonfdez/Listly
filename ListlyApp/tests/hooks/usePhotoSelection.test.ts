import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { usePhotoSelection } from '../../src/hooks/usePhotoSelection';

const A = 'file:///a.jpg';
const B = 'file:///b.jpg';
const C = 'file:///c.jpg';

describe('usePhotoSelection', () => {
  it('toggles individual photos and select-all', async () => {
    const { result } = await renderHook(() => usePhotoSelection());

    expect(result.current.selectMode).toBe(false);
    await act(async () => result.current.toggleSelectMode());
    expect(result.current.selectMode).toBe(true);

    await act(async () => result.current.toggleItem(A));
    expect([...result.current.selectedIds]).toEqual([A]);
    expect(result.current.allSelected([A, B])).toBe(false);

    await act(async () => result.current.toggleSelectAll([A, B]));
    expect([...result.current.selectedIds].sort()).toEqual([A, B].sort());
    expect(result.current.allSelected([A, B])).toBe(true);

    await act(async () => result.current.toggleSelectAll([A, B]));
    expect(result.current.selectedIds.size).toBe(0);
  });

  it('drops selections that are no longer visible', async () => {
    const { result } = await renderHook(() => usePhotoSelection());
    await act(async () => result.current.toggleSelectMode());
    await act(async () => result.current.toggleSelectAll([A, B, C]));

    await act(async () => result.current.reconcileSelection([B]));

    expect([...result.current.selectedIds]).toEqual([B]);
  });

  it('clears the selection when leaving select mode', async () => {
    const { result } = await renderHook(() => usePhotoSelection());
    await act(async () => result.current.toggleSelectMode());
    await act(async () => result.current.toggleItem(A));

    await act(async () => result.current.exitSelectMode());

    expect(result.current.selectMode).toBe(false);
    expect(result.current.selectedIds.size).toBe(0);
  });
});
