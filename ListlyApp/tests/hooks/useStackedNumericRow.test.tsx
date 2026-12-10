import { beforeEach, describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react-native';
import { useStackedNumericRow } from '../../src/hooks/useStackedNumericRow';
import { resetStub, setConfig } from '../helpers/configStub';

describe('useStackedNumericRow', () => {
  beforeEach(() => resetStub());

  it('keeps the compact row at the default medium text', async () => {
    const { result } = await renderHook(() => useStackedNumericRow());
    expect(result.current).toBe(false);
  });

  it('keeps the compact row at small text', async () => {
    setConfig({ textSize: 'small' });
    const { result } = await renderHook(() => useStackedNumericRow());
    expect(result.current).toBe(false);
  });

  it('stacks the Amount and Quantity rows at large text', async () => {
    setConfig({ textSize: 'large' });
    const { result } = await renderHook(() => useStackedNumericRow());
    expect(result.current).toBe(true);
  });
});
