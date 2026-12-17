import { describe, expect, it } from 'vitest';
import { applyCalculatorKey } from '../../src/utils/calculatorInput';
import { CALC_KEYS } from '../../src/constants/types';

function press(expression: string, key: string, justEvaluated = false) {
  return applyCalculatorKey(expression, key, justEvaluated);
}

describe('applyCalculatorKey', () => {
  it('appends digits, ignores leading operators except minus and replaces consecutive operators', () => {
    expect(press('', CALC_KEYS.add).expression).toBe('');
    expect(press('', CALC_KEYS.subtract).expression).toBe('-');
    expect(press('1', '2').expression).toBe('12');
    expect(press('12+', CALC_KEYS.multiply).expression).toBe('12*');
  });

  it('blocks a second decimal point in the current operand', () => {
    expect(press('1', CALC_KEYS.decimal).expression).toBe('1.');
    expect(press('1.', CALC_KEYS.decimal).expression).toBe('1.');
    expect(press('1.2', CALC_KEYS.decimal).expression).toBe('1.2');
    expect(press('1.2+', CALC_KEYS.decimal).expression).toBe('1.2+.');
  });

  it('evaluates valid expressions and keeps error state on invalid ones', () => {
    expect(press('1+2', CALC_KEYS.equals)).toEqual({
      expression: '3',
      hasError: false,
      justEvaluated: true,
    });
    expect(press('', CALC_KEYS.equals)).toEqual({
      expression: '',
      hasError: true,
      justEvaluated: false,
    });
    expect(press('1/0', CALC_KEYS.equals)).toEqual({
      expression: '1/0',
      hasError: true,
      justEvaluated: false,
    });
  });

  it('starts a fresh expression after evaluation for digits/decimal but continues for operators', () => {
    expect(press('3', '7', true).expression).toBe('7');
    expect(press('3', CALC_KEYS.decimal, true).expression).toBe('0.');
    expect(press('3', CALC_KEYS.add, true).expression).toBe('3+');
  });

  it('clears and backspaces resetting error and evaluated flags', () => {
    expect(press('12', CALC_KEYS.backspace)).toEqual({
      expression: '1',
      hasError: false,
      justEvaluated: false,
    });
    expect(press('1/0', CALC_KEYS.clear, true)).toEqual({
      expression: '',
      hasError: false,
      justEvaluated: false,
    });
  });
});
