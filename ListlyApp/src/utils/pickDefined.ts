/**
 * Drops keys whose value is `undefined`, keeping `null`, `0`, `false` and `''`.
 * Repositories use it to build a Drizzle update without a chain of
 * `if (value !== undefined)` assignments.
 */
export function pickDefined<T extends object>(source: T): Partial<T> {
  const result: Partial<T> = {};
  for (const key of Object.keys(source) as (keyof T)[]) {
    if (source[key] !== undefined) result[key] = source[key];
  }
  return result;
}
