import {
  CALC_KEYS,
  CALC_KEY_BG_TONES,
  CALC_KEY_FG_TONES,
  type CalcKeyBgTone,
  type CalcKeyFgTone,
} from '../constants/types';
import { isCalcOperator } from './calculator';

export type { CalcKeyBgTone, CalcKeyFgTone } from '../constants/types';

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
    ? CALC_KEY_BG_TONES.primary
    : key === CALC_KEYS.equals
      ? CALC_KEY_BG_TONES.green
      : key === CALC_KEYS.clear
        ? CALC_KEY_BG_TONES.red
        : CALC_KEY_BG_TONES.surface;
  const foreground: CalcKeyFgTone = isCalcOperator(key)
    || key === CALC_KEYS.equals
    || key === CALC_KEYS.clear
    ? CALC_KEY_FG_TONES.white
    : CALC_KEY_FG_TONES.text;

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
