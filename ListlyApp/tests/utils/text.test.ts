import { describe, expect, it } from 'vitest';
import { toSingleLine } from '../../src/utils/text';

describe('toSingleLine', () => {
  it('collapses line breaks and tabs into single spaces', () => {
    expect(toSingleLine('Milk\nEggs\nBread')).toBe('Milk Eggs Bread');
    expect(toSingleLine('Milk\r\nEggs\rBread')).toBe('Milk Eggs Bread');
    expect(toSingleLine('Milk\tEggs')).toBe('Milk Eggs');
    expect(toSingleLine('Milk\u2028Eggs\u2029Bread')).toBe('Milk Eggs Bread');
  });

  it('collapses runs and indentation without touching normal spacing', () => {
    expect(toSingleLine('Milk\n\n\nEggs\n ')).toBe('Milk Eggs ');
    expect(toSingleLine('Milk\n   Eggs')).toBe('Milk Eggs');
    expect(toSingleLine('Milk  \t  Eggs')).toBe('Milk Eggs');
    expect(toSingleLine('  Ice  cream  ')).toBe('  Ice  cream  ');
    expect(toSingleLine('')).toBe('');
  });
});
