import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CALC_KEYS } from '../constants/types';
import {
  amountToExpression,
  currentOperand,
  evaluate,
  isCalcOperator,
} from '../utils/calculator';

interface Options {
  visible: boolean;
  initialMinor: number | null;
}

/** Expression editing and evaluation state for the calculator keypad. */
export function useCalculatorInput({ visible, initialMinor }: Options) {
  const [expression, setExpression] = useState('');
  const [hasError, setHasError] = useState(false);
  const justEvaluated = useRef(false);
  const expressionRef = useRef('');
  expressionRef.current = expression;

  useEffect(() => {
    if (!visible) return;
    setExpression(amountToExpression(initialMinor));
    setHasError(false);
    justEvaluated.current = false;
  }, [visible, initialMinor]);

  const evaluated = useMemo(() => evaluate(expression), [expression]);
  const liveResult = evaluated.error ? null : evaluated.result;

  const pressKey = useCallback((key: string) => {
    if (key === CALC_KEYS.clear) {
      setExpression('');
      setHasError(false);
      justEvaluated.current = false;
      return;
    }
    if (key === CALC_KEYS.backspace) {
      setExpression(previous => previous.slice(0, -1));
      setHasError(false);
      justEvaluated.current = false;
      return;
    }
    if (key === CALC_KEYS.equals) {
      const { result, error } = evaluate(expressionRef.current);
      setHasError(error);
      if (!error && result !== null) {
        setExpression(String(result));
        justEvaluated.current = true;
      } else {
        justEvaluated.current = false;
      }
      return;
    }

    const startsNew = justEvaluated.current && !isCalcOperator(key);
    setHasError(false);
    justEvaluated.current = false;
    setExpression(previous => {
      if (startsNew) return key === CALC_KEYS.decimal ? `0${key}` : key;
      const last = previous.slice(-1);
      if (isCalcOperator(key)) {
        if (!previous) return key === CALC_KEYS.subtract ? previous + key : previous;
        if (isCalcOperator(last)) return previous.slice(0, -1) + key;
      }
      if (key === CALC_KEYS.decimal) {
        const currentNumber = currentOperand(previous);
        if (currentNumber.includes(CALC_KEYS.decimal)) return previous;
      }
      return previous + key;
    });
  }, []);

  return {
    expression,
    hasError,
    liveResult,
    pressKey,
  };
}
