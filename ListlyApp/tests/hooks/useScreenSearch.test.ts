import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useScreenSearch } from '../../src/hooks/useScreenSearch';

describe('useScreenSearch', () => {
  it('starts inactive with an empty query', async () => {
    const { result } = await renderHook(() => useScreenSearch());

    expect(result.current.searchActive).toBe(false);
    expect(result.current.query).toBe('');
  });

  it('activates search and updates the query', async () => {
    const { result } = await renderHook(() => useScreenSearch());

    await act(() => result.current.openSearch());
    expect(result.current.searchActive).toBe(true);

    await act(() => result.current.setQuery('milk'));
    expect(result.current.query).toBe('milk');
  });

  it('openSearch keeps an existing query', async () => {
    const { result } = await renderHook(() => useScreenSearch());

    await act(() => result.current.setQuery('milk'));
    await act(() => result.current.openSearch());

    expect(result.current.searchActive).toBe(true);
    expect(result.current.query).toBe('milk');
  });

  it('closeSearch clears both the query and the active flag', async () => {
    const { result } = await renderHook(() => useScreenSearch());

    await act(() => result.current.openSearch());
    await act(() => result.current.setQuery('milk'));
    await act(() => result.current.closeSearch());

    expect(result.current.searchActive).toBe(false);
    expect(result.current.query).toBe('');
  });
});
