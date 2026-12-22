import { describe, it, expect } from 'vitest';
import { dbTimestamp, effectiveTextScale, formatDateForDB, isStackedTextScale, scaleFontSize, scaledControlHeight, usesStackedLayout, backupFileName, parseDbDate, formatDateTimeShort, formatDbTimestamp } from '../../src/utils/formatters';
import { TEXT_SIZES } from '../../src/constants/types';

describe('scaleFontSize', () => {
  it('keeps medium as an identity scale', () => {
    expect(scaleFontSize(16, TEXT_SIZES.medium)).toBe(16);
    expect(scaleFontSize(17, TEXT_SIZES.medium)).toBe(17);
  });

  it('scales small sizes by 0.85 and rounds to the nearest integer', () => {
    expect(scaleFontSize(16, TEXT_SIZES.small)).toBe(14);
    expect(scaleFontSize(17, TEXT_SIZES.small)).toBe(14);
    expect(scaleFontSize(20, TEXT_SIZES.small)).toBe(17);
  });

  it('scales large sizes by 1.15 and rounds to the nearest integer', () => {
    expect(scaleFontSize(16, TEXT_SIZES.large)).toBe(18);
    expect(scaleFontSize(17, TEXT_SIZES.large)).toBe(20);
    expect(scaleFontSize(14, TEXT_SIZES.large)).toBe(16);
  });
});

describe('effectiveTextScale', () => {
  it('multiplies the app text-size scale by the OS font scale', () => {
    expect(effectiveTextScale(TEXT_SIZES.medium, 1)).toBe(1);
    expect(effectiveTextScale(TEXT_SIZES.large, 1.5)).toBeCloseTo(1.725);
    expect(effectiveTextScale(TEXT_SIZES.small, 2)).toBeCloseTo(1.7);
  });

  it('falls back to OS scale 1 for invalid font scales', () => {
    expect(effectiveTextScale(TEXT_SIZES.large, 0)).toBeCloseTo(1.15);
    expect(effectiveTextScale(TEXT_SIZES.medium, Number.NaN)).toBe(1);
  });
});

describe('usesStackedLayout', () => {
  it('switches full-width stacking only above effective scale 1.5', () => {
    expect(isStackedTextScale(1.5)).toBe(false);
    expect(isStackedTextScale(1.51)).toBe(true);
    expect(usesStackedLayout(TEXT_SIZES.medium, 1)).toBe(false);
    expect(usesStackedLayout(TEXT_SIZES.large, 1)).toBe(false);
    expect(usesStackedLayout(TEXT_SIZES.large, 1.3)).toBe(false);
    expect(usesStackedLayout(TEXT_SIZES.large, 1.4)).toBe(true);
    expect(usesStackedLayout(TEXT_SIZES.medium, 1.6)).toBe(true);
  });
});

describe('scaledControlHeight', () => {
  it('keeps the minimum height at default and app-large scales', () => {
    expect(scaledControlHeight(15, 1, 40)).toBe(40);
    expect(scaledControlHeight(17, 1, 40)).toBe(40);
  });

  it('grows with the OS font scale so single-line text never clips', () => {
    expect(scaledControlHeight(17, 2, 40)).toBe(55);
    expect(scaledControlHeight(15, 2, 40)).toBe(50);
  });

  it('falls back to the app-only size for invalid OS font scales', () => {
    expect(scaledControlHeight(15, 0, 40)).toBe(40);
    expect(scaledControlHeight(15, Number.NaN, 40)).toBe(40);
  });
});

describe('formatDateForDB', () => {
  it('formats a date as YYYY-MM-DD HH:MM:SS in local time', () => {
    expect(formatDateForDB(new Date(2026, 0, 5, 9, 8, 7))).toBe('2026-01-05 09:08:07');
    expect(formatDateForDB(new Date(2026, 11, 31, 23, 59, 59))).toBe('2026-12-31 23:59:59');
  });

  it('dbTimestamp matches the YYYY-MM-DD HH:MM:SS format', () => {
    expect(dbTimestamp()).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
  });
});

describe('backupFileName', () => {
  it('produces a dated json file name', () => {
    expect(backupFileName()).toMatch(/^listly-backup-\d{4}-\d{2}-\d{2}\.json$/);
  });
});

describe('parseDbDate / formatDateTimeShort', () => {
  const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DE_MONTHS = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];

  it('parses the stored timestamp into a local Date', () => {
    const date = parseDbDate('2026-12-05 10:37:09');
    expect(date).not.toBeNull();
    expect(date?.getFullYear()).toBe(2026);
    expect(date?.getMonth()).toBe(11);
    expect(date?.getDate()).toBe(5);
    expect(date?.getHours()).toBe(10);
    expect(date?.getMinutes()).toBe(37);
    expect(date?.getSeconds()).toBe(9);
  });

  it('accepts a date-only value and rejects malformed or impossible dates', () => {
    expect(parseDbDate('2026-12-05')?.getHours()).toBe(0);
    expect(parseDbDate('2026-01-01 23:59:59')).not.toBeNull();
    expect(parseDbDate('2026-13-05 10:00:00')).toBeNull();
    expect(parseDbDate('2026-02-30 10:00:00')).toBeNull();
    expect(parseDbDate('2026-01-01 24:00:00')).toBeNull();
    expect(parseDbDate('2026-01-01 12:99:00')).toBeNull();
    expect(parseDbDate('2026-01-01 12:00:99')).toBeNull();
    expect(parseDbDate('not a date')).toBeNull();
  });

  it('formats as HH:MM - d mmm yyyy with the language month names', () => {
    expect(formatDateTimeShort(new Date(2026, 11, 5, 10, 37), EN_MONTHS)).toBe('10:37 - 5 dec 2026');
    expect(formatDbTimestamp('2026-01-09 08:05:00', EN_MONTHS)).toBe('08:05 - 9 jan 2026');
  });

  it('can keep the language month case for proper nouns', () => {
    expect(formatDateTimeShort(new Date(2026, 2, 5, 10, 37), DE_MONTHS, true))
      .toBe('10:37 - 5 Mär 2026');
    expect(formatDbTimestamp('2026-03-05 10:37:00', DE_MONTHS, true))
      .toBe('10:37 - 5 Mär 2026');
  });

  it('returns an empty string for an invalid stored value', () => {
    expect(formatDbTimestamp('bad', EN_MONTHS)).toBe('');
  });
});
