export interface SelectedOptionScrollInput {
  rowY: number;
  rowHeight: number;
  viewportHeight: number;
  contentHeight: number;
  scrollTop?: number;
}

/**
 * Scroll offset that brings the selected option into view on open, or null
 * when it is already fully visible (or scrolling is not possible/needed).
 * The row is centered when it is outside the viewport and the result is
 * clamped to the scrollable content bounds.
 */
export function selectedOptionScrollOffset({
  rowY,
  rowHeight,
  viewportHeight,
  contentHeight,
  scrollTop = 0,
}: SelectedOptionScrollInput): number | null {
  if (viewportHeight <= 0 || rowHeight <= 0 || contentHeight <= 0) return null;
  if (rowY >= scrollTop && rowY + rowHeight <= scrollTop + viewportHeight) return null;

  const maxOffset = Math.max(0, contentHeight - viewportHeight);
  if (maxOffset === 0) return null;

  const centered = rowY - (viewportHeight - rowHeight) / 2;
  const offset = Math.max(0, Math.min(maxOffset, centered));
  return offset === scrollTop ? null : offset;
}
