import { z } from 'zod';

import { collectionSchema, itemSchema, listSchema, vaultSchema } from './schemas';
import type { Collection, DatabaseBindValue, DatabaseHandle, Item, List, Vault } from './types';
import { runExclusive } from './transaction';
import { clearTables } from './wipe';
import { DB_KEY_MAP } from './configDefaults';
import { AMOUNT_FORMATS, LIST_KINDS, MAX_AMOUNT_MINOR, MAX_BACKUP_BYTES, MAX_BACKUP_ROWS, MAX_COLLECTION_NAME_LENGTH, MAX_CONFIG_VALUE_LENGTH, MAX_ITEM_NAME_LENGTH, MAX_ITEM_NOTE_LENGTH, MAX_ITEM_PICTURES, MAX_LIST_NAME_LENGTH } from '../constants/types';
import { CURRENCY_IDS } from '../constants/currencies';
import { isDataPhotoUri, isImportablePhotoUri, isPhotoFileName, MAX_PHOTO_URI_LENGTH, parsePhotoField } from '../utils/photoUri';
import { isValidHexColor } from '../utils/color';
import { toSingleLine } from '../utils/text';
import { utf8ByteLength } from '../utils/byteSize';

interface ConfigRow {
  key: string;
  value: string;
}

export const BACKUP_FORMAT_VERSION = 2;
/** Exported in every backup and checked on import. */
export const BACKUP_APP = 'Listly';
export const BACKUP_KIND = 'backup';
/**
 * Older builds allowed steppers up to 99,999. The UI now caps quantity at
 * MAX_QUANTITY (9,999), but backups made under the old cap must still import.
 */
export const LEGACY_MAX_QUANTITY = 99_999;

const configRowSchema = z.object({
  key: z.string().min(1).max(100),
  value: z.string().max(MAX_CONFIG_VALUE_LENGTH),
});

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

const backupPinnedSchema = z.union([z.literal(0), z.literal(1)]).default(0);
// Imported rows must respect the same invariants as the UI: a bounded
// single-line name, a real hex colour and the numeric ranges.
const backupNameSchema = (maxLength: number) =>
  z.string().min(1).max(maxLength).transform(value => toSingleLine(value));
const backupColorSchema = z.string().refine(isValidHexColor, 'invalid colour');
const backupIconSchema = z.string().min(1).max(50);
const backupListKindSchema = z.enum([LIST_KINDS.standard, LIST_KINDS.numeric] as const).default(LIST_KINDS.standard);
const backupListCurrencySchema = z.enum(CURRENCY_IDS).nullable().default(null);
const backupListAmountFormatSchema = z
  .enum([AMOUNT_FORMATS.plain, AMOUNT_FORMATS.dot, AMOUNT_FORMATS.comma])
  .nullable()
  .default(null);
const backupCollectionSchema = collectionSchema.extend({
  name: backupNameSchema(MAX_COLLECTION_NAME_LENGTH),
  color: backupColorSchema,
  icon: backupIconSchema,
  pinned: backupPinnedSchema,
});
const backupListSchema = listSchema
  .extend({
    name: backupNameSchema(MAX_LIST_NAME_LENGTH),
    color: backupColorSchema,
    icon: backupIconSchema,
    collection_id: z.number().int().nullable().optional(),
    pinned: backupPinnedSchema,
    kind: backupListKindSchema,
    currency: backupListCurrencySchema,
    amount_format: backupListAmountFormatSchema,
  })
  .transform(value => ({ ...value, collection_id: value.collection_id ?? null }));

/**
 * Imported photos must be app-made: a base64 data URI or an app photo file
 * name. Anything else would let a hand-edited backup point the app at
 * arbitrary files (or bloat the database with an unbounded string).
 */
const backupPicturesSchema = z
  .string()
  .nullable()
  .refine(
    (value) => {
      if (value === null) return true;
      const photos = parsePhotoField(value);
      return photos.length <= MAX_ITEM_PICTURES
        && photos.every(photo => typeof photo === 'string' && isImportablePhotoUri(photo));
    },
    { message: 'pictures must be app photos' },
  );

/**
 * Self-contained photo payload: app file name -> base64 data URI. Imported
 * entries are written back into the document directory, so a backup restores
 * photos even after a reinstall or on another device.
 */
const backupPhotosSchema = z
  .record(z.string(), z.string())
  .default({})
  .refine(
    (photos) => Object.entries(photos).every(([name, uri]) =>
      isPhotoFileName(name) && isDataPhotoUri(uri) && uri.length <= MAX_PHOTO_URI_LENGTH),
    { message: 'photos must be app photos' },
  );

const backupItemSchema = itemSchema
  .extend({
    name: backupNameSchema(MAX_ITEM_NAME_LENGTH),
    note: z.string().max(MAX_ITEM_NOTE_LENGTH).nullable(),
    pictures: backupPicturesSchema,
    updated_at: z.string().optional(),
    amount_minor: z.number().int().min(0).max(MAX_AMOUNT_MINOR).nullable().default(null),
    quantity: z.number().int().min(0).max(LEGACY_MAX_QUANTITY).default(0),
  })
  .transform(value => ({
    ...value,
    updated_at: value.updated_at ?? value.created_at,
  }));

