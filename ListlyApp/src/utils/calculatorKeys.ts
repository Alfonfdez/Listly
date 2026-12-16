import { CALC_KEYS } from '../constants/types';
import { isCalcOperator } from './calculator';

export type CalcKeyBgTone = 'primary' | 'green' | 'red' | 'surface';
export type CalcKeyFgTone = 'white' | 'text';

export interface CalcKeyPresentation {
  label: string;
  background: CalcKeyBgTone;
  foreground: CalcKeyFgTone;
  isBackspace: boolean;
}

/** Label and color-role presentation for one calculator keypad key. */
export function calcKeyPresentation(
  key: string,
  decimalSeparator: string,
): CalcKeyPresentation {
  const isBackspace = key === CALC_KEYS.backspace;
  const label = key === CALC_KEYS.multiply
    ? '×'
    : key === CALC_KEYS.divide
      ? '÷'
      : key === CALC_KEYS.decimal
        ? decimalSeparator
        : key;
  const background: CalcKeyBgTone = isCalcOperator(key)
    ? 'primary'
    : key === CALC_KEYS.equals
      ? 'green'
      : key === CALC_KEYS.clear
        ? 'red'
        : 'surface';
  const foreground: CalcKeyFgTone = isCalcOperator(key)
    || key === CALC_KEYS.equals
    || key === CALC_KEYS.clear
    ? 'white'
    : 'text';

  return { label, background, foreground, isBackspace };
}

/** Equals is disabled until a valid expression exists. */
export function isCalcKeyDisabled(
  key: string,
  expression: string,
  hasError: boolean,
): boolean {
  return key === CALC_KEYS.equals && (!expression || hasError);
}
