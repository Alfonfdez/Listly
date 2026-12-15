import type { TextSize } from '../constants/types';
import { STACKED_LAYOUT_FONT_SCALE, TEXT_SIZE_SCALE } from '../constants/typography';

export function scaleFontSize(size: number, textSize: TextSize): number {
  return Math.round(size * TEXT_SIZE_SCALE[textSize]);
}

const CONTROL_LINE_HEIGHT_RATIO = 1.25;
const CONTROL_VERTICAL_PADDING = 12;

function normalizedFontScale(fontScale: number): number {
  return Number.isFinite(fontScale) && fontScale > 0 ? fontScale : 1;
}

/** Effective text scale: app text-size multiplier times the OS font scale. */
export function effectiveTextScale(textSize: TextSize, fontScale: number): number {
  return TEXT_SIZE_SCALE[textSize] * normalizedFontScale(fontScale);
}

/** Whether an already-computed effective text scale should stack controls full-width. */
export function isStackedTextScale(scale: number): boolean {
  return scale > STACKED_LAYOUT_FONT_SCALE;
}

/** Whether controls should stack full-width above the large effective-scale threshold. */
export function usesStackedLayout(textSize: TextSize, fontScale: number): boolean {
  return isStackedTextScale(effectiveTextScale(textSize, fontScale));
}

/**
 * Minimum height for a single-line control whose text is scaled by both the
 * app text size and the OS font scale. Never shrinks below `minHeight`.
 */
export function scaledControlHeight(fontSize: number, fontScale: number, minHeight: number): number {
  const scale = normalizedFontScale(fontScale);
  return Math.max(
    minHeight,
    Math.ceil(fontSize * scale * CONTROL_LINE_HEIGHT_RATIO) + CONTROL_VERTICAL_PADDING,
  );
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