const snapshotSchema = z.object({
  app: z.literal(BACKUP_APP),
  kind: z.literal(BACKUP_KIND),
  formatVersion: z.union([z.literal(1), z.literal(2)]),
  exportedAt: z.string(),
  schema: z.number().int(),
  data: z.object({
    collections: z.array(backupCollectionSchema).optional().default([]),
    lists: z.array(backupListSchema),
    items: z.array(backupItemSchema),
    vaults: z.array(vaultSchema).optional().default([]),
    config: z.array(configRowSchema),
    photos: backupPhotosSchema,
  }),
});

export type BackupSnapshot = z.infer<typeof snapshotSchema>;

/** Stable error codes carried by `BackupValidationError.code`. */
export const BACKUP_ERROR = {
  invalidJson: 'invalid_json',
  invalidFormat: 'invalid_format',
  newerVersion: 'newer_version',
  tooLarge: 'too_large',
} as const;
export type BackupValidationCode = (typeof BACKUP_ERROR)[keyof typeof BACKUP_ERROR];

export class BackupValidationError extends Error {
  readonly code: BackupValidationCode;

  constructor(code: BackupValidationCode, message: string) {
    super(message);
    this.name = 'BackupValidationError';
    this.code = code;
  }
}

export interface BackupLimits {
  maxBytes: number;
  maxRows: number;
}

export const BACKUP_LIMITS: BackupLimits = {
  maxBytes: MAX_BACKUP_BYTES,
  maxRows: MAX_BACKUP_ROWS,
};

function failImport(message: string): never {
  throw new BackupValidationError(BACKUP_ERROR.invalidFormat, message);
}

function firstDuplicateId(rows: { id: number }[]): number | null {
  const seen = new Set<number>();
  for (const row of rows) {
    if (seen.has(row.id)) return row.id;
    seen.add(row.id);
  }
  return null;
}

/**
 * Rejects a snapshot whose rows could not be inserted or would leave dangling
 * references, before anything is deleted. Runs twice: once from `parseBackup`
 * (so the user gets the error early) and again in `applyBackup` (so a caller
 * that built a snapshot by hand cannot corrupt the database).
 */
export function assertImportableBackup(
  snapshot: BackupSnapshot,
  limits: BackupLimits = BACKUP_LIMITS,
): void {
  const collections = snapshot.data.collections ?? [];
  const { lists, items } = snapshot.data;
  const vaults = snapshot.data.vaults ?? [];
  const config = snapshot.data.config;

  const rows = collections.length + lists.length + items.length + vaults.length + config.length;
  if (rows > limits.maxRows) {
    throw new BackupValidationError(BACKUP_ERROR.tooLarge, `Backup has more than ${limits.maxRows} rows`);
  }

  const duplicateCollection = firstDuplicateId(collections);
  if (duplicateCollection !== null) failImport(`Duplicate collection id ${duplicateCollection}`);
  const duplicateList = firstDuplicateId(lists);
  if (duplicateList !== null) failImport(`Duplicate list id ${duplicateList}`);
  const duplicateItem = firstDuplicateId(items);
  if (duplicateItem !== null) failImport(`Duplicate item id ${duplicateItem}`);

  const collectionIds = new Set(collections.map(row => row.id));
  for (const list of lists) {
    if (list.collection_id !== null && !collectionIds.has(list.collection_id)) {
      failImport(`List ${list.id} references missing collection ${list.collection_id}`);
    }
  }

  const listIds = new Set(lists.map(row => row.id));
  for (const item of items) {
    if (!listIds.has(item.list_id)) {
      failImport(`Item ${item.id} references missing list ${item.list_id}`);
    }
  }

  const vaultIds = new Set<number>();
  for (const vault of vaults) {
    if (vaultIds.has(vault.list_id)) failImport(`Duplicate vault for list ${vault.list_id}`);
    vaultIds.add(vault.list_id);
    if (!listIds.has(vault.list_id)) failImport(`Vault references missing list ${vault.list_id}`);
  }

  const configKeys = new Set<string>();
  for (const row of config) {
    if (configKeys.has(row.key)) failImport(`Duplicate config key ${row.key}`);
    if (!Object.prototype.hasOwnProperty.call(DB_KEY_MAP, row.key)) {
      failImport(`Unknown config key ${row.key}`);
    }
    configKeys.add(row.key);
  }
}

export function parseBackup(json: string, limits: BackupLimits = BACKUP_LIMITS): BackupSnapshot {
  // Check the size before parsing: JSON.parse on a hostile file would already
  // have allocated the whole thing in memory. The cap is in bytes; JS string
  // length counts UTF-16 code units.
  if (utf8ByteLength(json) > limits.maxBytes) {
    throw new BackupValidationError(BACKUP_ERROR.tooLarge, `Backup is larger than ${limits.maxBytes} bytes`);
  }
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new BackupValidationError(BACKUP_ERROR.invalidJson, 'Not valid JSON');
  }
  const result = snapshotSchema.safeParse(raw);
  if (!result.success) {
    throw new BackupValidationError(BACKUP_ERROR.invalidFormat, 'Snapshot does not match the backup format');
  }
  assertImportableBackup(result.data, limits);
  return result.data;
}

export function serializeBackup(snapshot: BackupSnapshot): string {
  return JSON.stringify(snapshot, null, 2);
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
