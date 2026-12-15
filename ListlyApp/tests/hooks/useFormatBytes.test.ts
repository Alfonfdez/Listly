import { beforeEach, describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react-native';
import { useFormatBytes } from '../../src/hooks/useFormatBytes';
import { resetStub, setConfig } from '../helpers/configStub';

describe('useFormatBytes', () => {
  beforeEach(() => resetStub());

  it('formats bytes with the plain separator by default', async () => {
    const { result } = await renderHook(() => useFormatBytes());

    expect(result.current(0)).toBe('0 B');
    expect(result.current(1024)).toBe('1 KB');
    expect(result.current(Math.round(1.5 * 1024 * 1024))).toBe('1.5 MB');
  });

  it('follows the configured decimal separator', async () => {
    setConfig({ amountFormat: 'comma' });
    const { result } = await renderHook(() => useFormatBytes());

    expect(result.current(Math.round(1.5 * 1024 * 1024))).toBe('1,5 MB');
  });
});
