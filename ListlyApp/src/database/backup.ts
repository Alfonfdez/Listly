import { collectionSchema, itemSchema, listSchema, vaultSchema } from './schemas';
import type { Collection, DatabaseBindValue, DatabaseHandle, Item, List, Vault } from './types';
import { runExclusive } from './transaction';
import { clearTables } from './wipe';
import {
  assertImportableBackup,
  BACKUP_APP,
  BACKUP_ERROR,
  BACKUP_FORMAT_VERSION,
  BACKUP_KIND,
  BACKUP_LIMITS,
  BackupValidationError,
  configRowSchema,
  LEGACY_MAX_QUANTITY,
  parseBackup,
  serializeBackup,
  type BackupLimits,
  type BackupSnapshot,
  type BackupValidationCode,
  type ConfigRow,
} from './backupFormat';

export {
  assertImportableBackup,
  BACKUP_APP,
  BACKUP_ERROR,
  BACKUP_FORMAT_VERSION,
  BACKUP_KIND,
  BACKUP_LIMITS,
  BackupValidationError,
  LEGACY_MAX_QUANTITY,
  parseBackup,
  serializeBackup,
};
export type { BackupLimits, BackupSnapshot, BackupValidationCode };

/**
 * Raw insert columns/placeholders derived from each schema order, which the
 * drift test pins to the real table columns. Adding a column to a schema
 * updates its backup INSERT without hand-editing the SQL column list.
 */
export const BACKUP_INSERT_COLUMNS = {
  collections: Object.keys(collectionSchema.shape) as (keyof Collection)[],
  lists: Object.keys(listSchema.shape) as (keyof List)[],
  items: Object.keys(itemSchema.shape) as (keyof Item)[],
  vaults: Object.keys(vaultSchema.shape) as (keyof Vault)[],
  config: Object.keys(configRowSchema.shape) as (keyof ConfigRow)[],
} as const;

function insertSql(table: string, columns: readonly string[]): string {
  return `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`;
}

const BACKUP_INSERT_SQL = {
  collections: insertSql('collections', BACKUP_INSERT_COLUMNS.collections),
  lists: insertSql('lists', BACKUP_INSERT_COLUMNS.lists),
  items: insertSql('items', BACKUP_INSERT_COLUMNS.items),
  vaults: insertSql('vaults', BACKUP_INSERT_COLUMNS.vaults),
  config: insertSql('config', BACKUP_INSERT_COLUMNS.config),
} as const;

function backupValues<T extends object>(
  row: T,
  columns: readonly (keyof T)[],
): DatabaseBindValue[] {
  return columns.map(column => (row[column] ?? null) as DatabaseBindValue);
}

export async function buildBackup(db: DatabaseHandle, schemaVersion: number): Promise<BackupSnapshot> {
  // One transaction so the export cannot mix pre/post-write state across tables.
  return runExclusive(db, async () => {
    const [collections, lists, items, vaults, config] = await Promise.all([
      db.getAllAsync<Collection>('SELECT * FROM collections ORDER BY position, id'),
      db.getAllAsync<List>('SELECT * FROM lists ORDER BY position, id'),
      db.getAllAsync<Item>('SELECT * FROM items ORDER BY position, id'),
      db.getAllAsync<Vault>('SELECT * FROM vaults ORDER BY list_id'),
      db.getAllAsync<ConfigRow>('SELECT key, value FROM config'),
    ]);

    return {
      app: BACKUP_APP,
      kind: BACKUP_KIND,
      formatVersion: BACKUP_FORMAT_VERSION,
      exportedAt: new Date().toISOString(),
      schema: schemaVersion,
      data: { collections, lists, items, vaults, config, photos: {} },
    };
  });
}

export async function applyBackup(db: DatabaseHandle, snapshot: BackupSnapshot): Promise<void> {
  await runExclusive(db, async () => {
    // Defence in depth: refuse an inconsistent snapshot before deleting anything.
    assertImportableBackup(snapshot);
    await clearTables(db, { keepConfig: false });

    for (const collection of snapshot.data.collections ?? []) {
      await db.runAsync(
        BACKUP_INSERT_SQL.collections,
        ...backupValues(collection, BACKUP_INSERT_COLUMNS.collections),
      );
    }

    for (const list of snapshot.data.lists) {
      await db.runAsync(
        BACKUP_INSERT_SQL.lists,
        ...backupValues(list, BACKUP_INSERT_COLUMNS.lists),
      );
    }

    for (const item of snapshot.data.items) {
      await db.runAsync(
        BACKUP_INSERT_SQL.items,
        ...backupValues(item, BACKUP_INSERT_COLUMNS.items),
      );
    }

    for (const row of snapshot.data.vaults ?? []) {
      await db.runAsync(
        BACKUP_INSERT_SQL.vaults,
        ...backupValues(row, BACKUP_INSERT_COLUMNS.vaults),
      );
    }

    for (const row of snapshot.data.config) {
      await db.runAsync(
        BACKUP_INSERT_SQL.config,
        ...backupValues(row, BACKUP_INSERT_COLUMNS.config),
      );
    }
  });
}
