import {
  MAX_COLLECTION_NAME_LENGTH,
  MAX_ITEM_NAME_LENGTH,
  MAX_LIST_NAME_LENGTH,
} from '../constants/types';

type NameErrorCode = 'name_required' | 'name_max' | 'name_duplicate';

// Names are single-line: pasted line breaks/tabs (plus their indentation) would
// be stored and rendered as extra lines, so they collapse to a single space.
const LINE_BREAKS = /[ \t]*[\r\n\t\f\v\u2028\u2029]+[ \t]*/g;

/** Collapses tabs, line/paragraph separators and their indentation to one space. */
export function toSingleLine(value: string): string {
  return value.replace(LINE_BREAKS, ' ');
}

function validateName(
  value: string,
  maxLength: number,
  isDuplicate: (normalized: string) => boolean,
): NameErrorCode | null {
  const trimmed = value.trim();
  if (trimmed.length === 0) return 'name_required';
  if (trimmed.length > maxLength) return 'name_max';
  if (isDuplicate(trimmed.toLowerCase())) return 'name_duplicate';
  return null;
}

export type ItemNameError = `item_${NameErrorCode}`;
type ListNameError = `list_${NameErrorCode}`;
type CollectionNameError = `collection_${NameErrorCode}`;

export function validateItemName(
  value: string,
  existingNames: ReadonlySet<string>,
  maxLength = MAX_ITEM_NAME_LENGTH,
): ItemNameError | null {
  const code = validateName(value, maxLength, normalized => existingNames.has(normalized));
  return code ? (`item_${code}` as ItemNameError) : null;
}

export function validateListName(
  value: string,
  exists: boolean,
  maxLength = MAX_LIST_NAME_LENGTH,
): ListNameError | null {
  const code = validateName(value, maxLength, () => exists);
  return code ? (`list_${code}` as ListNameError) : null;
}

export function validateCollectionName(
  value: string,
  exists: boolean,
  maxLength = MAX_COLLECTION_NAME_LENGTH,
): CollectionNameError | null {
  const code = validateName(value, maxLength, () => exists);
  return code ? (`collection_${code}` as CollectionNameError) : null;
}

export function uniqueNormalizedNames(names: Iterable<string>): Set<string> {
  const normalized = new Set<string>();
  for (const name of names) {
    const trimmed = name.trim().toLowerCase();
    if (trimmed) normalized.add(trimmed);
  }
  return normalized;
}
