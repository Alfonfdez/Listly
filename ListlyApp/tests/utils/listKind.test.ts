import { describe, expect, it } from 'vitest';
import { AMOUNT_FORMATS, LIST_KINDS } from '../../src/constants/types';
import { listKindOverrides } from '../../src/utils/listKind';

describe('listKindOverrides', () => {
  it('returns only kind for standard lists', () => {
    expect(
      listKindOverrides(LIST_KINDS.standard, 'currency_euro', AMOUNT_FORMATS.comma),
    ).toEqual({ kind: LIST_KINDS.standard });
  });

  it('includes currency and amount format overrides for numeric lists', () => {
    expect(
      listKindOverrides(LIST_KINDS.numeric, 'currency_euro', AMOUNT_FORMATS.comma),
    ).toEqual({
      kind: LIST_KINDS.numeric,
      currency: 'currency_euro',
      amount_format: AMOUNT_FORMATS.comma,
    });
    expect(
      listKindOverrides(LIST_KINDS.numeric, null, null),
    ).toEqual({
      kind: LIST_KINDS.numeric,
      currency: null,
      amount_format: null,
    });
  });
});
