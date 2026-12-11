import { TEXT_SIZES, type TextSize } from '../constants/types';

const FACTORS: Record<TextSize, number> = {
  [TEXT_SIZES.small]: 0.85,
  [TEXT_SIZES.medium]: 1.0,
  [TEXT_SIZES.large]: 1.15,
};

export function scaleFontSize(size: number, textSize: TextSize): number {
  return Math.round(size * FACTORS[textSize]);
}

export function formatDateForDB(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const s = String(date.getSeconds()).padStart(2, '0');
  return `${y}-${m}-${d} ${h}:${min}:${s}`;
}

export function backupFileName(): string {
  return `listly-backup-${new Date().toISOString().slice(0, 10)}.json`;
}

export function dbTimestamp(): string {
  return formatDateForDB(new Date());
}

/** Parses the `YYYY-MM-DD HH:MM:SS` timestamps stored by SQLite; null if invalid. */
export function parseDbDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?: (\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(value);
  if (!match) return null;
  const [, year, month, day, hours = '0', minutes = '0', seconds = '0'] = match;
  const date = new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hours),
    Number(minutes),
    Number(seconds),
  );
  if (
    date.getFullYear() !== Number(year)
    || date.getMonth() !== Number(month) - 1
    || date.getDate() !== Number(day)
  ) {
    return null;
  }
  return date;
}

/**
 * `HH:MM - d mmm yyyy` (the metadata footer format): the short month names come
 * from the active language pack, like Finly's transaction timestamps. Most
 * locales use lowercase dates; `keepMonthCase` preserves proper-noun months
 * (German `Mär`).
 */
export function formatDateTimeShort(
  date: Date,
  shortMonths: readonly string[],
  keepMonthCase = false,
): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const month = shortMonths[date.getMonth()] ?? '';
  return `${hours}:${minutes} - ${date.getDate()} ${keepMonthCase ? month : month.toLowerCase()} ${date.getFullYear()}`;
}

/** Formats a stored timestamp for the metadata rows, returning '' when invalid. */
export function formatDbTimestamp(
  value: string,
  shortMonths: readonly string[],
  keepMonthCase = false,
): string {
  const date = parseDbDate(value);
  return date ? formatDateTimeShort(date, shortMonths, keepMonthCase) : '';
}
