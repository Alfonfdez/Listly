import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  amountToExpression,
  evaluate,
} from '../utils/calculator';
import { applyCalculatorKey } from '../utils/calculatorInput';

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
    const next = applyCalculatorKey(expressionRef.current, key, justEvaluated.current);
    expressionRef.current = next.expression;
    setExpression(next.expression);
    setHasError(next.hasError);
    justEvaluated.current = next.justEvaluated;
  }, []);

  return {
    expression,
    hasError,
    liveResult,
    pressKey,
  };
}
