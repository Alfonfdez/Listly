import { describe, expect, it } from 'vitest';
import { matchesConfirmationText } from '../../src/utils/confirmText';

describe('matchesConfirmationText', () => {
  it('returns true for exact matching text', () => {
    expect(matchesConfirmationText('DELETE', 'DELETE')).toBe(true);
  });

  it('trims surrounding whitespace before comparing', () => {
    expect(matchesConfirmationText('  DELETE\t', 'DELETE')).toBe(true);
    expect(matchesConfirmationText('\nDELETE  ', 'DELETE')).toBe(true);
  });

  it('is case-sensitive', () => {
    expect(matchesConfirmationText('delete', 'DELETE')).toBe(false);
    expect(matchesConfirmationText('Delete', 'DELETE')).toBe(false);
  });

  it('does not match empty typed text against required text', () => {
    expect(matchesConfirmationText('', 'DELETE')).toBe(false);
    expect(matchesConfirmationText('   ', 'DELETE')).toBe(false);
  });

  it('does not match partial text', () => {
    expect(matchesConfirmationText('DEL', 'DELETE')).toBe(false);
    expect(matchesConfirmationText('DELETE ALL', 'DELETE')).toBe(false);
  });
});
