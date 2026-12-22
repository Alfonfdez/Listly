import { useCallback } from 'react';
import { useAmountFormat } from './useAmountFormat';
import { formatBytes } from '../utils/formatBytes';

/** Byte formatter bound to the configured decimal separator. */
export function useFormatBytes(): (bytes: number) => string {
  const { amountFormat } = useAmountFormat();
  return useCallback(
    (bytes: number) => formatBytes(bytes, amountFormat),
    [amountFormat],
  );
}
