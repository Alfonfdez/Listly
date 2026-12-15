import { useAmountFormat } from './useAmountFormat';
import type { AmountFormatOptions } from '../utils/numeric';

/** Resolved per-list display format; falls back to the global config. */
export function useResolvedAmountFormat(
  override?: Required<AmountFormatOptions>,
): Required<AmountFormatOptions> {
  const globalFormat = useAmountFormat();
  return override ?? globalFormat;
}
