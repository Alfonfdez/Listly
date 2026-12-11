export function toggleInSet<T>(set: ReadonlySet<T>, id: T): Set<T> {
  const next = new Set(set);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

/** True when `ids` is non-empty and every id is selected. */
export function allInSet<T>(set: ReadonlySet<T>, ids: readonly T[]): boolean {
  return ids.length > 0 && ids.every(id => set.has(id));
}

/** True when every id is selected; an empty list counts as selected. */
export function everyInSet<T>(set: ReadonlySet<T>, ids: readonly T[]): boolean {
  return ids.every(id => set.has(id));
}

/** Selects every id, or clears the selection when they are all selected. */
export function toggleSelectionSet<T>(set: ReadonlySet<T>, ids: readonly T[]): Set<T> {
  return allInSet(set, ids) ? new Set<T>() : new Set<T>(ids);
}
