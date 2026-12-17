import { describe, expect, it } from 'vitest';
import { resolveListDetailProgress } from '../../src/utils/listDetailProgress';
import { AMOUNT_FORMATS } from '../../src/constants/types';
import { CURRENCY_NONE } from '../../src/constants/currencies';
import { formatAmount, formatPercent2 } from '../../src/utils/numeric';
import type { AmountFormatOptions } from '../../src/utils/numeric';
import type { Item } from '../../src/database/types';

const PLAIN: Required<AmountFormatOptions> = {
  currency: CURRENCY_NONE,
  amountFormat: AMOUNT_FORMATS.plain,
};
const COMMA: Required<AmountFormatOptions> = {
  currency: CURRENCY_NONE,
  amountFormat: AMOUNT_FORMATS.comma,
};
const EURO_COMMA: Required<AmountFormatOptions> = {
  currency: 'currency_euro',
  amountFormat: AMOUNT_FORMATS.comma,
};

function item(overrides: Partial<Item> = {}): Item {
  return {
    id: 1,
    list_id: 1,
    name: 'Item',
    checked: 0,
    note: null,
    pictures: null,
    amount_minor: null,
    quantity: 1,
    position: 0,
    created_at: 'x',
    updated_at: 'x',
    ...overrides,
  };
}

describe('resolveListDetailProgress', () => {
  it('returns zero counts and no value progress for an empty standard list', () => {
    expect(resolveListDetailProgress([], false, PLAIN)).toEqual({
      done: 0,
      total: 0,
      pct: 0,
      countPercentText: '0.00',
      valueProgress: undefined,
    });
  });

  it('rounds standard count progress and omits value progress', () => {
    const progress = resolveListDetailProgress(
      [item({ checked: 1 }), item({ id: 2 }), item({ id: 3 })],
      false,
      PLAIN,
    );
    expect(progress).toEqual({
      done: 1,
      total: 3,
      pct: 33,
      countPercentText: '33.33',
      valueProgress: undefined,
    });
  });

  it('returns the numeric zero-state value progress for an empty list', () => {
    const progress = resolveListDetailProgress([], true, PLAIN);
    expect(progress.countPercentText).toBe('0.00');
    expect(progress.valueProgress).toEqual({
      percent: 0,
      percentText: '0.00',
      doneText: '0.00',
      totalText: '0.00',
    });
  });

  it('computes numeric mixed totals and comma-formatted value progress', () => {
    const progress = resolveListDetailProgress(
      [
        item({ checked: 1, amount_minor: 250, quantity: 2 }),
        item({ id: 2, checked: 0, amount_minor: 100, quantity: 1 }),
      ],
      true,
      COMMA,
    );

    expect(progress).toMatchObject({
      done: 1,
      total: 2,
      pct: 50,
      countPercentText: '50,00',
    });
    expect(progress.valueProgress?.percent).toBeCloseTo(83.3333333333, 5);
    expect(progress.valueProgress?.percentText).toBe('83,33');
    expect(progress.valueProgress?.doneText).toBe('5,00');
    expect(progress.valueProgress?.totalText).toBe('6,00');
  });

  it('forwards currency and count decimal formatting to value progress', () => {
    const progress = resolveListDetailProgress(
      [
        item({ checked: 1, amount_minor: 125, quantity: 1 }),
        item({ id: 2, checked: 0, amount_minor: 250, quantity: 1 }),
      ],
      true,
      EURO_COMMA,
    );

    expect(progress.countPercentText).toBe(formatPercent2(50, AMOUNT_FORMATS.comma));
    expect(progress.valueProgress?.percentText).toBe(
      formatPercent2((125 / 375) * 100, AMOUNT_FORMATS.comma),
    );
    expect(progress.valueProgress?.doneText).toBe(formatAmount(125, EURO_COMMA));
    expect(progress.valueProgress?.totalText).toBe(formatAmount(375, EURO_COMMA));
  });
});
