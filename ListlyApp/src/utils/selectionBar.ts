import { SPACING } from '../constants/layout';

export const SELECTION_BAR_GAP = SPACING.sm;
export const SELECTION_BAR_TOP_MARGIN = SPACING.md;
const NARROW_WIDTH = 360;
const LARGE_TEXT_SCALE = 1.2;

/** Seeds the compact layout before the first layout pass (narrow screen or large text). */
export function initialCompactSelectionBar(width: number, fontScale: number): boolean {
  return width < NARROW_WIDTH || fontScale > LARGE_TEXT_SCALE;
}

/**
 * Whether the natural-width buttons no longer fit in the row. Widths are the
 * measured buttons; the row width excludes the bar's horizontal padding.
 */
export function selectionBarNeedsCompact(
  rowWidth: number,
  buttonWidths: readonly number[],
  gap = SELECTION_BAR_GAP,
): boolean {
  if (rowWidth <= 0) return false;
  const needed = buttonWidths.reduce((sum, width) => sum + width, 0)
    + gap * Math.max(0, buttonWidths.length - 1);
  return needed > rowWidth;
}
