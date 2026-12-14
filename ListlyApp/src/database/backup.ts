import { z } from 'zod';

import { collectionSchema, itemSchema, listSchema, vaultSchema } from './schemas';
import type { Collection, DatabaseHandle, Item, List, Vault } from './types';
import { runExclusive } from './transaction';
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
 * Raw item insert columns/placeholders derived from the item schema order, which
 * the drift test pins to the real table columns. Adding an item column to the
 * schema updates the backup INSERT without hand-editing two lists.
 */
export const ITEM_INSERT_COLUMNS = Object.keys(itemSchema.shape) as (keyof Item)[];
const ITEM_INSERT_SQL = `INSERT INTO items (${ITEM_INSERT_COLUMNS.join(', ')}) VALUES (${ITEM_INSERT_COLUMNS.map(() => '?').join(', ')})`;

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

type BackupValidationCode = 'invalid_json' | 'invalid_format' | 'newer_version' | 'too_large';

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
  throw new BackupValidationError('invalid_format', message);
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
    throw new BackupValidationError('too_large', `Backup has more than ${limits.maxRows} rows`);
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
    throw new BackupValidationError('too_large', `Backup is larger than ${limits.maxBytes} bytes`);
  }
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new BackupValidationError('invalid_json', 'Not valid JSON');
  }
  const result = snapshotSchema.safeParse(raw);
  if (!result.success) {
    throw new BackupValidationError('invalid_format', 'Snapshot does not match the backup format');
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
    await db.runAsync('DELETE FROM items');
    await db.runAsync('DELETE FROM lists');
    await db.runAsync('DELETE FROM collections');
    await db.runAsync('DELETE FROM vaults');
    await db.runAsync('DELETE FROM config');

    for (const collection of snapshot.data.collections ?? []) {
      await db.runAsync(
        'INSERT INTO collections (id, name, color, icon, created_at, updated_at, position, pinned) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        collection.id,
        collection.name,
        collection.color,
        collection.icon,
        collection.created_at,
        collection.updated_at ?? null,
        collection.position,
        collection.pinned,
      );
    }

    for (const list of snapshot.data.lists) {
      await db.runAsync(
        'INSERT INTO lists (id, name, color, icon, created_at, updated_at, position, pinned, kind, collection_id, currency, amount_format) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        list.id,
        list.name,
        list.color,
        list.icon,
        list.created_at,
        list.updated_at ?? null,
        list.position,
        list.pinned,
        list.kind,
        list.collection_id,
        list.currency,
        list.amount_format,
      );
    }

    for (const item of snapshot.data.items) {
      await db.runAsync(
        ITEM_INSERT_SQL,
        ...ITEM_INSERT_COLUMNS.map(column => item[column]),
      );
    }

    for (const row of snapshot.data.vaults ?? []) {
      await db.runAsync(
        'INSERT INTO vaults (list_id, salt, kdf_iterations, kdf_digest, kdf_version, verifier, payload, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        row.list_id,
        row.salt,
        row.kdf_iterations,
        row.kdf_digest,
        row.kdf_version,
        row.verifier,
        row.payload,
        row.updated_at,
      );
    }

    for (const row of snapshot.data.config) {
      await db.runAsync('INSERT INTO config (key, value) VALUES (?, ?)', row.key, row.value);
    }
  });
}
