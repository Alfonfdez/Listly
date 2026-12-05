import { describe, expect, it } from 'vitest';
import { contrastInk, contrastRatio, DARK_INK, ensureContrast, WHITE_INK, withAlpha } from '../../src/utils/color';
import { darkColors, lightColors } from '../../src/constants/themes';

describe('withAlpha', () => {
  it('appends an 8-digit hex alpha to a 6-digit color', () => {
    expect(withAlpha('#22D3EE', 13)).toBe('#22D3EE21');
    expect(withAlpha('#22D3EE', 50)).toBe('#22D3EE80');
    expect(withAlpha('#FFFFFF', 100)).toBe('#FFFFFFff');
    expect(withAlpha('#000000', 0)).toBe('#00000000');
  });

  it('expands 3-digit hex before appending alpha', () => {
    expect(withAlpha('#fff', 50)).toBe('#ffffff80');
    expect(withAlpha('#F0A', 100)).toBe('#FF00AAff');
  });

  it('clamps percent out of range', () => {
    expect(withAlpha('#22D3EE', 130)).toBe('#22D3EEff');
    expect(withAlpha('#22D3EE', -5)).toBe('#22D3EE00');
  });

  it('returns non-hex colors unchanged', () => {
    expect(withAlpha('tomato', 13)).toBe('tomato');
    expect(withAlpha('rgba(0,0,0,0.1)', 13)).toBe('rgba(0,0,0,0.1)');
  });
});

describe('contrastInk', () => {
  it('uses dark ink on light quick colors', () => {
    for (const color of ['#22D3EE', '#F87171', '#34D399', '#FBBF24', '#F472B6', '#A3E635']) {
      expect(contrastInk(color)).toBe(DARK_INK);
    }
  });

  it('uses white ink on dark colors', () => {
    expect(contrastInk('#0F172A')).toBe(WHITE_INK);
    expect(contrastInk('#1E3A8A')).toBe(WHITE_INK);
  });

  it('expands 3-digit hex and falls back for invalid colors', () => {
    expect(contrastInk('#fff')).toBe(DARK_INK);
    expect(contrastInk('tomato')).toBe(WHITE_INK);
  });
});

describe('ensureContrast', () => {
  it('keeps colours that already contrast with the surface', () => {
    expect(ensureContrast('#22D3EE', darkColors.background)).toBe('#22D3EE');
    expect(ensureContrast('#F87171', darkColors.background)).toBe('#F87171');
  });

  it('lightens a colour that matches the dark surface', () => {
    const result = ensureContrast(darkColors.background, darkColors.background);

    expect(result).not.toBe(darkColors.background);
    expect(contrastRatio(result, darkColors.background)).toBeGreaterThanOrEqual(3);
    // The hue family survives: the result is lighter than the surface.
    expect(contrastRatio(result, WHITE_INK)).toBeLessThan(contrastRatio(darkColors.background, WHITE_INK));
  });

  it('darkens a light colour that is too close to the light surface', () => {
    const result = ensureContrast('#FDE047', lightColors.background);

    expect(result).not.toBe('#FDE047');
    expect(contrastRatio(result, lightColors.background)).toBeGreaterThanOrEqual(3);
  });

  it('returns invalid input unchanged', () => {
    expect(ensureContrast('tomato', '#FFFFFF')).toBe('tomato');
    expect(ensureContrast('#22D3EE', 'tomato')).toBe('#22D3EE');
  });
});
