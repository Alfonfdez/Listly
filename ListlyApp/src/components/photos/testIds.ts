/**
 * TestIDs of the photo library screen and its components.
 *
 * The screen tests keep their literals on purpose: they pin these values, so a
 * change here that drifts from the tests fails the suite instead of silently
 * mismatching.
 */
export const PHOTO_TEST_IDS = {
  summary: 'photos-summary',
  backupTrack: 'photos-backup-track',
  backupFill: 'photos-backup-fill',
  missingCard: 'photos-missing-card',
  missingToggle: 'photos-missing-toggle',
  removeMissing: 'photos-remove-missing',
  list: 'photos-list',
  standaloneCard: 'photos-card-standalone',
  collectionCard: (id: number) => `photos-collection-card-${id}`,
  collection: (id: number) => `photos-collection-${id}`,
  listGroup: (id: number) => `photos-list-${id}`,
  listHeader: (id: number) => `photos-list-header-${id}`,
  item: (id: number) => `photos-item-${id}`,
  cell: (itemId: number, index: number) => `photos-cell-${itemId}-${index}`,
  thumb: (itemId: number, index: number) => `photos-thumb-${itemId}-${index}`,
  owners: (itemId: number, index: number) => `photos-owners-${itemId}-${index}`,
} as const;
