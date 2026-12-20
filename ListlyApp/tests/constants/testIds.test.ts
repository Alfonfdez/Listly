import { describe, expect, it } from 'vitest';
import {
  APP_TEST_IDS,
  CALCULATOR_TEST_IDS,
  DETAIL_TEST_IDS,
  ITEM_FORM_TEST_IDS,
  MODAL_TEST_IDS,
  SELECTION_TEST_IDS,
  TILE_TEST_IDS,
} from '../../src/constants/testIds';
import { PHOTO_TEST_IDS } from '../../src/components/photos/testIds';

describe('component test IDs', () => {
  it('pins the app-level test IDs', () => {
    expect(APP_TEST_IDS).toEqual({
      screenShell: 'screen-shell',
      loadingIndicator: 'loading-indicator',
      loadingSpinner: 'loading-spinner',
      drawerVersion: 'drawer-version',
      viewerBackdrop: 'viewer-backdrop',
      settingsScroll: 'settings-scroll',
    });
  });

  it('pins the modal and calculator test IDs', () => {
    expect(MODAL_TEST_IDS).toEqual({
      card: 'modal-card',
      overlay: 'modal-overlay',
      headerRow: 'modal-header-row',
      headerBadge: 'modal-header-badge',
      headerTitle: 'modal-header-title',
      footerActions: 'modal-footer-actions',
      footerSpinner: 'modal-footer-spinner',
      collectionDeleteList: 'collection-delete-list',
    });
    expect(CALCULATOR_TEST_IDS).toEqual({
      keypad: 'calculator-keypad',
      expression: 'calc-expression',
      result: 'calc-result',
    });
  });

  it('pins the list detail test IDs', () => {
    expect(DETAIL_TEST_IDS).toEqual({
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
    });
  });

  it('pins the item-form, selection and tile test IDs', () => {
    expect(ITEM_FORM_TEST_IDS).toEqual({
      addItemBar: 'add-item-bar',
      addItemNumericFields: 'add-item-numeric-fields',
      itemFormNumericFields: 'item-form-numeric-fields',
      entityTimestamps: 'entity-timestamps',
      entityCreated: 'entity-created',
      entityUpdated: 'entity-updated',
      entityIconBadge: 'entity-icon-badge',
      photoSectionTileImage: 'photo-section-tile-image',
    });
    expect(SELECTION_TEST_IDS).toEqual({
      actions: 'selection-actions',
      chip: 'selection-chip',
      count: 'selection-count',
    });
    expect(TILE_TEST_IDS).toEqual({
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
    });
  });

  it('keeps all grouped IDs unique, kebab-case and disjoint from photo IDs', () => {
    const grouped = {
      ...APP_TEST_IDS,
      ...MODAL_TEST_IDS,
      ...CALCULATOR_TEST_IDS,
      ...DETAIL_TEST_IDS,
      ...ITEM_FORM_TEST_IDS,
      ...SELECTION_TEST_IDS,
      ...TILE_TEST_IDS,
    };
    const values = Object.values(grouped);
    const staticPhotoIds = [
      PHOTO_TEST_IDS.summary,
      PHOTO_TEST_IDS.backupTrack,
      PHOTO_TEST_IDS.backupFill,
      PHOTO_TEST_IDS.missingCard,
      PHOTO_TEST_IDS.missingToggle,
      PHOTO_TEST_IDS.removeMissing,
      PHOTO_TEST_IDS.list,
      PHOTO_TEST_IDS.standaloneCard,
    ];

    expect(new Set(values).size).toBe(values.length);
    for (const value of values) {
      expect(value).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(staticPhotoIds).not.toContain(value);
    }
  });
});
