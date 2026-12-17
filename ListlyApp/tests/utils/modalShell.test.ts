import { describe, expect, it } from 'vitest';
import { resolveModalShellLayout } from '../../src/utils/modalShell';

const BASE = {
  windowHeight: 800,
  maxHeight: 600 as number | `${number}%`,
  keyboardInset: 0,
  isAndroid: false,
  bottomInset: 24,
  overlayPadding: 32,
};

describe('resolveModalShellLayout', () => {
  it('bounds a numeric maxHeight by the available height minus overlay padding', () => {
    expect(resolveModalShellLayout({ ...BASE, maxHeight: 600 })).toEqual({
      keyboardLift: 0,
      requestedMaxHeight: 600,
      availableHeight: 800,
      boundedMaxHeight: Math.min(600, 800 - 64),
      overlayPaddingBottom: 32,
    });
  });

  it('converts a percentage maxHeight from the window height', () => {
    const layout = resolveModalShellLayout({ ...BASE, maxHeight: '70%', overlayPadding: 0 });
    expect(layout.requestedMaxHeight).toBe(Math.round(800 * 0.7));
    expect(layout.availableHeight).toBe(800);
    expect(layout.boundedMaxHeight).toBe(560);
  });

  it('lifts the card above the keyboard plus the Android navigation bar', () => {
    const layout = resolveModalShellLayout({
      ...BASE,
      maxHeight: '70%',
      keyboardInset: 300,
      isAndroid: true,
    });
    expect(layout.keyboardLift).toBe(324);
    expect(layout.availableHeight).toBe(476);
    expect(layout.overlayPaddingBottom).toBe(356);
    expect(layout.boundedMaxHeight).toBe(Math.min(560, 476 - 64));
  });

  it('never adds the bottom inset on non-Android or with no keyboard', () => {
    expect(resolveModalShellLayout({ ...BASE, keyboardInset: 300, isAndroid: false }).keyboardLift).toBe(300);
    expect(resolveModalShellLayout({ ...BASE, keyboardInset: 0, isAndroid: true }).keyboardLift).toBe(0);
    expect(resolveModalShellLayout({ ...BASE, keyboardInset: 0, isAndroid: true }).overlayPaddingBottom).toBe(32);
  });

  it('clamps available and bounded heights at zero for tiny windows', () => {
    const layout = resolveModalShellLayout({
      ...BASE,
      windowHeight: 100,
      maxHeight: '90%',
      keyboardInset: 200,
      isAndroid: true,
      overlayPadding: 32,
    });
    expect(layout.availableHeight).toBe(0);
    expect(layout.boundedMaxHeight).toBe(0);
  });
});
