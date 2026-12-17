import { describe, expect, it } from 'vitest';
import { filterOptionsByQuery } from '../../src/utils/optionFilter';

const OPTIONS = [
  { label: 'Euro', value: 'euro' },
  { label: 'US Dollar', value: 'usd' },
  { label: 'Swiss Franc', value: 'chf' },
];

describe('filterOptionsByQuery', () => {
  it('returns the original options when filtering is disabled', () => {
    expect(filterOptionsByQuery(OPTIONS, 'euro', false)).toBe(OPTIONS);
  });

  it('returns the original options for an empty query', () => {
    expect(filterOptionsByQuery(OPTIONS, '')).toBe(OPTIONS);
  });

  it('returns the original options for a whitespace-only query', () => {
    expect(filterOptionsByQuery(OPTIONS, '   ')).toBe(OPTIONS);
  });

  it('matches option labels case-insensitively as substrings', () => {
    expect(filterOptionsByQuery(OPTIONS, 'DOLLAR').map(o => o.value)).toEqual(['usd']);
    expect(filterOptionsByQuery(OPTIONS, 'fr').map(o => o.value)).toEqual(['chf']);
  });

  it('trims query whitespace and returns an empty array without mutating options', () => {
    const original = [...OPTIONS];
    expect(filterOptionsByQuery(OPTIONS, '  euro  ').map(o => o.value)).toEqual(['euro']);
    expect(filterOptionsByQuery(OPTIONS, 'nope')).toEqual([]);
    expect(OPTIONS).toEqual(original);
  });
});
