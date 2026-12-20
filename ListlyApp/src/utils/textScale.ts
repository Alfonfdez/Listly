import type { TextSize } from '../constants/types';
import { STACKED_LAYOUT_FONT_SCALE, TEXT_SIZE_SCALE } from '../constants/typography';

export function scaleFontSize(size: number, textSize: TextSize): number {
  return Math.round(size * TEXT_SIZE_SCALE[textSize]);
}

const CONTROL_LINE_HEIGHT_RATIO = 1.25;
const CONTROL_VERTICAL_PADDING = 12;

function normalizedFontScale(fontScale: number): number {
  return Number.isFinite(fontScale) && fontScale > 0 ? fontScale : 1;
}

/** Effective text scale: app text-size multiplier times the OS font scale. */
export function effectiveTextScale(textSize: TextSize, fontScale: number): number {
  return TEXT_SIZE_SCALE[textSize] * normalizedFontScale(fontScale);
}

/** Whether an already-computed effective text scale should stack controls full-width. */
export function isStackedTextScale(scale: number): boolean {
  return scale > STACKED_LAYOUT_FONT_SCALE;
}

/** Whether controls should stack full-width above the large effective-scale threshold. */
export function usesStackedLayout(textSize: TextSize, fontScale: number): boolean {
  return isStackedTextScale(effectiveTextScale(textSize, fontScale));
}

/**
 * Minimum height for a single-line control whose text is scaled by both the
 * app text size and the OS font scale. Never shrinks below `minHeight`.
 */
export function scaledControlHeight(fontSize: number, fontScale: number, minHeight: number): number {
  const scale = normalizedFontScale(fontScale);
  return Math.max(
    minHeight,
    Math.ceil(fontSize * scale * CONTROL_LINE_HEIGHT_RATIO) + CONTROL_VERTICAL_PADDING,
  );
}
