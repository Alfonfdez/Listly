import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { RefObject } from 'react';
import type { ScrollView } from 'react-native';
import { act, renderHook } from '@testing-library/react-native';
import { useItemFormFields } from '../../src/hooks/useItemFormFields';
import { resetStub, setConfig } from '../helpers/configStub';
import { resetFontScale, setFontScale } from '../helpers/dimensions';
import { scaleFontSize } from '../../src/utils/formatters';
import { en } from '../../src/i18n/en';
import {
  AMOUNT_FORMATS,
  KEYBOARD_SETTLE_MS,
  TEXT_SIZES,
} from '../../src/constants/types';
import {
  EDIT_ITEM_NAME_LINES,
  EDIT_ITEM_NOTE_LINES,
  ITEM_FIELD_LINE_HEIGHT,
  ITEM_FIELD_VERTICAL_PADDING,
} from '../../src/constants/layout';
import { CURRENCY_NONE } from '../../src/constants/currencies';
import type { AmountFormatOptions } from '../../src/utils/numeric';

const plainFormat: Required<AmountFormatOptions> = {
  currency: CURRENCY_NONE,
  amountFormat: AMOUNT_FORMATS.plain,
};

function makeRefs() {
  const scrollTo = vi.fn();
  const fieldsRef = { current: { scrollTo } } as unknown as RefObject<ScrollView | null>;
  const noteBlockY = { current: 40 } as RefObject<number>;
  return { scrollTo, fieldsRef, noteBlockY };
}

function makeOptions(overrides: {
  onAmountChange?: (text: string) => void;
  amountMinor?: number;
  format?: Required<AmountFormatOptions>;
} = {}) {
  const { fieldsRef, noteBlockY } = makeRefs();
  return {
    draft: {
      amountMinor: overrides.amountMinor ?? 0,
      onAmountChange: overrides.onAmountChange ?? vi.fn(),
    },
    format: overrides.format ?? plainFormat,
    fieldsRef,
    noteBlockY,
  };
}

describe('useItemFormFields', () => {
  beforeEach(() => {
    resetStub();
    resetFontScale();
  });

  afterEach(() => {
    resetFontScale();
    vi.useRealTimers();
  });

  it('computes inline layout, field heights and the plain total label', async () => {
    const options = makeOptions();
    const { result } = await renderHook(() => useItemFormFields(options));

    const lineHeight = scaleFontSize(ITEM_FIELD_LINE_HEIGHT, TEXT_SIZES.medium);
    expect(result.current.stacked).toBe(false);
    expect(result.current.wideTotal).toBe(false);
    expect(result.current.totalCurrency).toBe(CURRENCY_NONE);
    expect(result.current.totalLabel).toBe(en.item_line_total_label);
    expect(result.current.fieldLineHeight).toBe(lineHeight);
    expect(result.current.nameInputHeight).toBe(
      lineHeight * EDIT_ITEM_NAME_LINES + ITEM_FIELD_VERTICAL_PADDING,
    );
    expect(result.current.noteInputHeight).toBe(
      lineHeight * EDIT_ITEM_NOTE_LINES + ITEM_FIELD_VERTICAL_PADDING,
    );
    expect(result.current.calculator.modalProps.visible).toBe(false);
  });

  it('keeps short currency symbols and moves 3-letter codes into the label', async () => {
    const euro = await renderHook(() => useItemFormFields(makeOptions({
      format: { currency: 'currency_euro', amountFormat: AMOUNT_FORMATS.plain },
    })));
    expect(euro.result.current.totalCurrency).toBe('currency_euro');
    expect(euro.result.current.totalLabel).toBe(en.item_line_total_label);

    const chf = await renderHook(() => useItemFormFields(makeOptions({
      format: { currency: 'currency_chf', amountFormat: AMOUNT_FORMATS.plain },
    })));
    expect(chf.result.current.totalCurrency).toBe(CURRENCY_NONE);
    expect(chf.result.current.totalLabel).toBe(`${en.item_line_total_label} (CHF)`);
  });

  it('stacks at large text and uses the wide total row at high font scale', async () => {
    setConfig({ textSize: TEXT_SIZES.large });
    const large = await renderHook(() => useItemFormFields(makeOptions()));
    expect(large.result.current.stacked).toBe(true);
    expect(large.result.current.wideTotal).toBe(false);

    resetStub();
    setFontScale(1.6);
    const wide = await renderHook(() => useItemFormFields(makeOptions()));
    expect(wide.result.current.stacked).toBe(true);
    expect(wide.result.current.wideTotal).toBe(true);
  });

  it('opens, accepts and cancels the calculator against the draft amount', async () => {
    const onAmountChange = vi.fn();
    const options = makeOptions({ amountMinor: 500, onAmountChange });
    const { result } = await renderHook(() => useItemFormFields(options));

    await act(async () => {
      result.current.calculator.open();
    });
    expect(result.current.calculator.modalProps.visible).toBe(true);
    expect(result.current.calculator.modalProps.initialMinor).toBe(500);

    await act(async () => {
      result.current.calculator.modalProps.onAccept(250);
    });
    expect(result.current.calculator.modalProps.visible).toBe(false);
    expect(onAmountChange).toHaveBeenCalledWith('2.50');

    await act(async () => {
      result.current.calculator.open();
    });
    await act(async () => {
      result.current.calculator.modalProps.onCancel();
    });
    expect(result.current.calculator.modalProps.visible).toBe(false);
    expect(onAmountChange).toHaveBeenCalledTimes(1);
  });

  it('scrolls the focused note after settle and clamps negative offsets', async () => {
    vi.useFakeTimers();
    const { scrollTo, fieldsRef, noteBlockY } = makeRefs();
    const { result } = await renderHook(() => useItemFormFields({
      draft: { amountMinor: 0, onAmountChange: vi.fn() },
      format: plainFormat,
      fieldsRef,
      noteBlockY,
    }));

    await act(async () => {
      result.current.focusNote();
    });
    vi.advanceTimersByTime(KEYBOARD_SETTLE_MS - 1);
    expect(scrollTo).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(scrollTo).toHaveBeenCalledWith({ y: 32, animated: true });

    noteBlockY.current = 3;
    await act(async () => {
      result.current.focusNote();
    });
    vi.advanceTimersByTime(KEYBOARD_SETTLE_MS);
    expect(scrollTo).toHaveBeenLastCalledWith({ y: 0, animated: true });
  });

  it('clears the pending note scroll when unmounted', async () => {
    vi.useFakeTimers();
    const { scrollTo, fieldsRef, noteBlockY } = makeRefs();
    const { result, unmount } = await renderHook(() => useItemFormFields({
      draft: { amountMinor: 0, onAmountChange: vi.fn() },
      format: plainFormat,
      fieldsRef,
      noteBlockY,
    }));

    await act(async () => {
      result.current.focusNote();
    });
    await act(async () => {
      unmount();
    });
    vi.advanceTimersByTime(KEYBOARD_SETTLE_MS);

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('replaces a pending note scroll when focusNote is called again', async () => {
    vi.useFakeTimers();
    const { scrollTo, fieldsRef, noteBlockY } = makeRefs();
    const { result } = await renderHook(() => useItemFormFields({
      draft: { amountMinor: 0, onAmountChange: vi.fn() },
      format: plainFormat,
      fieldsRef,
      noteBlockY,
    }));

    await act(async () => {
      result.current.focusNote();
    });
    noteBlockY.current = 100;
    await act(async () => {
      result.current.focusNote();
    });
    vi.advanceTimersByTime(KEYBOARD_SETTLE_MS);

    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenCalledWith({ y: 92, animated: true });
  });
});
