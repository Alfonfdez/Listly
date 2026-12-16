import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react-native';
import { useAddItemBarLayout } from '../../src/hooks/useAddItemBarLayout';
import { resetStub, setConfig } from '../helpers/configStub';
import { resetFontScale, setFontScale } from '../helpers/dimensions';
import { scaleFontSize, scaledControlHeight } from '../../src/utils/formatters';
import {
  ADD_ITEM_NOTE_LINES,
  ADD_ITEM_NOTE_VERTICAL_PADDING,
  FIELD_HEIGHT,
  ITEM_FIELD_LINE_HEIGHT,
} from '../../src/constants/layout';
import { TYPE_SCALE } from '../../src/constants/typography';
import { TEXT_SIZES } from '../../src/constants/types';

function expectedLayout(textSize: (typeof TEXT_SIZES)[keyof typeof TEXT_SIZES], fontScale: number) {
  const controlFontSize = scaleFontSize(TYPE_SCALE.control, textSize);
  const noteLineHeight = scaleFontSize(ITEM_FIELD_LINE_HEIGHT, textSize);
  return {
    controlHeight: scaledControlHeight(controlFontSize, fontScale, FIELD_HEIGHT),
    noteLineHeight,
    noteInputHeight: noteLineHeight * ADD_ITEM_NOTE_LINES
      + ADD_ITEM_NOTE_VERTICAL_PADDING * 2,
  };
}

describe('useAddItemBarLayout', () => {
  beforeEach(() => {
    resetStub();
    resetFontScale();
  });

  afterEach(() => {
    resetFontScale();
  });

  it('computes inline heights at medium text and normal scale', async () => {
    const { result } = await renderHook(() => useAddItemBarLayout());
    expect(result.current.stacked).toBe(false);
    expect(result.current).toMatchObject(expectedLayout(TEXT_SIZES.medium, 1));
  });

  it('stacks and scales heights at large app text', async () => {
    setConfig({ textSize: TEXT_SIZES.large });
    const { result } = await renderHook(() => useAddItemBarLayout());
    expect(result.current.stacked).toBe(true);
    expect(result.current).toMatchObject(expectedLayout(TEXT_SIZES.large, 1));
  });

  it('keeps small text inline with OS font scale affecting control height', async () => {
    setConfig({ textSize: TEXT_SIZES.small });
    setFontScale(1.3);
    const { result } = await renderHook(() => useAddItemBarLayout());
    expect(result.current.stacked).toBe(false);
    expect(result.current).toMatchObject(expectedLayout(TEXT_SIZES.small, 1.3));
  });

  it('stacks at high OS scale while note heights follow the app text size', async () => {
    setFontScale(1.6);
    const { result } = await renderHook(() => useAddItemBarLayout());
    expect(result.current.stacked).toBe(true);
    expect(result.current).toMatchObject(expectedLayout(TEXT_SIZES.medium, 1.6));
  });

  it('keeps control and note heights consistent at large app text', async () => {
    setConfig({ textSize: TEXT_SIZES.large });
    const { result } = await renderHook(() => useAddItemBarLayout());
    const expected = expectedLayout(TEXT_SIZES.large, 1);
    expect(result.current.controlHeight).toBe(expected.controlHeight);
    expect(result.current.noteLineHeight).toBe(expected.noteLineHeight);
    expect(result.current.noteInputHeight).toBe(expected.noteInputHeight);
  });
});
