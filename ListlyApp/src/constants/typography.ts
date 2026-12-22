import { TEXT_SIZES, type TextSize } from './types';

/**
 * Shared type scale. Every value is the raw size that `useFontSize()` then
 * scales with the user's text-size setting; components should pick a role
 * instead of writing the literal.
 */
export const TYPE_SCALE = {
  /** Version labels and size-example glyphs. */
  micro: 11,
  /** Counters, captions, metadata. */
  caption: 12,
  /** Secondary labels and hints. */
  label: 13,
  /** Card titles, messages, footer buttons. */
  body: 14,
  /** Inputs, list rows, primary controls. */
  control: 15,
  /** Prominent row text and options. */
  subtitle: 16,
  /** Stack header titles. */
  headerTitle: 17,
  /** Modal/header titles. */
  heading: 18,
  /** Drawer app title. */
  drawerTitle: 24,
} as const;

/** Shared font-weight roles for all text styles. */
export const FONT_WEIGHT = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

/** Font-size multipliers for each configured text size. */
export const TEXT_SIZE_SCALE: Record<TextSize, number> = {
  [TEXT_SIZES.small]: 0.85,
  [TEXT_SIZES.medium]: 1.0,
  [TEXT_SIZES.large]: 1.15,
};

/** Effective scale (app text × OS font scale) above which controls stack full-width. */
export const STACKED_LAYOUT_FONT_SCALE = 1.5;

/** Line-height multiplier shared by scaled control heights and tile names. */
export const LINE_HEIGHT_RATIO = 1.25;
