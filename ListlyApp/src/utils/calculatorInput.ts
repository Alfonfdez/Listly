import { CALC_KEYS } from '../constants/types';
import { currentOperand, evaluate, isCalcOperator } from './calculator';

export interface CalcKeyPressResult {
  expression: string;
  hasError: boolean;
  justEvaluated: boolean;
}

/** Next expression/flags after pressing one calculator keypad key. */
export function applyCalculatorKey(
  expression: string,
  key: string,
  justEvaluated: boolean,
): CalcKeyPressResult {
  if (key === CALC_KEYS.clear) {
    return { expression: '', hasError: false, justEvaluated: false };
  }
  if (key === CALC_KEYS.backspace) {
    return { expression: expression.slice(0, -1), hasError: false, justEvaluated: false };
  }
  if (key === CALC_KEYS.equals) {
    const { result, error } = evaluate(expression);
    if (!error && result !== null) {
      return { expression: String(result), hasError: false, justEvaluated: true };
    }
    return { expression, hasError: error, justEvaluated: false };
  }

  const startsNew = justEvaluated && !isCalcOperator(key);
  if (startsNew) {
    return {
      expression: key === CALC_KEYS.decimal ? `0${key}` : key,
      hasError: false,
      justEvaluated: false,
    };
  }

  const last = expression.slice(-1);
  if (isCalcOperator(key)) {
    if (!expression) {
      return {
        expression: key === CALC_KEYS.subtract ? expression + key : expression,
        hasError: false,
        justEvaluated: false,
      };
    }
    if (isCalcOperator(last)) {
      return {
        expression: expression.slice(0, -1) + key,
        hasError: false,
        justEvaluated: false,
      };
    }
  }
  if (key === CALC_KEYS.decimal && currentOperand(expression).includes(CALC_KEYS.decimal)) {
    return { expression, hasError: false, justEvaluated: false };
  }
  return { expression: expression + key, hasError: false, justEvaluated: false };
}
