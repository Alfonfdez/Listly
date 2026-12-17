export function filterOptionsByQuery<T extends { label: string }>(
  options: T[],
  query: string,
  enabled = true,
): T[] {
  const needle = query.trim().toLowerCase();
  if (!enabled || !needle) return options;
  return options.filter(option => option.label.toLowerCase().includes(needle));
}
