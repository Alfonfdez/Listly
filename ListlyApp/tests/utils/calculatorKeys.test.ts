import { describe, expect, it } from 'vitest';
import { calcKeyPresentation, isCalcKeyDisabled } from '../../src/utils/calculatorKeys';
import { CALC_KEYS } from '../../src/constants/types';

describe('calculatorKeys', () => {
  it('presents digits, operators and backspace', () => {
    expect(calcKeyPresentation('7', '.')).toMatchObject({
      label: '7',
      isBackspace: false,
    });
    expect(calcKeyPresentation(CALC_KEYS.multiply, '.').label).toBe('×');
    expect(calcKeyPresentation(CALC_KEYS.divide, '.').label).toBe('÷');
    expect(calcKeyPresentation(CALC_KEYS.backspace, '.').isBackspace).toBe(true);
  });

  it('uses the supplied decimal separator for the decimal key', () => {
    const dot = calcKeyPresentation(CALC_KEYS.decimal, '.');
    expect(dot.label).toBe('.');
    expect(dot.isBackspace).toBe(false);

    const comma = calcKeyPresentation(CALC_KEYS.decimal, ',');
    expect(comma.label).toBe(',');
    expect(comma.isBackspace).toBe(false);
  });

  it('assigns background color roles by key type', () => {
    expect(calcKeyPresentation(CALC_KEYS.add, '.').background).toBe('primary');
    expect(calcKeyPresentation(CALC_KEYS.subtract, '.').background).toBe('primary');
    expect(calcKeyPresentation(CALC_KEYS.equals, '.').background).toBe('green');
    expect(calcKeyPresentation(CALC_KEYS.clear, '.').background).toBe('red');
    expect(calcKeyPresentation(CALC_KEYS.backspace, '.').background).toBe('surface');
    expect(calcKeyPresentation('7', '.').background).toBe('surface');
  });

  it('assigns white text only to operators, equals and clear', () => {
    expect(calcKeyPresentation(CALC_KEYS.add, '.').foreground).toBe('white');
    expect(calcKeyPresentation(CALC_KEYS.equals, '.').foreground).toBe('white');
    expect(calcKeyPresentation(CALC_KEYS.clear, '.').foreground).toBe('white');
    expect(calcKeyPresentation('7', '.').foreground).toBe('text');
    expect(calcKeyPresentation(CALC_KEYS.backspace, '.').foreground).toBe('text');
  });

  it('disables only equals without a valid expression', () => {
    expect(isCalcKeyDisabled(CALC_KEYS.equals, '', false)).toBe(true);
    expect(isCalcKeyDisabled(CALC_KEYS.equals, '1+', true)).toBe(true);
    expect(isCalcKeyDisabled(CALC_KEYS.equals, '1+', false)).toBe(false);
    expect(isCalcKeyDisabled('7', '', false)).toBe(false);
    expect(isCalcKeyDisabled(CALC_KEYS.add, '', true)).toBe(false);
  });
});
