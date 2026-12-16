import { describe, expect, it, vi } from 'vitest';
import { buildBatchActions } from '../../src/utils/batchActions';
import { ICONS } from '../../src/constants/icons';
import { en } from '../../src/i18n/en';

describe('buildBatchActions', () => {
  it('returns complete, uncomplete and clear descriptors in order', () => {
    const actions = buildBatchActions({
      done: 1,
      total: 3,
      labels: en,
      onCompleteAll: vi.fn(),
      onUncompleteAll: vi.fn(),
      onClearCompleted: vi.fn(),
    });

    expect(actions.map(action => action.key)).toEqual(['complete', 'uncomplete', 'clear']);
    expect(actions.map(action => action.icon)).toEqual([
      ICONS.completeAll,
      ICONS.uncompleteAll,
      ICONS.clearCompleted,
    ]);
    expect(actions.map(action => action.label)).toEqual([
      en.item_complete_all,
      en.item_uncomplete_all,
      en.item_clear_completed,
    ]);
    expect(actions.map(action => action.accessibilityLabel)).toEqual([
      en.item_complete_all_a11y,
      en.item_uncomplete_all_a11y,
      en.item_clear_completed_a11y,
    ]);
    expect(actions.map(action => action.tone)).toEqual(['primary', 'primary', 'danger']);
  });

  it('enables all actions mid-progress and forwards presses', () => {
    const onCompleteAll = vi.fn();
    const onUncompleteAll = vi.fn();
    const onClearCompleted = vi.fn();
    const actions = buildBatchActions({
      done: 1,
      total: 3,
      labels: en,
      onCompleteAll,
      onUncompleteAll,
      onClearCompleted,
    });

    expect(actions.map(action => action.disabled)).toEqual([false, false, false]);
    actions.forEach(action => action.onPress());
    expect(onCompleteAll).toHaveBeenCalledTimes(1);
    expect(onUncompleteAll).toHaveBeenCalledTimes(1);
    expect(onClearCompleted).toHaveBeenCalledTimes(1);
  });

  it('disables only complete when every item is done', () => {
    const actions = buildBatchActions({
      done: 3,
      total: 3,
      labels: en,
      onCompleteAll: vi.fn(),
      onUncompleteAll: vi.fn(),
      onClearCompleted: vi.fn(),
    });
    expect(actions.map(action => action.disabled)).toEqual([true, false, false]);
  });

  it('disables uncomplete and clear when nothing is done', () => {
    const actions = buildBatchActions({
      done: 0,
      total: 3,
      labels: en,
      onCompleteAll: vi.fn(),
      onUncompleteAll: vi.fn(),
      onClearCompleted: vi.fn(),
    });
    expect(actions.map(action => action.disabled)).toEqual([false, true, true]);
  });

  it('disables all actions when the list is empty', () => {
    const actions = buildBatchActions({
      done: 0,
      total: 0,
      labels: en,
      onCompleteAll: vi.fn(),
      onUncompleteAll: vi.fn(),
      onClearCompleted: vi.fn(),
    });
    expect(actions.map(action => action.disabled)).toEqual([true, true, true]);
  });
});
