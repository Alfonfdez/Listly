import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import type { CurrencyId } from '../../constants/currencies';
import { LIST_KINDS, type AmountFormat, type ListKind } from '../../constants/types';
import { TABLE_NAMES } from '../constants';

const sqlNowLocal = () => sql`(datetime('now', 'localtime'))`;

export const collections = sqliteTable(TABLE_NAMES.collections, {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  color: text('color').notNull(),
  icon: text('icon').notNull(),
  created_at: text('created_at').notNull().default(sqlNowLocal()),
  updated_at: text('updated_at'),
  position: integer('position').notNull().default(0),
  pinned: integer('pinned').notNull().default(0).$type<0 | 1>(),
});

export const lists = sqliteTable(TABLE_NAMES.lists, {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  color: text('color').notNull(),
  icon: text('icon').notNull(),
  created_at: text('created_at').notNull().default(sqlNowLocal()),
  updated_at: text('updated_at'),
  position: integer('position').notNull().default(0),
  pinned: integer('pinned').notNull().default(0).$type<0 | 1>(),
  kind: text('kind').notNull().default(LIST_KINDS.standard).$type<ListKind>(),
  collection_id: integer('collection_id').references(() => collections.id),
  currency: text('currency').$type<CurrencyId | null>(),
  amount_format: text('amount_format').$type<AmountFormat | null>(),
});

export const items = sqliteTable(TABLE_NAMES.items, {
  id: integer('id').primaryKey({ autoIncrement: true }),
  list_id: integer('list_id').notNull(),
  name: text('name').notNull(),
  checked: integer('checked').notNull().default(0),
  note: text('note'),
  position: integer('position').notNull().default(0),
  created_at: text('created_at').notNull().default(sqlNowLocal()),
  updated_at: text('updated_at').notNull().default(sqlNowLocal()),
  pictures: text('pictures'),
  amount_minor: integer('amount_minor'),
  quantity: integer('quantity').notNull().default(0),
});

export const config = sqliteTable(TABLE_NAMES.config, {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});

export const vaults = sqliteTable(TABLE_NAMES.vaults, {
  list_id: integer('list_id').primaryKey(),
  salt: text('salt').notNull(),
  kdf_iterations: integer('kdf_iterations').notNull(),
  kdf_digest: text('kdf_digest').notNull(),
  kdf_version: integer('kdf_version').notNull(),
  verifier: text('verifier').notNull(),
  payload: text('payload').notNull(),
  updated_at: text('updated_at').notNull().default(sqlNowLocal()),
});
