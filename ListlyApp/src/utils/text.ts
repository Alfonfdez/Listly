// Text normalization helpers shared by input components.

// Names are single-line: pasted line breaks/tabs (plus their indentation) would
// be stored and rendered as extra lines, so they collapse to a single space.
const LINE_BREAKS = /[ \t]*[\r\n\t\f\v\u2028\u2029]+[ \t]*/g;

/** Collapses tabs, line/paragraph separators and their indentation to one space. */
export function toSingleLine(value: string): string {
  return value.replace(LINE_BREAKS, ' ');
}
