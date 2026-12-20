import { describe, expect, it } from 'vitest';
import {
  effectiveTextScale,
  isStackedTextScale,
  scaleFontSize,
  scaledControlHeight,
  usesStackedLayout,
} from '../../src/utils/textScale';
import { TEXT_SIZES } from '../../src/constants/types';

describe('textScale', () => {
  it('scales font sizes by the app text size and rounds to the nearest integer', () => {
    expect(scaleFontSize(16, TEXT_SIZES.medium)).toBe(16);
    expect(scaleFontSize(16, TEXT_SIZES.small)).toBe(14);
    expect(scaleFontSize(20, TEXT_SIZES.small)).toBe(17);
    expect(scaleFontSize(16, TEXT_SIZES.large)).toBe(18);
    expect(scaleFontSize(17, TEXT_SIZES.large)).toBe(20);
  });

  it('multiplies app and OS scales and falls back to 1 for invalid OS scales', () => {
    expect(effectiveTextScale(TEXT_SIZES.medium, 1)).toBe(1);
    expect(effectiveTextScale(TEXT_SIZES.large, 1.5)).toBeCloseTo(1.725);
    expect(effectiveTextScale(TEXT_SIZES.small, 2)).toBeCloseTo(1.7);
    expect(effectiveTextScale(TEXT_SIZES.large, 0)).toBeCloseTo(1.15);
    expect(effectiveTextScale(TEXT_SIZES.medium, Number.NaN)).toBe(1);
  });

  it('stacks only above an effective scale of 1.5', () => {
    expect(isStackedTextScale(1.5)).toBe(false);
    expect(isStackedTextScale(1.51)).toBe(true);
    expect(isStackedTextScale(1)).toBe(false);
  });

  it('resolves stacked layout from text size and OS scale', () => {
    expect(usesStackedLayout(TEXT_SIZES.medium, 1)).toBe(false);
    expect(usesStackedLayout(TEXT_SIZES.large, 1)).toBe(false);
    expect(usesStackedLayout(TEXT_SIZES.large, 1.3)).toBe(false);
    expect(usesStackedLayout(TEXT_SIZES.large, 1.4)).toBe(true);
    expect(usesStackedLayout(TEXT_SIZES.medium, 1.6)).toBe(true);
  });

  it('keeps a minimum control height and grows it with the OS font scale', () => {
    expect(scaledControlHeight(15, 1, 40)).toBe(40);
    expect(scaledControlHeight(17, 1, 40)).toBe(40);
    expect(scaledControlHeight(17, 2, 40)).toBe(55);
    expect(scaledControlHeight(15, 2, 40)).toBe(50);
    expect(scaledControlHeight(15, 0, 40)).toBe(40);
    expect(scaledControlHeight(15, Number.NaN, 40)).toBe(40);
  });
});
