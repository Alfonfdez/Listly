interface ListMetrics {
  offset: number;
  contentHeight: number;
  viewportHeight: number;
}

interface RevealInput extends ListMetrics {
  rowTop: number;
  rowHeight: number;
  /** Breathing room kept above/below the row, matching the list edges. */
  gap: number;
}

export interface RevealMeasurement {
  rowTop: number;
  rowHeight: number;
  contentHeight: number;
}

/** How close to the bottom (px) still counts as "at the bottom". */
const AT_BOTTOM_THRESHOLD_PX = 24;
const REVEAL_MEASUREMENT_TOLERANCE_PX = 1;

/**
 * True when a measured row has a real height and starts at or below the
 * content origin. Zero-sized measurements (row mounted before native layout)
 * and negative tops must not be used to compute a scroll target.
 */
export function isValidRevealMeasurement({
  rowTop,
  rowHeight,
  contentHeight,
}: RevealMeasurement): boolean {
  if (rowHeight <= 0 || contentHeight <= 0) return false;
  return rowTop >= -REVEAL_MEASUREMENT_TOLERANCE_PX;
}

/**
 * True when the list is scrolled to (or within `threshold` of) the bottom.
 * Used to keep the last rows above the keyboard when it opens.
 */
export function isListAtBottom({ offset, contentHeight, viewportHeight, threshold = AT_BOTTOM_THRESHOLD_PX }: ListMetrics & { threshold?: number }): boolean {
  if (contentHeight <= viewportHeight) return true;
  return offset + viewportHeight >= contentHeight - threshold;
}

/**
 * The scroll offset that brings a row into view with `gap` breathing room,
 * or `null` when it is already visible. Scrolls the minimum distance, so the
 * reveal works wherever the sort placed the new item.
 */
export function revealScrollTarget({
  rowTop,
  rowHeight,
  offset,
  contentHeight,
  viewportHeight,
  gap,
}: RevealInput): number | null {
  if (viewportHeight <= 0 || contentHeight <= 0 || rowHeight <= 0 || rowTop < 0) return null;
  const visibleTop = offset + gap;
  const visibleBottom = offset + viewportHeight - gap;
  const rowBottom = rowTop + rowHeight;
  if (rowTop >= visibleTop && rowBottom <= visibleBottom) return null;
  const target = rowTop < visibleTop ? rowTop - gap : rowBottom - viewportHeight + gap;
  // The cached content height can lag the just-added row (or predate a
  // keyboard/viewport resize); never clamp below the row's own bottom edge.
  const maxOffset = Math.max(0, Math.max(contentHeight, rowBottom + gap) - viewportHeight);
  return Math.min(Math.max(0, target), maxOffset);
}
