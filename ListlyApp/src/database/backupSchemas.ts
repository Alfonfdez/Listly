import { z } from 'zod';

import { collectionSchema, itemSchema, listSchema, vaultSchema } from './schemas';
import {
  AMOUNT_FORMATS,
  LIST_KINDS,
  MAX_AMOUNT_MINOR,
  MAX_COLLECTION_NAME_LENGTH,
  MAX_CONFIG_KEY_LENGTH,
  MAX_CONFIG_VALUE_LENGTH,
  MAX_ICON_NAME_LENGTH,
  MAX_ITEM_NAME_LENGTH,
  MAX_ITEM_NOTE_LENGTH,
  MAX_ITEM_PICTURES,
  MAX_LIST_NAME_LENGTH,
} from '../constants/types';
import { CURRENCY_IDS } from '../constants/currencies';
import {
  isDataPhotoUri,
  isImportablePhotoUri,
  isPhotoFileName,
  MAX_PHOTO_URI_LENGTH,
  parsePhotoField,
} from '../utils/photoUri';
import { isValidHexColor } from '../utils/color';
import { toSingleLine } from '../utils/text';

export interface ConfigRow {
  key: string;
  value: string;
}

export const BACKUP_FORMAT_VERSION = 2;
export const LEGACY_BACKUP_FORMAT_VERSION = 1;
/** Exported in every backup and checked on import. */
export const BACKUP_APP = 'Listly';
export const BACKUP_KIND = 'backup';
/**
 * Older builds allowed steppers up to 99,999. The UI now caps quantity at
 * MAX_QUANTITY (9,999), but backups made under the old cap must still import.
 */
export const LEGACY_MAX_QUANTITY = 99_999;

export const configRowSchema = z.object({
  key: z.string().min(1).max(MAX_CONFIG_KEY_LENGTH),
  value: z.string().max(MAX_CONFIG_VALUE_LENGTH),
});

const backupPinnedSchema = z.union([z.literal(0), z.literal(1)]).default(0);
// Imported rows must respect the same invariants as the UI: a bounded
// single-line name, a real hex colour and the numeric ranges.
const backupNameSchema = (maxLength: number) =>
  z.string().min(1).max(maxLength).transform(value => toSingleLine(value));
const backupColorSchema = z.string().refine(isValidHexColor, 'invalid colour');
const backupIconSchema = z.string().min(1).max(MAX_ICON_NAME_LENGTH);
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

export const snapshotSchema = z.object({
  app: z.literal(BACKUP_APP),
  kind: z.literal(BACKUP_KIND),
  formatVersion: z.union([
    z.literal(LEGACY_BACKUP_FORMAT_VERSION),
    z.literal(BACKUP_FORMAT_VERSION),
  ]),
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
