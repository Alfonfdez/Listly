const HEX_COLOR_RE = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

export function isValidHexColor(color: string): boolean {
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

/** WCAG contrast ratio between two hex colours. */
export function contrastRatio(a: string, b: string): number {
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

function mixHex(from: string, to: string, amount: number): string {
  const a = expandHex(from);
  const b = expandHex(to);
  const channel = (offset: number) => {
    const value = Math.round(
      parseInt(a.slice(offset, offset + 2), 16) * (1 - amount)
      + parseInt(b.slice(offset, offset + 2), 16) * amount,
    );
    return value.toString(16).padStart(2, '0');
  };
  return `#${channel(0)}${channel(2)}${channel(4)}`.toUpperCase();
}

/**
 * Keeps a colour's hue but moves its lightness toward white or black until it
 * reaches `minRatio` against `background`. Used by data visuals (progress bars)
 * so an entity colour close to the surface stays visible; colours that already
 * contrast are returned unchanged.
 */
export function ensureContrast(color: string, background: string, minRatio = 3): string {
  if (!isValidHexColor(color) || !isValidHexColor(background)) return color;
  if (contrastRatio(color, background) >= minRatio) return color;

  const target = contrastRatio(WHITE_INK, background) >= contrastRatio(DARK_INK, background)
    ? WHITE_INK
    : DARK_INK;
  for (let step = 1; step <= 20; step += 1) {
    const mixed = mixHex(color, target, step / 20);
    if (contrastRatio(mixed, background) >= minRatio) return mixed;
  }
  return target;
}

export function withAlpha(color: string, alphaPercent: number): string {
  if (!isValidHexColor(color)) return color;
  const clamped = Math.max(0, Math.min(100, alphaPercent));
  const alpha = Math.round((clamped / 100) * 255).toString(16).padStart(2, '0');
  return `#${expandHex(color)}${alpha}`;
}
