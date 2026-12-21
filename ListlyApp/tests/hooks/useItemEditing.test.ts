import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useItemEditing } from '../../src/hooks/useItemEditing';
import type { Item } from '../../src/database/types';

function item(): Item {
  return {
    id: 1,
    list_id: 10,
    name: 'Milk',
    checked: 0,
    note: null,
    position: 0,
    created_at: '2026-01-01 00:00:00',
    updated_at: '2026-01-01 00:00:00',
    pictures: null,
    amount_minor: null,
    quantity: 0,
  };
}

describe('useItemEditing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('closes the editor after a successful save', async () => {
    const update = vi.fn(async () => {});
    const remove = vi.fn(async () => {});
    const current = item();
    const { result } = await renderHook(() =>
      useItemEditing({ items: [current], update, remove }));

    await act(async () => {
      result.current.setEditing(current);
    });
    await act(async () => {
      await result.current.saveEdit('Bread', 'note', [], null, 2);
    });

    expect(update).toHaveBeenCalledWith(1, {
      name: 'Bread',
      note: 'note',
      pictures: null,
      amount_minor: null,
      quantity: 2,
    });
    expect(result.current.editing).toBeNull();
  });

  it('keeps the editor open when the save fails', async () => {
    const update = vi.fn(async () => {
      throw new Error('save failed');
    });
    const remove = vi.fn(async () => {});
    const current = item();
    const { result } = await renderHook(() =>
      useItemEditing({ items: [current], update, remove }));

    await act(async () => {
      result.current.setEditing(current);
    });

    await expect(result.current.saveEdit('Bread', null, [], null, 1))
      .rejects.toThrow('save failed');
    expect(result.current.editing).toEqual(current);
  });

  it('ignores a second same-tick delete', async () => {
    let finish!: () => void;
    const update = vi.fn(async () => {});
    const remove = vi.fn(() => new Promise<void>(resolve => {
      finish = resolve;
    }));
    const current = item();
    const { result } = await renderHook(() =>
      useItemEditing({ items: [current], update, remove }));

    await act(async () => {
      result.current.setEditing(current);
    });
    let first!: Promise<void>;
    await act(async () => {
      first = result.current.deleteItem();
      await result.current.deleteItem();
    });
    expect(remove).toHaveBeenCalledTimes(1);

    await act(async () => {
      finish();
      await first;
    });
    expect(result.current.editing).toBeNull();
  });

  it('keeps the editor open and logs when the delete fails', async () => {
    const update = vi.fn(async () => {});
    const remove = vi.fn(async () => {
      throw new Error('delete failed');
    });
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const current = item();
    const { result } = await renderHook(() =>
      useItemEditing({ items: [current], update, remove }));

    await act(async () => {
      result.current.setEditing(current);
    });
    await act(async () => {
      await result.current.deleteItem();
    });

    expect(errorSpy).toHaveBeenCalled();
    expect(result.current.editing).toEqual(current);
    errorSpy.mockRestore();
  });
});
