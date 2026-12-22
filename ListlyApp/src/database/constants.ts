export const DATABASE_NAME = 'Listly.db';
export const DB_STORE_NAME = 'sqlite';
export const FOREIGN_KEYS_SQL = 'PRAGMA foreign_keys = ON;';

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
