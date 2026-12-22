export * from './textScale';

const ISO_DATE_LENGTH = 10;

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatDateForDB(date: Date): string {
  const y = date.getFullYear();
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  const h = pad2(date.getHours());
  const min = pad2(date.getMinutes());
  const s = pad2(date.getSeconds());
  return `${y}-${m}-${d} ${h}:${min}:${s}`;
}

export function backupFileName(): string {
  return `listly-backup-${new Date().toISOString().slice(0, ISO_DATE_LENGTH)}.json`;
}

export function dbTimestamp(): string {
  return formatDateForDB(new Date());
}

/** Parses the `YYYY-MM-DD HH:MM:SS` timestamps stored by SQLite; null if invalid. */
export function parseDbDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?: (\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(value);
  if (!match) return null;
  const [, year, month, day, hours = '0', minutes = '0', seconds = '0'] = match;
  const y = Number(year);
  const mo = Number(month);
  const d = Number(day);
  const h = Number(hours);
  const min = Number(minutes);
  const s = Number(seconds);
  if (h > 23 || min > 59 || s > 59) return null;
  const date = new Date(y, mo - 1, d, h, min, s);
  if (
    date.getFullYear() !== y
    || date.getMonth() !== mo - 1
    || date.getDate() !== d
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
  const hours = pad2(date.getHours());
  const minutes = pad2(date.getMinutes());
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
