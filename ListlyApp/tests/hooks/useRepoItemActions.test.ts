import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react-native';
import { useRepoItemActions } from '../../src/hooks/useRepoItemActions';
import type { ItemDraft } from '../../src/hooks/useItemStore';

const itemRepoMock = vi.hoisted(() => ({
  create: vi.fn(async (_data: Record<string, unknown>) => ({ id: 3 })),
  update: vi.fn(async () => {}),
  delete: vi.fn(async () => {}),
  deleteMany: vi.fn(async () => {}),
  toggle: vi.fn(async () => {}),
  reorder: vi.fn(async () => {}),
  setAllChecked: vi.fn(async () => {}),
  deleteCompleted: vi.fn(async () => {}),
}));

vi.mock('../../src/database', () => ({ itemRepo: itemRepoMock }));

const DRAFT: ItemDraft = {
  name: 'New',
  note: null,
  pictures: null,
  amount_minor: null,
  quantity: 0,
};

describe('useRepoItemActions', () => {
  beforeEach(() => {
    Object.values(itemRepoMock).forEach(fn => fn.mockClear());
  });

  it('adds through the repo, leaves the position to the write and refreshes', async () => {
    const refresh = vi.fn(async () => true);
    const created = { id: 3 };
    itemRepoMock.create.mockResolvedValueOnce(created);
    const { result } = await renderHook(() => useRepoItemActions({ listId: 10, refresh }));

    await expect(result.current.add(DRAFT)).resolves.toBe(created);

    expect(itemRepoMock.create).toHaveBeenCalledWith({
      list_id: 10,
      checked: 0,
      name: 'New',
      note: null,
      pictures: null,
      amount_minor: null,
      quantity: 0,
    });
    expect(itemRepoMock.create.mock.calls[0][0]).not.toHaveProperty('position');
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('keeps update/remove strict and propagates failures without refreshing', async () => {
    const refresh = vi.fn(async () => true);
    itemRepoMock.update.mockRejectedValueOnce(new Error('update failed'));
    itemRepoMock.delete.mockRejectedValueOnce(new Error('delete failed'));
    const { result } = await renderHook(() => useRepoItemActions({ listId: 10, refresh }));

    await expect(result.current.update(1, DRAFT)).rejects.toThrow('update failed');
    await expect(result.current.remove(1)).rejects.toThrow('delete failed');
    expect(refresh).not.toHaveBeenCalled();

    await result.current.update(1, { ...DRAFT, name: 'Edited' });
    await result.current.remove(1);
    expect(itemRepoMock.update).toHaveBeenLastCalledWith(1, expect.objectContaining({ name: 'Edited' }));
    expect(itemRepoMock.delete).toHaveBeenLastCalledWith(1);
    expect(refresh).toHaveBeenCalledTimes(2);
  });

  it('removes many without refreshing and dispatches toggle/reorder with refresh', async () => {
    const refresh = vi.fn(async () => true);
    const { result } = await renderHook(() => useRepoItemActions({ listId: 10, refresh }));

    await result.current.removeMany([1, 2]);
    expect(itemRepoMock.deleteMany).toHaveBeenCalledWith([1, 2]);
    expect(refresh).not.toHaveBeenCalled();

    await result.current.toggle(5);
    await result.current.reorder([3, 2, 1]);
    expect(itemRepoMock.toggle).toHaveBeenCalledWith(5);
    expect(itemRepoMock.reorder).toHaveBeenCalledWith(10, [3, 2, 1]);
    expect(refresh).toHaveBeenCalledTimes(2);
  });

  it('uses the matching error scopes and logs safe failures while still refreshing', async () => {
    const refresh = vi.fn(async () => true);
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    itemRepoMock.setAllChecked.mockRejectedValueOnce(new Error('true failed'));
    itemRepoMock.setAllChecked.mockRejectedValueOnce(new Error('false failed'));
    itemRepoMock.deleteCompleted.mockRejectedValueOnce(new Error('clear failed'));
    const { result } = await renderHook(() => useRepoItemActions({ listId: 10, refresh }));

    await expect(result.current.setAllChecked(true)).resolves.toBeUndefined();
    await expect(result.current.setAllChecked(false)).resolves.toBeUndefined();
    await expect(result.current.deleteCompleted()).resolves.toBeUndefined();

    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('complete all items'));
    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('uncomplete all items'));
    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('clear completed items'));
    expect(refresh).toHaveBeenCalledTimes(3);

    await result.current.setAllChecked(true);
    await result.current.deleteCompleted();
    expect(itemRepoMock.setAllChecked).toHaveBeenLastCalledWith(10, true);
    expect(itemRepoMock.deleteCompleted).toHaveBeenLastCalledWith(10);
    errorSpy.mockRestore();
  });

  it('uses updated list id and refresh after rerender', async () => {
    const firstRefresh = vi.fn(async () => true);
    const secondRefresh = vi.fn(async () => true);
    const { result, rerender } = await renderHook(
      (props: { listId: number; refresh: () => Promise<boolean> }) => useRepoItemActions(props),
      { initialProps: { listId: 10, refresh: firstRefresh } },
    );

    await result.current.add(DRAFT);
    expect(itemRepoMock.create).toHaveBeenLastCalledWith(expect.objectContaining({ list_id: 10 }));
    expect(firstRefresh).toHaveBeenCalledTimes(1);

    await rerender({ listId: 20, refresh: secondRefresh });
    await result.current.add(DRAFT);
    await result.current.toggle(4);
    await result.current.setAllChecked(true);
    await result.current.deleteCompleted();
    await result.current.reorder([4]);
    expect(itemRepoMock.create).toHaveBeenLastCalledWith(expect.objectContaining({ list_id: 20 }));
    expect(itemRepoMock.setAllChecked).toHaveBeenLastCalledWith(20, true);
    expect(itemRepoMock.deleteCompleted).toHaveBeenLastCalledWith(20);
    expect(itemRepoMock.reorder).toHaveBeenLastCalledWith(20, [4]);
    expect(firstRefresh).toHaveBeenCalledTimes(1);
    expect(secondRefresh).toHaveBeenCalledTimes(5);
  });
});
