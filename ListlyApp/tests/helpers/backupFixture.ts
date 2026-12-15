import { BACKUP_FORMAT_VERSION, type BackupSnapshot } from '../../src/database/backupFormat';

export const LIST_ROW = {
  id: 1,
  name: 'Groceries',
  color: '#22D3EE',
  icon: 'cart-outline',
  collection_id: null,
  created_at: '2026-01-01 00:00:00',
  position: 0,
  pinned: 0 as const,
  kind: 'standard' as const,
  currency: null,
  amount_format: null,
};

export const ITEM_ROW = {
  id: 1,
  list_id: 1,
  name: 'Milk',
  checked: 0 as const,
  note: null,
  position: 0,
  created_at: '2026-01-01 00:00:00',
  updated_at: '2026-01-01 00:00:00',
  pictures: null,
  amount_minor: null,
  quantity: 0,
};

export function makeSnapshot(overrides: Partial<BackupSnapshot> = {}): BackupSnapshot {
  return {
    app: 'Listly',
    kind: 'backup',
    formatVersion: BACKUP_FORMAT_VERSION,
    exportedAt: '2026-01-01T00:00:00.000Z',
    schema: 7,
    data: {
      collections: [],
      lists: [LIST_ROW],
      items: [ITEM_ROW],
      vaults: [],
      config: [{ key: 'theme', value: 'dark' }],
      photos: {},
    },
    ...overrides,
  };
}
