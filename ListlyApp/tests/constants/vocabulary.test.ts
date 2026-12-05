import { describe, expect, it } from 'vitest';
import { QUICK_COLORS, QUICK_COLOR_LABELS } from '../../src/constants/listColors';
import { ICONS } from '../../src/constants/icons';
import {
  CONFIRM_ACTIONS,
  ENTITY_KINDS,
  ROUTES,
  TILE_LAYOUTS,
  VAULT_MODES,
} from '../../src/constants/types';

describe('shared vocabulary', () => {
  it('route constants match their screen names', () => {
    for (const [key, value] of Object.entries(ROUTES)) {
      expect(value).toBe(key);
    }
  });

  it('enum constants are keyed by their value', () => {
    for (const vocabulary of [ENTITY_KINDS, TILE_LAYOUTS, VAULT_MODES, CONFIRM_ACTIONS]) {
      for (const [key, value] of Object.entries(vocabulary)) {
        expect(value).toBe(key);
      }
    }
  });

  it('uses a non-empty icon name for every entry', () => {
    for (const [key, value] of Object.entries(ICONS)) {
      expect(value, key).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it('labels every quick colour', () => {
    expect(Object.keys(QUICK_COLOR_LABELS).sort()).toEqual([...QUICK_COLORS].sort());
    for (const colour of QUICK_COLORS) {
      expect(QUICK_COLOR_LABELS[colour]).toMatch(/^color_/);
    }
  });
});
