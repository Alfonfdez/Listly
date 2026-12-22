// UI layout tokens: line counts, field heights and photo-section metrics.
// Behavioural constants (MAX_*, LIST_KINDS, timings) live in the constants
// modules re-exported by `types.ts`.

import { ICONS } from './icons';

// Responsive grid breakpoints for the lists/collections grid columns.
export const MEDIUM_BREAKPOINT = 600;
export const WIDE_BREAKPOINT = 900;

/** Shared spacing scale for gaps and padding (mid steps cover compact controls). */
export const SPACING = {
  xxs: 2,
  xs: 4,
  xsMid: 6,
  sm: 8,
  smMid: 10,
  md: 12,
  mdMid: 14,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

// Edit-item modal text areas: the name wraps and the note shows several lines,
// both with internal vertical scrolling. Heights derive from the scaled line
// height plus vertical padding (and border). The add composer reuses the same
// line height, so the names stay generic (`ITEM_FIELD_*`).
export const EDIT_ITEM_NAME_LINES = 3;
export const EDIT_ITEM_NOTE_LINES = 7;
export const ITEM_FIELD_LINE_HEIGHT = 20;
export const ITEM_FIELD_VERTICAL_PADDING = SPACING.xxl;

// Single-line field height shared by the add composer, the quantity stepper and
// the item modal's amount row.
export const FIELD_HEIGHT = 40;

// Quantity stepper geometry: a 44px value slot with 32px step buttons (24 compact).
export const QUANTITY_STEPPER_METRICS = {
  valueWidth: 44,
  valueHeight: 32,
  valueVerticalInset: 8,
  rowPadding: 4,
  compactRowPadding: 2,
  buttonSize: 32,
  compactButtonWidth: 24,
} as const;

// List/collection form name input: single-line and fixed, so pasted content can
// never grow the field.
export const FORM_INPUT_HEIGHT = 44;

// Copy-feedback line under the list header actions. The slot is always reserved
// so showing or clearing a message never moves the buttons.
export const FEEDBACK_LINE_HEIGHT = 16;

// Compact add bar (list detail): the note reserves 3 lines by default and hugs
// its top edge so typing starts at the top-left (8px inset, not the modal's 12).
export const ADD_ITEM_NOTE_LINES = 3;
export const ADD_ITEM_NOTE_VERTICAL_PADDING = SPACING.sm;

// Item list breathing room: the gap above the first row when the batch toolbar
// is hidden (keyboard open) and below the last row before the add bar.
export const ITEM_LIST_EDGE_GAP = SPACING.md;
// Vertical gap between the item grid rows.
export const ITEM_ROW_GAP = SPACING.sm;

// Numeric line totals render in a fixed slot so a long value never squeezes the
// amount/quantity fields. `LINE_TOTAL_SLOT_WIDTH` fits the grouped clamped
// maximum (`999.999,99` / `999,999.99`) at the total font sizes; the currency
// suffix width comes from `currencySuffixWidth()` in constants/currencies.
export const LINE_TOTAL_SLOT_WIDTH = 86;

// List-row metadata: the pin slot and progress slot form the top line, the
// numeric/type badge slots the bottom line. The progress slot is sized for a
// four-digit completed/total pair at the base label size; callers scale it with
// the app and OS font scales so counts and icons never move their neighbours.
export const TILE_PIN_SLOT_WIDTH = 18;
export const TILE_PROGRESS_SLOT_WIDTH = 60;
/** Compact numeric/type badge diameter and its tile slot. */
export const BADGE_SIZE = 22;
export const TILE_BADGE_SLOT_SIZE = BADGE_SIZE;
export const TILE_META_GAP = SPACING.xs;
export const TILE_META_ROW_GAP = SPACING.xxs;

// Photo section tiles: the edit modal uses the regular size, the inline add
// bar uses the compact one so the details area stays light.
export const PHOTO_METRICS = {
  regular: {
    size: 64,
    addIcon: ICONS.images,
    addIconSize: 22,
    removeBadgeSize: 20,
    removeIconSize: 12,
    badgeOffset: -5,
    titleFontSize: 15,
    titleMarginBottom: 10,
    rowGap: 10,
    bottomMargin: 0,
  },
  compact: {
    // 48px keeps the tile a full tap target while leaving height for the note.
    size: 48,
    addIcon: ICONS.images,
    addIconSize: 20,
    removeBadgeSize: 18,
    removeIconSize: 12,
    badgeOffset: -5,
    // Compact hides the "Photos" title; the values stay for a shared shape.
    titleFontSize: 13,
    titleMarginBottom: 6,
    rowGap: 6,
    // The add bar's own bottom padding is the only space below the tiles.
    bottomMargin: 0,
  },
} as const;

// Photo library cards: the thumbnail grid inside one item, the shared badge
// and the container card chrome (a collection band or the standalone lists).
const PHOTO_LIBRARY_TILE_SIZE = 56;

export const PHOTO_LIBRARY_METRICS = {
  cardRadius: 16,
  cardAccentWidth: 4,
  tileSize: PHOTO_LIBRARY_TILE_SIZE,
  tileRadius: 8,
  borderWidth: 1,
  selectedBorderWidth: 2,
  // The cell matches the tile so the shared caption wraps under the photo
  // instead of widening the cell and shifting the grid.
  cellWidth: PHOTO_LIBRARY_TILE_SIZE,
  cellGap: 4,
  rowGap: 8,
  rowGapBefore: 10,
  sizeLines: 2,
  sharedCaptionLines: 3,
  badgeSize: 18, // radius = badgeSize / 2
  badgeOffset: 3,
  badgePadding: 4,
  selectionChipSize: 20,
} as const;

// Photo library container chrome and section headers: page gutters, card
// padding, header rows, summary/missing cards.
export const PHOTO_CARD_METRICS = {
  page: {
    gutter: 16,
    headerTop: 12,
    listBottom: 24,
  },
  card: {
    marginTop: 16,
    paddingBottom: 6,
    itemPadding: 12,
    itemMargin: 8,
    standaloneMarginTop: 6,
  },
  header: {
    gap: 10,
    padding: 12,
    listPaddingTop: 10,
    listPaddingBottom: 4,
    sectionGap: 2,
    standaloneTop: 18,
    standaloneLetterSpacing: 0.6,
  },
  badge: {
    collection: 30,
    collectionIcon: 16,
    list: 24,
    listIcon: 14,
  },
  summary: {
    padding: 16,
    marginBottom: 16,
    barTop: 12,
    captionTop: 6,
    unlinkedTop: 8,
  },
  missing: {
    padding: 14,
    marginBottom: 16,
    gap: 10,
    headerGap: 10,
    textGap: 2,
    actionsGap: 8,
    buttonBasis: 140,
    buttonPaddingHorizontal: 10,
    buttonPaddingVertical: 8,
  },
  owners: {
    listMarginTop: 12,
    rowGap: 8,
    rowInnerGap: 10,
    textGap: 1,
    closeMarginTop: 14,
    closePaddingVertical: 10,
  },
} as const;
