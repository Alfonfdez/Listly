import { useCallback, useEffect, useRef, useState } from 'react';
import { useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import { useStackedLayout } from './useStackedLayout';
import {
  initialCompactSelectionBar,
  selectionBarNeedsCompact,
} from '../utils/selectionBar';

interface Options {
  buttonCount: number;
}

/** Compact-layout measurement state for the selection action bar. */
export function useSelectionActionBar({ buttonCount }: Options) {
  const { width, fontScale } = useWindowDimensions();
  const stackedLayout = useStackedLayout();
  const [compact, setCompact] = useState(() => initialCompactSelectionBar(width, fontScale));
  const rowWidth = useRef(0);
  const buttonWidths = useRef<number[]>([]);

  useEffect(() => {
    rowWidth.current = 0;
    buttonWidths.current = [];
    setCompact(initialCompactSelectionBar(width, fontScale));
  }, [width, fontScale]);

  const checkFit = useCallback(() => {
    if (compact) return;
    const measured = buttonWidths.current.slice(0, buttonCount);
    if (measured.length < buttonCount || measured.some(value => !value)) return;
    if (selectionBarNeedsCompact(rowWidth.current, measured)) setCompact(true);
  }, [compact, buttonCount]);

  const measure = useCallback((index: number) => (event: LayoutChangeEvent) => {
    buttonWidths.current[index] = event.nativeEvent.layout.width;
    checkFit();
  }, [checkFit]);

  const onRowLayout = useCallback((event: LayoutChangeEvent) => {
    rowWidth.current = event.nativeEvent.layout.width;
    checkFit();
  }, [checkFit]);

  return {
    compact,
    stacked: compact && stackedLayout,
    measure,
    onRowLayout,
  };
}
