/**
 * Drops selected keys that are no longer visible. Returns the same set
 * reference when nothing changes.
 */
export function reconcileSelectedIds<T>(
  previous: ReadonlySet<T>,
  visibleIds: readonly T[],
): ReadonlySet<T> {
  if (previous.size === 0) return previous;
  const allowed = new Set<T>(visibleIds);
  const next = new Set<T>();
  for (const id of previous) {
    if (allowed.has(id)) next.add(id);
  }
  return next.size === previous.size ? previous : next;
}
