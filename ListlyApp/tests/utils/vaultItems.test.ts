import { describe, expect, it } from 'vitest';
import {
  addVaultItem,
  releasedVaultPhotos,
  removeCompletedVaultItems,
  removeVaultItem,
  removeVaultItems,
  reorderVaultItems,
  setVaultAllChecked,
  toggleVaultItem,
  updateVaultItem,
} from '../../src/utils/vaultItems';
import type { UnlockedItems, VaultItemRecord } from '../../src/database/repositories/vaultRepo';

function record(id: number, overrides: Partial<VaultItemRecord> = {}): VaultItemRecord {
  return {
    id,
    list_id: 1,
    name: `item-${id}`,
    checked: 0,
    note: null,
    position: 0,
    created_at: 'created',
    updated_at: 'updated',
    pictures: null,
    amount_minor: null,
    quantity: 0,
    ...overrides,
  };
}

describe('vaultItems', () => {
  it('adds a row below the lowest id and above the highest position', () => {
    const current: UnlockedItems = [
      record(1, { position: 0 }),
      record(-3, { position: 4 }),
    ];
    const { items, item } = addVaultItem(current, 7, {
      name: 'new',
      note: 'note',
      pictures: 'data:image/png;base64,abc',
      amount_minor: 250,
      quantity: 2,
    }, 'stamp-1');

    expect(item).toEqual({
      id: -4,
      list_id: 7,
      name: 'new',
      checked: 0,
      note: 'note',
      pictures: 'data:image/png;base64,abc',
      position: 5,
      created_at: 'stamp-1',
      updated_at: 'stamp-1',
      amount_minor: 250,
      quantity: 2,
    });
    expect(items).toEqual([...current, item]);
  });

  it('starts an empty vault at -1/0 and continues below existing negative ids', () => {
    const empty = addVaultItem([], 1, {
      name: 'first',
      note: null,
      pictures: null,
      amount_minor: null,
      quantity: 0,
    }, 's1');
    expect(empty.item.id).toBe(-1);
    expect(empty.item.position).toBe(0);

    const next = addVaultItem([record(-2, { position: 2 })], 1, {
      name: 'next',
      note: null,
      pictures: null,
      amount_minor: null,
      quantity: 0,
    }, 's2');
    expect(next.item.id).toBe(-3);
    expect(next.item.position).toBe(3);
  });

  it('updates only the matching row and keeps its identity fields', () => {
    const first = record(1, { created_at: 'c1', updated_at: 'u1' });
    const second = record(2, { created_at: 'c2', updated_at: 'u2' });
    const updated = updateVaultItem(
      [first, second],
      2,
      { name: 'edited', checked: 1, updated_at: 'caller' },
      'stamp-2',
    );

    expect(updated[0]).toBe(first);
    expect(updated[1]).toEqual({
      ...second,
      name: 'edited',
      checked: 1,
      updated_at: 'stamp-2',
    });
    expect(updateVaultItem(updated, 99, { name: 'none' }, 'stamp-3')).toEqual(updated);
  });

  it('removes one or many ids and treats an empty list as a no-op', () => {
    const current = [record(1), record(2), record(3)];

    expect(removeVaultItem(current, 2).map(i => i.id)).toEqual([1, 3]);
    expect(removeVaultItems(current, [1, 3]).map(i => i.id)).toEqual([2]);
    expect(removeVaultItems(current, [])).toEqual(current);
  });

  it('toggles a matching row in both directions with a fresh stamp', () => {
    const checked = record(1, { checked: 1, updated_at: 'u1' });
    const unchecked = record(2, { checked: 0, updated_at: 'u2' });

    const flipped = toggleVaultItem([checked, unchecked], 2, 'stamp');
    expect(flipped[0]).toBe(checked);
    expect(flipped[1]).toEqual({ ...unchecked, checked: 1, updated_at: 'stamp' });

    const back = toggleVaultItem(flipped, 2, 'stamp-back');
    expect(back[1]).toEqual({ ...unchecked, checked: 0, updated_at: 'stamp-back' });
  });

  it('sets every row checked or unchecked with the same stamp', () => {
    const current = [record(1, { checked: 0 }), record(2, { checked: 1 })];
    const allChecked = setVaultAllChecked(current, true, 'on');
    expect(allChecked.map(i => i.checked)).toEqual([1, 1]);
    expect(allChecked.every(i => i.updated_at === 'on')).toBe(true);

    const noneChecked = setVaultAllChecked(allChecked, false, 'off');
    expect(noneChecked.map(i => i.checked)).toEqual([0, 0]);
    expect(noneChecked.every(i => i.updated_at === 'off')).toBe(true);
  });

  it('keeps only unchecked rows when removing completed items', () => {
    const current = [record(1, { checked: 1 }), record(2, { checked: 0 }), record(3, { checked: 1 })];
    expect(removeCompletedVaultItems(current).map(i => i.id)).toEqual([2]);
  });

  it('collects released app photo files from removed vault items', () => {
    const photoA = 'file:///item_photo_1700000000000_1.jpg';
    const photoB = 'file:///item_photo_1700000000001_2.jpg';
    const dataUri = 'data:image/png;base64,abc';
    const removed = [
      record(1, { pictures: JSON.stringify([photoA, photoB, dataUri]) }),
      record(2, { pictures: JSON.stringify([photoA]) }),
    ];

    expect(releasedVaultPhotos(removed, [record(3)])).toEqual([photoA, photoB]);
    expect(releasedVaultPhotos(removed, [record(3, { pictures: JSON.stringify([photoB]) })])).toEqual([photoA]);
    expect(releasedVaultPhotos([record(1, { pictures: JSON.stringify([dataUri]) })], [])).toEqual([]);
    expect(releasedVaultPhotos([], [record(1)])).toEqual([]);
  });

  it('reorders mentioned ids, skips unknown ids and appends the rest', () => {
    const current = [
      record(1, { position: 0, updated_at: 'u1' }),
      record(2, { position: 1, updated_at: 'u2' }),
      record(3, { position: 2, updated_at: 'u3' }),
    ];
    const reordered = reorderVaultItems(current, [3, 99, 1], 'stamp');

    expect(reordered.map(i => i.id)).toEqual([3, 1, 2]);
    expect(reordered.map(i => i.position)).toEqual([0, 2, 1]);
    expect(reordered[0]).toEqual({ ...current[2], position: 0, updated_at: 'stamp' });
    expect(reordered[1]).toEqual({ ...current[0], position: 2, updated_at: 'stamp' });
    expect(reordered[2]).toBe(current[1]);
  });

  it('does not mutate input arrays or row objects', () => {
    const current = [record(1, { position: 0 }), record(2, { position: 1 })];
    const snapshot = JSON.parse(JSON.stringify(current));

    addVaultItem(current, 1, {
      name: 'new',
      note: null,
      pictures: null,
      amount_minor: null,
      quantity: 0,
    }, 's');
    updateVaultItem(current, 1, { name: 'edited' }, 's');
    removeVaultItem(current, 1);
    removeVaultItems(current, [1, 2]);
    toggleVaultItem(current, 1, 's');
    setVaultAllChecked(current, true, 's');
    removeCompletedVaultItems(current);
    reorderVaultItems(current, [2, 1], 's');

    expect(current).toEqual(snapshot);
  });
});
