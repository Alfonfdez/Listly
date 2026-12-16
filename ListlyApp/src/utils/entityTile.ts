import type { Translations } from '../i18n/en';
import type { TextSize } from '../constants/types';
import { TILE_PROGRESS_SLOT_WIDTH } from '../constants/layout';
import { effectiveTextScale } from './formatters';

export interface TileMoveAction {
  name: 'moveUp' | 'moveDown';
  label: string;
  run: () => void;
}

/** Accessibility reorder actions for a tile from its available move handlers. */
export function buildTileMoveActions({
  moveActions,
  labels,
}: {
  moveActions?: { up?: () => void; down?: () => void };
  labels: Pick<Translations, 'list_move_up' | 'list_move_down'>;
}): TileMoveAction[] {
  const actions: TileMoveAction[] = [];
  if (moveActions?.up) actions.push({ name: 'moveUp', label: labels.list_move_up, run: moveActions.up });
  if (moveActions?.down) actions.push({ name: 'moveDown', label: labels.list_move_down, run: moveActions.down });
  return actions;
}

/** Fixed progress-slot width scaled by app text size and OS font scale. */
export function tileProgressSlotWidth(textSize: TextSize, fontScale: number): number {
  return Math.ceil(TILE_PROGRESS_SLOT_WIDTH * effectiveTextScale(textSize, fontScale));
}
