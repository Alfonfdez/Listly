import { AMOUNT_FORMATS, type AmountFormat } from '../constants/types';
import { decimalSeparator } from './numeric';

const KB = 1024;
const MB = 1024 * 1024;
const GB = 1024 * 1024 * 1024;

/** Formats a byte count for the photo library (B, KB, MB, GB). */
export function formatBytes(bytes: number, amountFormat: AmountFormat = AMOUNT_FORMATS.plain): string {
  const value = Math.max(0, Math.round(Number.isFinite(bytes) ? bytes : 0));
  const decimal = decimalSeparator(amountFormat);
  if (value < KB) return `${value} B`;
  if (value < MB) return `${Math.round(value / KB)} KB`;
  if (value < GB) {
    const mb = value / MB;
    const text = mb >= 100 ? mb.toFixed(0) : mb.toFixed(1);
    return `${text.replace('.', decimal)} MB`;
  }
  return `${(value / GB).toFixed(1).replace('.', decimal)} GB`;
}
