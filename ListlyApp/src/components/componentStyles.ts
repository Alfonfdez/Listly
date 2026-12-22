import type { ColorPalette } from '../constants/themes';
import { SPACING } from '../constants/layout';

export { MEDIUM_BREAKPOINT, SPACING, WIDE_BREAKPOINT } from '../constants/layout';

export const CARD_BORDER_RADIUS = 12;
export const BUTTON_BORDER_RADIUS = 10;
export const MODAL_BORDER_RADIUS = 16;
export const SMALL_BORDER_RADIUS = 8;

/** Modal card widths, shared by every dialog. */
export const MODAL_SIZES = {
  narrow: 360,
  default: 380,
  wide: 400,
} as const;

/** Modal card padding presets. */
export const MODAL_PADDING = {
  compact: SPACING.lg,
  default: SPACING.xl,
  comfortable: SPACING.xxl,
} as const;

/** Space between the modal card and the screen edges. */
export const MODAL_OVERLAY_PADDING = {
  none: 0,
  compact: SPACING.xxl,
  default: SPACING.xxxl,
} as const;

/** Card height caps: the item form needs the taller one. */
export const MODAL_MAX_HEIGHT = {
  default: '70%',
  tall: '90%',
} as const;

export const FAB_SIZE = 56;
export const FAB_BOTTOM_OFFSET = 56;
/** Scroll padding so the last row clears the FAB (offset + size + gap). */
export const LIST_BOTTOM_FAB_PADDING = FAB_BOTTOM_OFFSET + FAB_SIZE + SPACING.lg;

export const OVERLAY_BG = 'rgba(0,0,0,0.6)';
export const VIEWER_BG = 'rgba(0,0,0,0.95)';
export const MODAL_SHADOW_COLOR = 'rgba(0,0,0,0.5)';
export const FAB_SHADOW_COLOR = 'rgba(0,0,0,0.3)';
export const MODAL_ELEVATION = 10;
export const MODAL_WEB_SHADOW = `0 8px 32px ${MODAL_SHADOW_COLOR}`;
export const FAB_ELEVATION = 6;
export const FAB_SHADOW_OFFSET = { width: 0, height: 3 } as const;
export const FAB_SHADOW_OPACITY = 0.3;
export const FAB_SHADOW_RADIUS = 4;
export const FAB_WEB_SHADOW = `0 3px 6px ${FAB_SHADOW_COLOR}`;

export const SURFACE_PADDING = SPACING.lg;
export const SURFACE_BOTTOM_PADDING = SPACING.xxxl;
export const MODAL_FOOTER_GAP = SPACING.md;
export const MODAL_FOOTER_TOP_MARGIN = SPACING.lg;
export const BUTTON_PADDING_VERTICAL = SPACING.md;
/** Shared box chrome for single-line inputs and picker triggers. */
export const FIELD_BOX = {
  borderWidth: 1,
  borderRadius: BUTTON_BORDER_RADIUS,
  paddingHorizontal: SPACING.md,
  paddingVertical: SPACING.smMid,
} as const;

export const ICON_BUTTON_PADDING = SPACING.xsMid;
export const PRESSED_OPACITY = 0.7;
export const DISABLED_OPACITY = 0.5;
export const SUBTLE_PRESSED_OPACITY = 0.6;
export const PRESSED_STYLE = { opacity: PRESSED_OPACITY } as const;
export const DISABLED_STYLE = { opacity: DISABLED_OPACITY } as const;
export const SUBTLE_PRESSED_STYLE = { opacity: SUBTLE_PRESSED_OPACITY } as const;

/** Full-width column used when large text or narrow width stacks controls. */
export const STACKED_COLUMN = {
  flexDirection: 'column',
  alignItems: 'stretch',
} as const;

/** A fixed-basis control that fills the row once stacked. */
export const STACKED_CONTROL = {
  flex: 0,
  alignSelf: 'stretch',
} as const;

/** Shared row chrome for modal option buttons. */
export const MODAL_OPTION_ROW = {
  flexDirection: 'row',
  alignItems: 'center',
  gap: SPACING.md,
  padding: SPACING.md,
} as const;

export const HIT_SLOP = 8;
export const HIT_SLOP_SMALL = 4;
/** Extra hit area around a small inline icon button (form label triggers). */
export const HIT_SLOP_LARGE = 12;

/** Pill/circle radius used by chips and badges. */
export const PILL_RADIUS = 999;
/** Shared minimum tap target (44px per the design system). */
export const MIN_TAP_TARGET = 44;
/** Square icon-only destructive trigger in a modal footer. */
export const DANGER_BUTTON_SIZE = 46;
/** 64px empty/error illustration icon. */
export const EMPTY_ICON_SIZE = 64;
/** Quick/custom colour swatch diameter. */
export const COLOR_SWATCH_SIZE = 36;
/** Circular entity badge in the detail header/title row. */
export const DETAIL_ICON_BADGE_SIZE = 44;
/** Circular icon badge in compact option rows. */
export const OPTION_ICON_BADGE_SIZE = 28;

export const ALPHA_TINT = 13;
export const ALPHA_SELECTED = 15;
export const ALPHA_TRACK = 20;
export const ALPHA_SUBTLE = 8;
export const ALPHA_PIN_HINT = 22;
/** Hairline around solid entity badges; keeps the circle visible on a matching page. */
export const ALPHA_HAIRLINE = 25;
/** Border of the neutral progress track. */
export const ALPHA_TRACK_BORDER = 40;

export const GRID_GAP = SPACING.md;
/** Horizontal/vertical inset of a screen's content area. */
export const SCREEN_PADDING = GRID_GAP;
/** Vertical gap between list-layout tiles. */
export const LIST_ROW_GAP = SPACING.smMid;
/** Top-right inset of a tile's corner overlay (type badge / selection chip). */
export const TILE_CORNER_INSET = SPACING.sm;

/** Border color for a form field: red when invalid, the theme border otherwise. */
export function fieldBorderColor(colors: Pick<ColorPalette, 'border' | 'red'>, invalid: boolean): string {
  return invalid ? colors.red : colors.border;
}

/**
 * Screen-background fill + normal (or error) border, shared by inputs and
 * secondary buttons that sit on a surface (composer, modals).
 */
export function fieldSurface(
  colors: Pick<ColorPalette, 'background' | 'border' | 'red'>,
  invalid = false,
): { backgroundColor: string; borderColor: string } {
  return { backgroundColor: colors.background, borderColor: fieldBorderColor(colors, invalid) };
}
