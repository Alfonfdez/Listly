export const DATABASE_NAME = 'Listly.db';
export const DB_STORE_NAME = 'sqlite';
export const FOREIGN_KEYS_SQL = 'PRAGMA foreign_keys = ON;';
export const BEGIN_SQL = 'BEGIN';
export const COMMIT_SQL = 'COMMIT';
export const ROLLBACK_SQL = 'ROLLBACK';
export const LAST_INSERT_ROWID_SQL = 'SELECT last_insert_rowid() AS id';

export const TABLE_NAMES = {
  collections: 'collections',
  lists: 'lists',
  items: 'items',
  vaults: 'vaults',
  config: 'config',
} as const;

export type TableName = (typeof TABLE_NAMES)[keyof typeof TABLE_NAMES];

export const INDEXED_DB_VERSION = 1;
export const PERSIST_RETRY_ATTEMPTS = 2;
