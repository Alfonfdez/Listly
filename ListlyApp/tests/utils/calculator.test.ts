import { describe, expect, it } from 'vitest';
import {
  amountToExpression,
  currentOperand,
  evaluate,
  isCalcOperator,
  resultToMinor,
  roundTo2,
  toDisplayExpression,
} from '../../src/utils/calculator';

describe('calculator evaluate', () => {
  it('follows operator precedence and left associativity', () => {
    expect(evaluate('2+3*4')).toEqual({ result: 14, error: false });
    expect(evaluate('2*3+4')).toEqual({ result: 10, error: false });
    expect(evaluate('10-4-3')).toEqual({ result: 3, error: false });
    expect(evaluate('8/2/2')).toEqual({ result: 2, error: false });
  });

  it('accepts dot or comma decimals and folds negative intermediates', () => {
    expect(evaluate('1.5+2.25')).toEqual({ result: 3.75, error: false });
    expect(evaluate('1,5+2,25')).toEqual({ result: 3.75, error: false });
    expect(evaluate('-5+10')).toEqual({ result: 5, error: false });
    expect(evaluate('2*-3')).toEqual({ result: null, error: true });
  });

  it('accepts zero and rounds to two decimals', () => {
    expect(evaluate('5-5')).toEqual({ result: 0, error: false });
    expect(evaluate('1.006+0')).toEqual({ result: 1.01, error: false });
    expect(roundTo2(1.005)).toBe(1);
  });

  it('rejects empty or incomplete expressions', () => {
    expect(evaluate('').error).toBe(true);
    expect(evaluate('2+').error).toBe(true);
    expect(evaluate('+2').error).toBe(true);
    expect(evaluate('2++3').error).toBe(true);
  });

  it('rejects division by zero, negatives and amounts above the maximum', () => {
    expect(evaluate('5/0').error).toBe(true);
    expect(evaluate('2-3').error).toBe(true);
    expect(evaluate('999999.99')).toEqual({ result: 999999.99, error: false });
    expect(evaluate('1000000').error).toBe(true);
    expect(evaluate('999999.99+1').error).toBe(true);
  });
});

describe('calculator helpers', () => {
  it('seeds a non-zero amount with trailing zeros trimmed', () => {
    expect(amountToExpression(1234)).toBe('12.34');
    expect(amountToExpression(1250)).toBe('12.5');
    expect(amountToExpression(1200)).toBe('12');
    expect(amountToExpression(0)).toBe('');
    expect(amountToExpression(null)).toBe('');
    expect(amountToExpression(undefined)).toBe('');
  });

  it('renders with the list decimal separator', () => {
    expect(toDisplayExpression('12.5+1', '.')).toBe('12.5+1');
    expect(toDisplayExpression('12.5+1', ',')).toBe('12,5+1');
  });

  it('converts a result to minor units', () => {
    expect(resultToMinor(12.34)).toBe(1234);
    expect(resultToMinor(0)).toBe(0);
  });

  it('exposes the operator set and the operand being typed', () => {
    expect(isCalcOperator('+')).toBe(true);
    expect(isCalcOperator('/')).toBe(true);
    expect(isCalcOperator('7')).toBe(false);
    expect(isCalcOperator('')).toBe(false);

    expect(currentOperand('12.5+3')).toBe('3');
    expect(currentOperand('12.5+')).toBe('');
    expect(currentOperand('12.5')).toBe('12.5');
    expect(currentOperand('')).toBe('');
  });
});
