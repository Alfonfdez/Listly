export interface MoveActions {
  up?: () => void;
  down?: () => void;
}

/** Builds the up/down accessibility reorder actions for a sortable item at `index`. */
export function moveActionsForIndex(
  index: number | undefined,
  count: number,
  enabled: boolean,
  onMove: (delta: -1 | 1) => void,
): MoveActions | undefined {
  if (!enabled || index === undefined) return undefined;
  return {
    up: index > 0 ? () => onMove(-1) : undefined,
    down: index < count - 1 ? () => onMove(1) : undefined,
  };
}
