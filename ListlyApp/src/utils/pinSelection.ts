import { ERROR_SCOPE, type ErrorScope } from './errors';
import { isOn, type Flag } from './flags';

export interface PinSelectionState {
  hasSelection: boolean;
  allPinned: boolean;
  nextPinned: boolean;
  scope: ErrorScope;
}

/** Pin/unpin decision and error scope for the current list/collection selection. */
export function resolvePinSelectionState(
  selectedLists: readonly { pinned: Flag }[],
  selectedCollections: readonly { pinned: Flag }[],
): PinSelectionState {
  const hasSelection = selectedLists.length + selectedCollections.length > 0;
  const allPinned = hasSelection
    && selectedLists.every(l => isOn(l.pinned))
    && selectedCollections.every(col => isOn(col.pinned));
  return {
    hasSelection,
    allPinned,
    nextPinned: !allPinned,
    scope: allPinned ? ERROR_SCOPE.unpinLists : ERROR_SCOPE.pinLists,
  };
}
