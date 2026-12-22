import { clampPercent, PERCENT_MAX } from './percent';

const HEX_COLOR_RE = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;
const HEX_RADIX = 16;
const HEX_PAIR_LENGTH = 2;
const SHORT_HEX_LENGTH = 3;
const RGB_MAX = 255;
const CHANNEL_OFFSETS = [0, HEX_PAIR_LENGTH, HEX_PAIR_LENGTH * 2] as const;

// WCAG relative-luminance and contrast constants.
const SRGB_LINEAR_THRESHOLD = 0.03928;
const SRGB_LINEAR_DIVISOR = 12.92;
const SRGB_GAMMA_OFFSET = 0.055;
const SRGB_GAMMA_SCALE = 1.055;
const SRGB_GAMMA = 2.4;
const LUMINANCE_RED = 0.2126;
const LUMINANCE_GREEN = 0.7152;
const LUMINANCE_BLUE = 0.0722;
const CONTRAST_OFFSET = 0.05;
const MIN_CONTRAST_RATIO = 3;
const CONTRAST_SEARCH_STEPS = 20;

export function isValidHexColor(color: string): boolean {
  return HEX_COLOR_RE.test(color);
}

function expandHex(color: string): string {
  const hex = color.slice(1);
  return hex.length === SHORT_HEX_LENGTH ? hex.split('').map(ch => ch + ch).join('') : hex;
}

function relativeLuminance(color: string): number {
  const channels = expandHex(color)
    .match(/../g)!
    .map(pair => parseInt(pair, HEX_RADIX) / RGB_MAX)
    .map(value => (value <= SRGB_LINEAR_THRESHOLD
      ? value / SRGB_LINEAR_DIVISOR
      : ((value + SRGB_GAMMA_OFFSET) / SRGB_GAMMA_SCALE) ** SRGB_GAMMA));
  return LUMINANCE_RED * channels[0]
    + LUMINANCE_GREEN * channels[1]
    + LUMINANCE_BLUE * channels[2];
}

/** WCAG contrast ratio between two hex colours. */
export function contrastRatio(a: string, b: string): number {
  const [lighter, darker] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (lighter + CONTRAST_OFFSET) / (darker + CONTRAST_OFFSET);
}

/** Ink that stays readable on a solid colour background (WCAG contrast). */
export const WHITE_INK = '#FFFFFF';
export const DARK_INK = '#0F172A';

export function contrastInk(background: string): string {
  if (!isValidHexColor(background)) return WHITE_INK;
  const white = contrastRatio(background, WHITE_INK);
  const dark = contrastRatio(background, DARK_INK);
  return dark >= white ? DARK_INK : WHITE_INK;
}

function mixHex(from: string, to: string, amount: number): string {
  const a = expandHex(from);
  const b = expandHex(to);
  const channel = (offset: number) => {
    const value = Math.round(
      parseInt(a.slice(offset, offset + HEX_PAIR_LENGTH), HEX_RADIX) * (1 - amount)
      + parseInt(b.slice(offset, offset + HEX_PAIR_LENGTH), HEX_RADIX) * amount,
    );
    return value.toString(HEX_RADIX).padStart(HEX_PAIR_LENGTH, '0');
  };
  return `#${CHANNEL_OFFSETS.map(channel).join('')}`.toUpperCase();
}

/**
 * Keeps a colour's hue but moves its lightness toward white or black until it
 * reaches `minRatio` against `background`. Used by data visuals (progress bars)
 * so an entity colour close to the surface stays visible; colours that already
 * contrast are returned unchanged.
 */
export function ensureContrast(color: string, background: string, minRatio = MIN_CONTRAST_RATIO): string {
  if (!isValidHexColor(color) || !isValidHexColor(background)) return color;
  if (contrastRatio(color, background) >= minRatio) return color;

  const target = contrastRatio(WHITE_INK, background) >= contrastRatio(DARK_INK, background)
    ? WHITE_INK
    : DARK_INK;
  for (let step = 1; step <= CONTRAST_SEARCH_STEPS; step += 1) {
    const mixed = mixHex(color, target, step / CONTRAST_SEARCH_STEPS);
    if (contrastRatio(mixed, background) >= minRatio) return mixed;
  }
  return target;
}

export function withAlpha(color: string, alphaPercent: number): string {
  if (!isValidHexColor(color)) return color;
  const clamped = clampPercent(alphaPercent);
  const alpha = Math.round((clamped / PERCENT_MAX) * RGB_MAX)
    .toString(HEX_RADIX)
    .padStart(HEX_PAIR_LENGTH, '0');
  return `#${expandHex(color)}${alpha}`;
}
