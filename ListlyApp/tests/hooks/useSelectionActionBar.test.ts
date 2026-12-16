import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import type { LayoutChangeEvent } from 'react-native';
import { useSelectionActionBar } from '../../src/hooks/useSelectionActionBar';
import { resetStub, setConfig } from '../helpers/configStub';
import { resetFontScale, setFontScale } from '../helpers/dimensions';
import { TEXT_SIZES } from '../../src/constants/types';

function layout(width: number): LayoutChangeEvent {
  return { nativeEvent: { layout: { width } } } as unknown as LayoutChangeEvent;
}

describe('useSelectionActionBar', () => {
  beforeEach(() => {
    resetStub();
    resetFontScale();
  });

  afterEach(() => {
    resetFontScale();
  });

  it('starts natural and non-stacked at normal dimensions', async () => {
    const { result } = await renderHook(() => useSelectionActionBar({ buttonCount: 3 }));
    expect(result.current.compact).toBe(false);
    expect(result.current.stacked).toBe(false);
  });

  it('seeds compact and stacked at large text and high font scale', async () => {
    setConfig({ textSize: TEXT_SIZES.large });
    setFontScale(1.4);
    const { result } = await renderHook(() => useSelectionActionBar({ buttonCount: 3 }));
    expect(result.current.compact).toBe(true);
    expect(result.current.stacked).toBe(true);
  });

  it('keeps natural layout while the measured buttons fit', async () => {
    const { result } = await renderHook(() => useSelectionActionBar({ buttonCount: 3 }));
    await act(async () => {
      result.current.onRowLayout(layout(343));
      result.current.measure(0)(layout(96));
      result.current.measure(1)(layout(80));
      result.current.measure(2)(layout(88));
    });
    expect(result.current.compact).toBe(false);
  });

  it('switches to compact when the measured buttons overflow the row', async () => {
    const { result } = await renderHook(() => useSelectionActionBar({ buttonCount: 3 }));
    await act(async () => {
      result.current.onRowLayout(layout(343));
      result.current.measure(0)(layout(100));
      result.current.measure(1)(layout(160));
      result.current.measure(2)(layout(100));
    });
    expect(result.current.compact).toBe(true);
  });

  it('ignores incomplete measurements and a zero row width', async () => {
    const { result } = await renderHook(() => useSelectionActionBar({ buttonCount: 3 }));
    await act(async () => {
      result.current.onRowLayout(layout(343));
      result.current.measure(0)(layout(100));
      result.current.measure(1)(layout(160));
    });
    expect(result.current.compact).toBe(false);

    await act(async () => {
      result.current.onRowLayout(layout(0));
      result.current.measure(2)(layout(100));
    });
    expect(result.current.compact).toBe(false);
  });
});
