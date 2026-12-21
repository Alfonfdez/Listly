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

/** How close to the bottom (px) still counts as "at the bottom". */
const AT_BOTTOM_THRESHOLD_PX = 24;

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
  if (viewportHeight <= 0 || contentHeight <= 0) return null;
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
