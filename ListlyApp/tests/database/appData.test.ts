import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadAppData } from '../../src/database/repositories/appData';
import type { CollectionWithCounts, ListWithCounts } from '../../src/database/types';

const mocks = vi.hoisted(() => ({
  listWithCounts: vi.fn(),
  collectionWithCounts: vi.fn(),
  searchNames: vi.fn(),
  listAll: vi.fn(),
  listIds: vi.fn(),
}));

vi.mock('../../src/database/repositories/listRepo', () => ({
  listRepo: { withCounts: mocks.listWithCounts },
}));

vi.mock('../../src/database/repositories/collectionRepo', () => ({
  collectionRepo: { withCounts: mocks.collectionWithCounts },
}));

vi.mock('../../src/database/repositories/itemRepo', () => ({
  itemRepo: { searchNames: mocks.searchNames, listAll: mocks.listAll },
}));

vi.mock('../../src/database/repositories/vaultRepo', () => ({
  vaultRepo: { listIds: mocks.listIds },
}));

function list(id: number, name: string, collectionId: number | null): ListWithCounts {
  return {
    id,
    name,
    color: '#22D3EE',
    icon: 'cart-outline',
    collection_id: collectionId,
    created_at: 'x',
    position: id,
    pinned: 0,
    kind: 'standard',
    total: 3,
    completed: 1,
  };
}

function collection(id: number, name: string): CollectionWithCounts {
  return { id, name, color: '#A855F7', icon: 'albums-outline', created_at: 'x', position: id, pinned: 0, total: 3, completed: 1 };
}

describe('loadAppData', () => {
  const lists = [list(1, 'Groceries', null), list(2, 'Work', 10)];
  const collections = [collection(10, 'Home')];

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.listWithCounts.mockResolvedValue(lists);
    mocks.collectionWithCounts.mockResolvedValue(collections);
    mocks.searchNames.mockResolvedValue([
      { list_id: 1, name: 'Milk' },
      { list_id: 1, name: 'Coffee beans' },
      { list_id: 2, name: 'Report' },
    ]);
    mocks.listIds.mockResolvedValue([2]);
  });

  it('builds the sections, search names and locked ids', async () => {
    const data = await loadAppData();

    expect(data.lists).toEqual(lists);
    expect(data.collections).toEqual(collections);
    expect(data.baseLists.map(l => l.id)).toEqual([1]);
    expect(data.listsByCollectionId.get(10)?.map(l => l.id)).toEqual([2]);
    expect(data.itemNamesByListId.get(1)).toEqual(['Milk', 'Coffee beans']);
    expect(data.itemNamesByListId.get(2)).toEqual(['Report']);
    expect([...data.lockedListIds]).toEqual([2]);
  });

  it('never loads full item rows (photos) to build the app data', async () => {
    await loadAppData();

    expect(mocks.searchNames).toHaveBeenCalledTimes(1);
    expect(mocks.listAll).not.toHaveBeenCalled();
  });

  it('propagates a failed search read so the caller can keep its old data', async () => {
    mocks.searchNames.mockRejectedValue(new Error('boom'));

    await expect(loadAppData()).rejects.toThrow('boom');
  });
});
