import { BYTES_PER_GB, BYTES_PER_KB, BYTES_PER_MB } from '../constants/limits';
import { AMOUNT_FORMATS, type AmountFormat } from '../constants/types';
import { decimalSeparator } from './numeric';

const WHOLE_MB_THRESHOLD = 100;

/** Formats a byte count for the photo library (B, KB, MB, GB). */
export function formatBytes(bytes: number, amountFormat: AmountFormat = AMOUNT_FORMATS.plain): string {
  const value = Math.max(0, Math.round(Number.isFinite(bytes) ? bytes : 0));
  const decimal = decimalSeparator(amountFormat);
  if (value < BYTES_PER_KB) return `${value} B`;
  if (value < BYTES_PER_MB) return `${Math.round(value / BYTES_PER_KB)} KB`;
  if (value < BYTES_PER_GB) {
    const mb = value / BYTES_PER_MB;
    const text = mb >= WHOLE_MB_THRESHOLD ? mb.toFixed(0) : mb.toFixed(1);
    return `${text.replace('.', decimal)} MB`;
  }
  return `${(value / BYTES_PER_GB).toFixed(1).replace('.', decimal)} GB`;
}
