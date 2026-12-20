/** Stable component test IDs. Screen tests keep literal strings as the contract. */
export const APP_TEST_IDS = {
  screenShell: 'screen-shell',
  loadingIndicator: 'loading-indicator',
  loadingSpinner: 'loading-spinner',
  drawerVersion: 'drawer-version',
  viewerBackdrop: 'viewer-backdrop',
  settingsScroll: 'settings-scroll',
} as const;

export const MODAL_TEST_IDS = {
  card: 'modal-card',
  overlay: 'modal-overlay',
  headerRow: 'modal-header-row',
  headerBadge: 'modal-header-badge',
  headerTitle: 'modal-header-title',
  footerActions: 'modal-footer-actions',
  footerSpinner: 'modal-footer-spinner',
  collectionDeleteList: 'collection-delete-list',
} as const;

export const CALCULATOR_TEST_IDS = {
  keypad: 'calculator-keypad',
  expression: 'calc-expression',
  result: 'calc-result',
} as const;

export const DETAIL_TEST_IDS = {
  listBody: 'list-body',
  listSticky: 'list-sticky',
  listHeaderSurface: 'list-header-surface',
  listBatchArea: 'list-batch-area',
  listsScroll: 'lists-scroll',
  itemList: 'item-list',
  selectAllRow: 'select-all-row',
  sortChip: 'sort-chip',
  headerActionsRow: 'header-actions-row',
  headerCountRow: 'header-count-row',
  headerFeedback: 'header-feedback',
  valueBarSlot: 'value-bar-slot',
} as const;

export const ITEM_FORM_TEST_IDS = {
  addItemBar: 'add-item-bar',
  addItemNumericFields: 'add-item-numeric-fields',
  itemFormNumericFields: 'item-form-numeric-fields',
  entityTimestamps: 'entity-timestamps',
  entityCreated: 'entity-created',
  entityUpdated: 'entity-updated',
  entityIconBadge: 'entity-icon-badge',
  photoSectionTileImage: 'photo-section-tile-image',
} as const;

export const SELECTION_TEST_IDS = {
  actions: 'selection-actions',
  chip: 'selection-chip',
  count: 'selection-count',
} as const;

export const TILE_TEST_IDS = {
  name: 'tile-name',
  progress: 'tile-progress',
  lock: 'tile-lock',
  meta: 'tile-meta',
  collection: 'tile-collection',
  collectionPill: 'tile-collection-pill',
  badgeCluster: 'tile-badge-cluster',
  numericSlot: 'tile-numeric-slot',
  pinSlot: 'tile-pin-slot',
  progressSlot: 'tile-progress-slot',
  typeSlot: 'tile-type-slot',
} as const;
