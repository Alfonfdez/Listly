import { describe, expect, it, vi } from 'vitest';
import { buildTileMoveActions, tileProgressSlotWidth } from '../../src/utils/entityTile';
import { TILE_PROGRESS_SLOT_WIDTH } from '../../src/constants/layout';
import { TEXT_SIZES } from '../../src/constants/types';
import { effectiveTextScale } from '../../src/utils/formatters';
import { en } from '../../src/i18n/en';

describe('entityTile', () => {
  it('returns no accessibility actions without move handlers', () => {
    expect(buildTileMoveActions({ labels: en })).toEqual([]);
    expect(buildTileMoveActions({ moveActions: {}, labels: en })).toEqual([]);
  });

  it('builds the up action alone with label and callback', () => {
    const up = vi.fn();
    const actions = buildTileMoveActions({ moveActions: { up }, labels: en });
    expect(actions).toEqual([
      { name: 'moveUp', label: en.list_move_up, run: up },
    ]);
    actions[0].run();
    expect(up).toHaveBeenCalledTimes(1);
  });

  it('builds the down action alone with label and callback', () => {
    const down = vi.fn();
    const actions = buildTileMoveActions({ moveActions: { down }, labels: en });
    expect(actions).toEqual([
      { name: 'moveDown', label: en.list_move_down, run: down },
    ]);
    actions[0].run();
    expect(down).toHaveBeenCalledTimes(1);
  });

  it('keeps up before down and wires both callbacks independently', () => {
    const up = vi.fn();
    const down = vi.fn();
    const actions = buildTileMoveActions({ moveActions: { up, down }, labels: en });
    expect(actions.map(action => action.name)).toEqual(['moveUp', 'moveDown']);
    expect(actions.map(action => action.label)).toEqual([en.list_move_up, en.list_move_down]);
    actions[0].run();
    actions[1].run();
    expect(up).toHaveBeenCalledTimes(1);
    expect(down).toHaveBeenCalledTimes(1);
  });

  it('scales the progress slot width by effective text scale', () => {
    const expected = (textSize: 'small' | 'medium' | 'large', fontScale: number) =>
      Math.ceil(TILE_PROGRESS_SLOT_WIDTH * effectiveTextScale(textSize, fontScale));

    expect(tileProgressSlotWidth(TEXT_SIZES.medium, 1)).toBe(expected('medium', 1));
    expect(tileProgressSlotWidth(TEXT_SIZES.medium, 1.6)).toBe(expected('medium', 1.6));
    expect(tileProgressSlotWidth(TEXT_SIZES.large, 1)).toBe(expected('large', 1));
    expect(tileProgressSlotWidth(TEXT_SIZES.small, 1.3)).toBe(expected('small', 1.3));
  });
});
