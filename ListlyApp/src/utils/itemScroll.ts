interface ListMetrics {
  offset: number;
  contentHeight: number;
  viewportHeight: number;
}

export interface RevealMetrics {
  offset: number;
  contentHeight: number;
  viewportHeight: number;
}

type MeasureCallback = (x: number, y: number, width: number, height: number, pageX: number, pageY: number) => void;
type MeasureLayoutCallback = (x: number, y: number, width: number, height: number) => void;

export type MeasuredHandle = {
  measure?: (callback: MeasureCallback) => void;
  measureLayout?: (
    relativeTo: unknown,
    onSuccess: MeasureLayoutCallback,
    onFail?: () => void,
  ) => void;
};

export interface RevealMeasurementResult {
  rowTop: number;
  rowHeight: number;
}

export interface RevealFrame extends RevealMeasurementResult {
  metrics: RevealMetrics;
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
const REVEAL_STABLE_TOLERANCE_PX = 0.5;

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

/** True when two consecutive frames have a settled row and scroll metrics. */
export function sameRevealMeasurement(previous: RevealFrame | null, current: RevealFrame): boolean {
  if (previous === null) return false;
  return Math.abs(current.rowTop - previous.rowTop) <= REVEAL_STABLE_TOLERANCE_PX
    && Math.abs(current.rowHeight - previous.rowHeight) <= REVEAL_STABLE_TOLERANCE_PX
    && Math.abs(current.metrics.offset - previous.metrics.offset) <= REVEAL_STABLE_TOLERANCE_PX
    && Math.abs(current.metrics.contentHeight - previous.metrics.contentHeight) <= REVEAL_STABLE_TOLERANCE_PX
    && Math.abs(current.metrics.viewportHeight - previous.metrics.viewportHeight) <= REVEAL_STABLE_TOLERANCE_PX;
}

/**
 * Measures a row relative to the scroll content view. Prefers a single native
 * `measureLayout` call; otherwise validates paired page measurements by
 * re-measuring the content view around the row so an in-flight scroll cannot
 * corrupt the content-relative top.
 */
export function measureRevealRow(
  row: MeasuredHandle | undefined,
  inner: MeasuredHandle | null | undefined,
  onResult: (result: RevealMeasurementResult | null) => void,
): void {
  if (!inner) {
    onResult(null);
    return;
  }
  if (row?.measureLayout) {
    let settled = false;
    const onFail = () => {
      if (settled) return;
      settled = true;
      onResult(null);
    };
    try {
      row.measureLayout(
        inner,
        (_x, y, _width, height) => {
          if (settled) return;
          settled = true;
          onResult({ rowTop: y, rowHeight: height });
        },
        onFail,
      );
    } catch {
      onFail();
    }
    return;
  }
  const rowMeasure = row?.measure;
  const innerMeasure = inner.measure;
  if (!rowMeasure || !innerMeasure) {
    onResult(null);
    return;
  }
  innerMeasure((_ix, _iy, _iw, _ih, _ipx, innerBefore) => {
    rowMeasure((_x, _y, _width, height, _px, rowPageY) => {
      innerMeasure((_ix2, _iy2, _iw2, _ih2, _ipx2, innerAfter) => {
        if (Math.abs(innerAfter - innerBefore) > REVEAL_STABLE_TOLERANCE_PX) {
          onResult(null);
          return;
        }
        onResult({ rowTop: rowPageY - innerBefore, rowHeight: height });
      });
    });
  });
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
