/** Stable domain error messages shared by repositories and utilities. */
export const DOMAIN_ERRORS = {
  lockedCopy: 'Cannot copy items from or into a locked list',
  selfMerge: 'Cannot merge a list into itself',
  vaultNotFound: 'vault not found',
  vaultPayloadInvalid: 'vault payload is not a list',
  vaultPhotosNotAllowed: 'locked lists cannot contain photos',
  nestedTransaction: 'Nested transaction detected; runExclusive serializes transactions',
  itemNameDuplicate: 'An item with this name already exists',
  photoEncode: 'Photo could not be encoded',
} as const;

/** Error key for a duplicate item name in the add/edit forms. */
export const ITEM_NAME_DUPLICATE = 'item_name_duplicate' as const;

/** Thrown when a write would duplicate an item name within the same list. */
export class DuplicateItemNameError extends Error {
  constructor() {
    super(DOMAIN_ERRORS.itemNameDuplicate);
    this.name = 'DuplicateItemNameError';
  }
}

export function invalidInsertRowMessage(table: string): string {
  return `Insert into ${table} did not return a valid row`;
}
