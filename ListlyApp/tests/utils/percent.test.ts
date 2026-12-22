import { describe, expect, it } from 'vitest';
import { clampPercent, PERCENT_DECIMALS, PERCENT_MAX, PERCENT_MIN } from '../../src/utils/percent';

describe('clampPercent', () => {
  it('keeps in-range percentages unchanged', () => {
    expect(clampPercent(0)).toBe(0);
    expect(clampPercent(42.5)).toBe(42.5);
    expect(clampPercent(100)).toBe(100);
  });

  it('clamps values outside the 0-100 range', () => {
    expect(clampPercent(-10)).toBe(0);
    expect(clampPercent(130)).toBe(100);
  });

  it('exposes the percentage bounds', () => {
    expect(PERCENT_MIN).toBe(0);
    expect(PERCENT_MAX).toBe(100);
    expect(PERCENT_DECIMALS).toBe(2);
  });
});
