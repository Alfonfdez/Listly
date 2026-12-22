import { useWindowDimensions } from 'react-native';
import { useFontSize } from './useFontSize';
import { useNumericLayout } from './useNumericLayout';
import {
  ADD_ITEM_NOTE_LINES,
  ADD_ITEM_NOTE_VERTICAL_PADDING,
  FIELD_HEIGHT,
  ITEM_FIELD_LINE_HEIGHT,
} from '../constants/layout';
import { NUMERIC_LAYOUTS } from '../constants/types';
import { TYPE_SCALE } from '../constants/typography';
import { scaledControlHeight } from '../utils/formatters';

/** Height and numeric stacking metrics for the inline add-item composer. */
export function useAddItemBarLayout() {
  const fs = useFontSize();
  const { fontScale } = useWindowDimensions();
  const stacked = useNumericLayout() !== NUMERIC_LAYOUTS.inline;
  const controlHeight = scaledControlHeight(fs(TYPE_SCALE.control), fontScale, FIELD_HEIGHT);
  const noteLineHeight = fs(ITEM_FIELD_LINE_HEIGHT);
  const noteInputHeight = noteLineHeight * ADD_ITEM_NOTE_LINES + ADD_ITEM_NOTE_VERTICAL_PADDING * 2;

  return {
    stacked,
    controlHeight,
    noteLineHeight,
    noteInputHeight,
  };
}
