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
  /** Modal/header titles. */
  heading: 18,
} as const;
