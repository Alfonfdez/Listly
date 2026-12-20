import { DECIMALS, MINOR_UNITS } from './numeric';

export * from './calcExpression';

/** Expressions are evaluated with the canonical decimal separator. */
const CANONICAL_DECIMAL = '.';

/**
 * Seeds the calculator from a stored amount: empty for null/zero, otherwise the
 * canonical decimal string with the trailing `.00` / zeros trimmed
 * (`1250 -> "12.5"`, `1200 -> "12"`).
 */
export function amountToExpression(minor: number | null | undefined): string {
  if (minor === null || minor === undefined || minor <= 0) return '';
  return (minor / MINOR_UNITS)
    .toFixed(DECIMALS)
    .replace(/\.00$/, '')
    .replace(/(\.\d)0$/, '$1');
}

/** Renders the internal dot expression with the list's decimal separator. */
export function toDisplayExpression(expression: string, separator: string): string {
  return separator === CANONICAL_DECIMAL
    ? expression
    : expression.replace(/\./g, separator);
}

/** Converts a calculator result (major units) to stored minor units. */
export function resultToMinor(result: number): number {
  return Math.round(result * MINOR_UNITS);
}
