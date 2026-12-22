import { MAX_QUANTITY } from '../constants/types';
import { clampQuantity } from './numeric';

export const QUANTITY_MAX_DIGITS = String(MAX_QUANTITY).length;

/** Keeps only the digits of typed text, capped at the max quantity length. */
export function sanitizeQuantityDigits(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, QUANTITY_MAX_DIGITS);
}

/** Converts sanitized digits to a clamped quantity; empty text means zero. */
export function quantityFromDigits(digits: string): number {
  return digits === '' ? 0 : clampQuantity(Number.parseInt(digits, 10));
}
