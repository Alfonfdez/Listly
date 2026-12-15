import { beforeEach, describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react-native';
import { numericLayoutFor, useNumericLayout, useStackedNumericRow } from '../../src/hooks/useStackedNumericRow';
import { TEXT_SIZES } from '../../src/constants/types';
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

  it('exposes the layout mode from the hook', async () => {
    setConfig({ textSize: 'large' });
    const { result } = await renderHook(() => useNumericLayout());
    expect(result.current).toBe('stacked');
  });

  it('gives Total its own row only above the wide effective-scale threshold', () => {
    expect(numericLayoutFor(TEXT_SIZES.medium, 1)).toBe('inline');
    expect(numericLayoutFor(TEXT_SIZES.small, 1.3)).toBe('inline');
    expect(numericLayoutFor(TEXT_SIZES.large, 1)).toBe('stacked');
    expect(numericLayoutFor(TEXT_SIZES.large, 1.3)).toBe('stacked');
    expect(numericLayoutFor(TEXT_SIZES.medium, 1.5)).toBe('stacked');
    expect(numericLayoutFor(TEXT_SIZES.large, 1.4)).toBe('wide');
    expect(numericLayoutFor(TEXT_SIZES.medium, 1.6)).toBe('wide');
  });
});
