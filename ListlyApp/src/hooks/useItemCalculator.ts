import { useCallback, useState } from 'react';
import type { AmountFormat } from '../constants/types';
import { decimalSeparator, formatMinor } from '../utils/numeric';

interface Options {
  amountMinor: number | null;
  amountFormat: AmountFormat;
  onAmountChange: (text: string) => void;
}

/** Calculator modal state and accept/cancel wiring for an item amount field. */
export function useItemCalculator({ amountMinor, amountFormat, onAmountChange }: Options) {
  const [visible, setVisible] = useState(false);
  const open = useCallback(() => setVisible(true), []);
  const close = useCallback(() => setVisible(false), []);
  const accept = useCallback((minor: number) => {
    setVisible(false);
    onAmountChange(formatMinor(minor));
  }, [onAmountChange]);

  return {
    open,
    modalProps: {
      visible,
      initialMinor: amountMinor,
      decimalSeparator: decimalSeparator(amountFormat),
      onAccept: accept,
      onCancel: close,
    },
  };
}
