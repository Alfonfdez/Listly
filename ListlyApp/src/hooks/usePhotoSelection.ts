import { useSelectionSet } from './useSelectionSet';

/**
 * Selection for the photo library. Keys are photo URIs; select-all always works
 * on the currently visible URIs so search/filter changes never select hidden
 * photos.
 */
export function usePhotoSelection() {
  return useSelectionSet<string>();
}
