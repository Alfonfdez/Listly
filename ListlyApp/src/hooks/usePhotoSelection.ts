import { useCallback, useState } from 'react';

/**
 * Selection for the photo library. Keys are photo URIs; select-all always works
 * on the currently visible URIs so search/filter changes never select hidden
 * photos.
 */
export function usePhotoSelection() {
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());

  const toggleSelectMode = useCallback(() => {
    setSelectMode(previous => {
      if (previous) setSelected(new Set());
      return !previous;
    });
  }, []);

  const toggle = useCallback((uri: string) => {
    setSelected(previous => {
      const next = new Set(previous);
      if (next.has(uri)) next.delete(uri);
      else next.add(uri);
      return next;
    });
  }, []);

  const allSelected = useCallback(
    (visible: readonly string[]) => visible.length > 0 && visible.every(uri => selected.has(uri)),
    [selected],
  );

  const toggleSelectAll = useCallback((visible: readonly string[]) => {
    setSelected(previous => (
      visible.length > 0 && visible.every(uri => previous.has(uri)) ? new Set() : new Set(visible)
    ));
  }, []);

  const reconcileSelection = useCallback((visible: readonly string[]) => {
    setSelected(previous => {
      if (previous.size === 0) return previous;
      const allowed = new Set(visible);
      const next = new Set<string>();
      for (const uri of previous) {
        if (allowed.has(uri)) next.add(uri);
      }
      return next.size === previous.size ? previous : next;
    });
  }, []);

  const exitSelectMode = useCallback(() => {
    setSelected(new Set());
    setSelectMode(false);
  }, []);

  return {
    selectMode,
    selectedIds: selected,
    toggleSelectMode,
    toggleItem: toggle,
    allSelected,
    toggleSelectAll,
    reconcileSelection,
    exitSelectMode,
  };
}
