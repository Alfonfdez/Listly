import type { Item, ListWithCounts } from '../database/types';

export function searchTerms(query: string): string[] {
  return query.trim().toLowerCase().split(/\s+/).filter(Boolean);
}

export function matchesAllTerms(query: string, ...haystacks: string[]): boolean {
  return matchesTerms(searchTerms(query), ...haystacks);
}

function matchesTerms(terms: string[], ...haystacks: string[]): boolean {
  if (terms.length === 0) return true;
  return terms.every(term => haystacks.some(haystack => haystack.toLowerCase().includes(term)));
}

export function filterListsByQuery(
  lists: ListWithCounts[],
  itemNamesByListId: ReadonlyMap<number, string[]>,
  query: string,
): ListWithCounts[] {
  const terms = searchTerms(query);
  if (terms.length === 0) return lists;
  return lists.filter(list => {
    if (matchesTerms(terms, list.name)) return true;
    return matchesTerms(terms, ...(itemNamesByListId.get(list.id) ?? []));
  });
}

export function filterItemsByQuery(items: Item[], query: string): Item[] {
  const terms = searchTerms(query);
  if (terms.length === 0) return items;
  return items.filter(item => matchesTerms(terms, item.name, item.note ?? ''));
}

/** True when a non-empty search would omit this item from the list. */
export function searchHidesItem(query: string, item: Pick<Item, 'name' | 'note'>): boolean {
  return searchTerms(query).length > 0 && !matchesAllTerms(query, item.name, item.note ?? '');
}
