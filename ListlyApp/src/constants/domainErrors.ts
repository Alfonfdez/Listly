/** Stable domain error messages shared by repositories and utilities. */
export const DOMAIN_ERRORS = {
  lockedCopy: 'Cannot copy items from or into a locked list',
  selfMerge: 'Cannot merge a list into itself',
  vaultNotFound: 'vault not found',
  vaultPayloadInvalid: 'vault payload is not a list',
  vaultPhotosNotAllowed: 'locked lists cannot contain photos',
  nestedTransaction: 'Nested transaction detected; runExclusive serializes transactions',
  photoEncode: 'Photo could not be encoded',
} as const;

export function invalidInsertRowMessage(table: string): string {
  return `Insert into ${table} did not return a valid row`;
}
