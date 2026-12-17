import { describe, expect, it } from 'vitest';
import { resolvePinSelectionState } from '../../src/utils/pinSelection';
import { ERROR_SCOPE } from '../../src/utils/errors';

const PINNED = { pinned: 1 as const };
const UNPINNED = { pinned: 0 as const };

describe('resolvePinSelectionState', () => {
  it('reports no selection with next pin true', () => {
    expect(resolvePinSelectionState([], [])).toEqual({
      hasSelection: false,
      allPinned: false,
      nextPinned: true,
      scope: ERROR_SCOPE.pinLists,
    });
  });

  it('unpins when all selected lists are pinned', () => {
    expect(resolvePinSelectionState([PINNED, PINNED], [])).toEqual({
      hasSelection: true,
      allPinned: true,
      nextPinned: false,
      scope: ERROR_SCOPE.unpinLists,
    });
  });

  it('pins when at least one selected list is unpinned', () => {
    expect(resolvePinSelectionState([PINNED, UNPINNED], [])).toEqual({
      hasSelection: true,
      allPinned: false,
      nextPinned: true,
      scope: ERROR_SCOPE.pinLists,
    });
  });

  it('handles collection-only selections', () => {
    expect(resolvePinSelectionState([], [PINNED, PINNED])).toMatchObject({
      hasSelection: true,
      allPinned: true,
      nextPinned: false,
    });
    expect(resolvePinSelectionState([], [PINNED, UNPINNED])).toMatchObject({
      hasSelection: true,
      allPinned: false,
      nextPinned: true,
    });
  });

  it('requires both lists and collections to be pinned in mixed selections', () => {
    expect(resolvePinSelectionState([PINNED], [PINNED])).toMatchObject({
      allPinned: true,
      nextPinned: false,
      scope: ERROR_SCOPE.unpinLists,
    });
    expect(resolvePinSelectionState([PINNED], [UNPINNED])).toMatchObject({
      allPinned: false,
      nextPinned: true,
      scope: ERROR_SCOPE.pinLists,
    });
  });
});
