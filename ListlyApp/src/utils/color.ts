const HEX_COLOR_RE = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

function isValidHexColor(color: string): boolean {
  return HEX_COLOR_RE.test(color);
}

function expandHex(color: string): string {
  const hex = color.slice(1);
  return hex.length === 3 ? hex.split('').map(ch => ch + ch).join('') : hex;
}

function relativeLuminance(color: string): number {
  const channels = expandHex(color)
    .match(/../g)!
    .map(pair => parseInt(pair, 16) / 255)
    .map(value => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(a: string, b: string): number {
  const [lighter, darker] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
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

export function withAlpha(color: string, alphaPercent: number): string {
  if (!isValidHexColor(color)) return color;
  const clamped = Math.max(0, Math.min(100, alphaPercent));
  const alpha = Math.round((clamped / 100) * 255).toString(16).padStart(2, '0');
  return color + alpha;
}
