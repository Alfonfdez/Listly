import { describe, expect, it, vi } from 'vitest';
import { resolveEntityFormState } from '../../src/utils/entityFormState';

type ErrorKey = 'name_required' | 'name_duplicate' | 'name_max';

const validate = vi.fn((value: string, _exists: boolean, maxLength: number): ErrorKey | null => {
  if (value.length === 0) return 'name_required';
  if (value.length > maxLength) return 'name_max';
  return null;
});

function resolve(overrides: Partial<Parameters<typeof resolveEntityFormState<ErrorKey>>[0]> = {}) {
  return resolveEntityFormState<ErrorKey>({
    name: '  Groceries  ',
    maxNameLength: 20,
    validate,
    duplicateCheck: null,
    duplicateError: 'name_duplicate',
    touched: false,
    submitting: false,
    ...overrides,
  });
}

describe('resolveEntityFormState', () => {
  it('returns trimmed text and submittable state for an untouched valid name', () => {
    expect(resolve()).toEqual({
      trimmed: 'Groceries',
      error: null,
      canSubmit: true,
      showError: false,
    });
  });

  it('exposes base validation error and showError once touched', () => {
    expect(resolve({ name: '   ', touched: true })).toEqual({
      trimmed: '',
      error: 'name_required',
      canSubmit: false,
      showError: true,
    });
  });

  it('uses duplicateError only for matching existing duplicates', () => {
    expect(resolve({
      duplicateCheck: { name: 'Groceries', exists: true },
      touched: true,
    }).error).toBe('name_duplicate');

    expect(resolve({
      duplicateCheck: { name: 'Groceries', exists: false },
      touched: true,
    }).error).toBeNull();
  });

  it('ignores stale duplicate checks and prefers base validation errors', () => {
    expect(resolve({
      duplicateCheck: { name: 'Old', exists: true },
      touched: true,
    }).error).toBeNull();

    expect(resolve({
      name: '',
      duplicateCheck: { name: '', exists: true },
      touched: true,
    }).error).toBe('name_required');
  });

  it('blocks submit for empty trimmed names or while submitting and hides untouched errors', () => {
    expect(resolve({ name: '  ' }).canSubmit).toBe(false);
    expect(resolve({ submitting: true }).canSubmit).toBe(false);
    expect(resolve({ name: '', touched: false }).showError).toBe(false);
  });
});
