import { useCallback, useRef, useState } from 'react';
import { parseAmountInput, sanitizeAmountText, toDisplayAmount } from '../utils/numeric';
import { AMOUNT_FORMATS, type AmountFormat } from '../constants/types';

interface Options {
  amountFormat?: AmountFormat;
}

/** Amount input state with sanitization, display formatting and zero-on-focus behavior. */
export function useAmountInput({ amountFormat = AMOUNT_FORMATS.plain }: Options = {}) {
  const [amount, setAmount] = useState('');
  const amountBeforeFocus = useRef('');
  const amountTouched = useRef(false);

  const amountMinor = parseAmountInput(amount);
  const amountDisplay = toDisplayAmount(amount, amountFormat);

  const onAmountChange = useCallback((text: string) => {
    amountTouched.current = true;
    setAmount(sanitizeAmountText(text));
  }, []);

  const onAmountFocus = useCallback(() => {
    amountTouched.current = false;
    amountBeforeFocus.current = amount;
    if (parseAmountInput(amount) === 0) setAmount('');
  }, [amount]);

  const onAmountBlur = useCallback(() => {
    if (amountTouched.current) return;
    setAmount(current => {
      if (current === '' && amountBeforeFocus.current !== '') {
        return amountBeforeFocus.current;
      }
      return current;
    });
  }, []);

  const applyAmount = useCallback((next: string) => {
    setAmount(next);
    amountBeforeFocus.current = '';
    amountTouched.current = false;
  }, []);

  return {
    amount,
    amountDisplay,
    amountMinor,
    setAmount,
    onAmountChange,
    onAmountFocus,
    onAmountBlur,
    applyAmount,
  };
}
