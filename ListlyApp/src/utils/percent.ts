export const PERCENT_MIN = 0;
export const PERCENT_MAX = 100;
export const PERCENT_DECIMALS = 2;

/** Clamp a percentage to the 0-100 display range. */
export function clampPercent(value: number): number {
  return Math.max(PERCENT_MIN, Math.min(PERCENT_MAX, value));
}
