import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { DatabaseHandle } from '../../src/database/types';
import { initSqlJsOnce, openDatabaseSync, resetMockDatabase } from './sqliteMock';

vi.mock('expo-sqlite', async () => {
  const mod = await import('./sqliteMock');
  return { openDatabaseSync: mod.openDatabaseSync };
});

await import('expo-sqlite');

const EXPECTED_COLUMNS: Record<string, string[]> = {
  lists: ['id', 'name', 'color', 'icon', 'created_at', 'position', 'pinned', 'kind', 'collection_id', 'currency', 'amount_format', 'updated_at'],
  collections: ['id', 'name', 'color', 'icon', 'created_at', 'position', 'pinned', 'updated_at'],
  items: ['id', 'list_id', 'name', 'checked', 'note', 'position', 'created_at', 'updated_at', 'pictures', 'amount_minor', 'quantity'],
  vaults: ['list_id', 'salt', 'kdf_iterations', 'kdf_digest', 'kdf_version', 'verifier', 'payload', 'updated_at'],
  config: ['key', 'value'],
};

describe('db drift', () => {
  beforeAll(async () => {
    await initSqlJsOnce();
  });

  async function getHandle(): Promise<DatabaseHandle> {
    vi.resetModules();
    resetMockDatabase();
    return openDatabaseSync('Listly.db') as DatabaseHandle;
  }

  async function columnNames(db: DatabaseHandle, table: string): Promise<string[]> {
    const rows = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${table});`);
    return rows.map(r => r.name);
  }

  it('real columns match the drift expectations', async () => {
    const db = await getHandle();
    await db.execAsync('PRAGMA foreign_keys = ON;');
    const { migrateDatabase } = await import('../../src/database/migrations');
    await migrateDatabase(db);
    for (const [table, expected] of Object.entries(EXPECTED_COLUMNS)) {
      expect(await columnNames(db, table)).toEqual(expected);
    }
  });

  it('zod schema keys match the migration columns', async () => {
    const db = await getHandle();
    const { migrateDatabase } = await import('../../src/database/migrations');
    await migrateDatabase(db);
    const { listSchema, itemSchema } = await import('../../src/database/schemas');

    expect(Object.keys(listSchema.shape)).toEqual(await columnNames(db, 'lists'));
    expect(Object.keys(itemSchema.shape)).toEqual(await columnNames(db, 'items'));
  });

  it('item insert helper and backup columns cover every item column', async () => {
    const { itemInsertValues } = await import('../../src/database/repositories/shared');
    const { itemSchema } = await import('../../src/database/schemas');
    const { BACKUP_INSERT_COLUMNS } = await import('../../src/database/backup');
    const expectedColumns = Object.keys(itemSchema.shape);

    expect([...BACKUP_INSERT_COLUMNS.items]).toEqual(expectedColumns);

    const full = itemInsertValues({
      id: 1,
      listId: 1,
      name: 'Item',
      checked: 0,
      note: null,
      pictures: null,
      position: 0,
      amountMinor: null,
      quantity: 0,
      createdAt: '2020-01-01 00:00:00',
      updatedAt: '2020-01-01 00:00:00',
    });
    expect(Object.keys(full).sort()).toEqual([...expectedColumns].sort());

    const minimal = itemInsertValues({ listId: 2, name: 'Minimal', position: 3 });
    expect(minimal).toMatchObject({
      list_id: 2,
      name: 'Minimal',
      checked: 0,
      note: null,
      position: 3,
      pictures: null,
      amount_minor: null,
      quantity: 0,
    });
    expect(minimal).not.toHaveProperty('id');
    expect(minimal).not.toHaveProperty('created_at');
    expect(minimal).not.toHaveProperty('updated_at');
  });

  it('backup insert columns match every table schema and real column order', async () => {
    const db = await getHandle();
    await db.execAsync('PRAGMA foreign_keys = ON;');
    const { migrateDatabase } = await import('../../src/database/migrations');
    await migrateDatabase(db);
    const { BACKUP_INSERT_COLUMNS } = await import('../../src/database/backup');
    const { collectionSchema, itemSchema, listSchema, vaultSchema } = await import('../../src/database/schemas');

    expect([...BACKUP_INSERT_COLUMNS.collections]).toEqual(Object.keys(collectionSchema.shape));
    expect([...BACKUP_INSERT_COLUMNS.lists]).toEqual(Object.keys(listSchema.shape));
    expect([...BACKUP_INSERT_COLUMNS.items]).toEqual(Object.keys(itemSchema.shape));
    expect([...BACKUP_INSERT_COLUMNS.vaults]).toEqual(Object.keys(vaultSchema.shape));
    expect([...BACKUP_INSERT_COLUMNS.config]).toEqual(['key', 'value']);

    for (const table of ['collections', 'lists', 'items', 'vaults', 'config'] as const) {
      expect([...BACKUP_INSERT_COLUMNS[table]]).toEqual(await columnNames(db, table));
    }
  });

  it('config goes through the db key map to snake_case keys', async () => {
    const { DB_KEY_MAP, toConfigRows } = await import('../../src/database/configDefaults');
    const { THEMES } = await import('../../src/constants/types');

    expect(Object.keys(DB_KEY_MAP).sort()).toEqual([
      'amount_format',
      'collection_detail_layout',
      'collections_layout',
      'currency',
      'edit_show_notes',
      'edit_show_notes_numeric',
      'edit_show_photos',
      'edit_show_photos_numeric',
      'home_collections_layout',
      'home_lists_layout',
      'language',
      'lists_layout',
      'show_notes',
      'show_notes_numeric',
      'show_photos',
      'show_photos_numeric',
      'text_size',
      'theme',
    ]);
    const rows = toConfigRows({ theme: THEMES.dark, textSize: 'large' });
    expect(rows).toContainEqual({ key: 'theme', value: THEMES.dark });
    expect(rows).toContainEqual({ key: 'text_size', value: 'large' });
  });

  it('initDatabase creates an empty database at the current version and stays idempotent', async () => {
    vi.resetModules();
    resetMockDatabase();
    const { initDatabase, SCHEMA_VERSION } = await import('../../src/database/database');
    await initDatabase();

    const handle = openDatabaseSync('Listly.db') as DatabaseHandle;
    const version = await handle.getFirstAsync<{ user_version: number }>('PRAGMA user_version;');
    expect(version?.user_version).toBe(SCHEMA_VERSION);
    const lists = await handle.getAllAsync('SELECT * FROM lists;');
    const items = await handle.getAllAsync('SELECT * FROM items;');
    expect(lists).toHaveLength(0);
    expect(items).toHaveLength(0);

    await initDatabase();
    expect(await handle.getAllAsync('SELECT * FROM lists;')).toHaveLength(0);
    expect(await handle.getAllAsync('SELECT * FROM items;')).toHaveLength(0);
  });
});
