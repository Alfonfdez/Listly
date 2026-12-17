import { describe, expect, it } from 'vitest';
import {
  QUANTITY_MAX_DIGITS,
  quantityFromDigits,
  sanitizeQuantityDigits,
} from '../../src/utils/quantityInput';
import { MAX_QUANTITY } from '../../src/constants/types';

describe('quantityInput', () => {
  it('strips non-digit characters from mixed input', () => {
    expect(sanitizeQuantityDigits('1a2-b3 c')).toBe('123');
    expect(sanitizeQuantityDigits('abc')).toBe('');
  });

  it('truncates longer digit strings to the max quantity length', () => {
    const raw = '1234567890';
    expect(sanitizeQuantityDigits(raw)).toBe(raw.slice(0, QUANTITY_MAX_DIGITS));
    expect(sanitizeQuantityDigits(raw).length).toBe(QUANTITY_MAX_DIGITS);
  });

  it('returns zero for an empty digit string', () => {
    expect(quantityFromDigits('')).toBe(0);
  });

  it('parses valid in-range digits including leading zeros', () => {
    expect(quantityFromDigits('12')).toBe(12);
    expect(quantityFromDigits('007')).toBe(7);
  });

  it('clamps values above the maximum quantity', () => {
    expect(quantityFromDigits(String(MAX_QUANTITY + 100))).toBe(MAX_QUANTITY);
    expect(quantityFromDigits(String(MAX_QUANTITY))).toBe(MAX_QUANTITY);
  });
});
