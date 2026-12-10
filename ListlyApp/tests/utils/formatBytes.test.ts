import { describe, expect, it } from 'vitest';
import { AMOUNT_FORMATS } from '../../src/constants/types';
import { formatBytes } from '../../src/utils/formatBytes';

describe('formatBytes', () => {
  it('formats bytes, kilobytes and megabytes', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1024)).toBe('1 KB');
    expect(formatBytes(319_488)).toBe('312 KB');
    expect(formatBytes(1024 * 1024)).toBe('1.0 MB');
    expect(formatBytes(Math.round(42.3 * 1024 * 1024))).toBe('42.3 MB');
    expect(formatBytes(100 * 1024 * 1024)).toBe('100 MB');
  });

  it('uses the configured decimal separator', () => {
    expect(formatBytes(Math.round(1.5 * 1024 * 1024), AMOUNT_FORMATS.comma)).toBe('1,5 MB');
  });

  it('guards against invalid input', () => {
    expect(formatBytes(-5)).toBe('0 B');
    expect(formatBytes(Number.NaN)).toBe('0 B');
  });
});
