import { describe, expect, it } from 'vitest';
import { selectedOptionScrollOffset } from '../../src/utils/pickerScroll';

describe('selectedOptionScrollOffset', () => {
  it('returns null when the selected row is already fully visible', () => {
    expect(selectedOptionScrollOffset({
      rowY: 60,
      rowHeight: 50,
      viewportHeight: 300,
      contentHeight: 1000,
    })).toBeNull();
  });

  it('centers a selected row below the viewport', () => {
    expect(selectedOptionScrollOffset({
      rowY: 500,
      rowHeight: 50,
      viewportHeight: 300,
      contentHeight: 1000,
    })).toBe(375);
  });

  it('centers a selected row above the viewport after scrolling', () => {
    expect(selectedOptionScrollOffset({
      rowY: 300,
      rowHeight: 50,
      viewportHeight: 300,
      contentHeight: 1000,
      scrollTop: 500,
    })).toBe(175);
  });

  it('clamps the offset to the bottom of the content for the last row', () => {
    expect(selectedOptionScrollOffset({
      rowY: 950,
      rowHeight: 50,
      viewportHeight: 300,
      contentHeight: 1000,
    })).toBe(700);
  });

  it('returns null when the content fits or dimensions are unavailable', () => {
    expect(selectedOptionScrollOffset({
      rowY: 150,
      rowHeight: 50,
      viewportHeight: 300,
      contentHeight: 200,
    })).toBeNull();
    expect(selectedOptionScrollOffset({
      rowY: 150,
      rowHeight: 50,
      viewportHeight: 0,
      contentHeight: 1000,
    })).toBeNull();
  });
});
