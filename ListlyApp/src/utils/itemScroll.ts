interface ItemScrollState {
  sortActive: boolean;
  query: string;
}

/**
 * A new item is appended at the end, so it is only the last row in the manual,
 * unfiltered view. In a sorted or searched view it can appear anywhere, and
 * jumping to the end would hide it.
 */
export function shouldScrollToNewItem({ sortActive, query }: ItemScrollState): boolean {
  return !sortActive && query.trim() === '';
}
