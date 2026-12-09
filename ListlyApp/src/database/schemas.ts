import { z } from 'zod';

import { LANGUAGES } from '../constants/languages';
import { CURRENCY_IDS } from '../constants/currencies';
import { AMOUNT_FORMATS, LIST_KINDS, LIST_LAYOUTS, TEXT_SIZES, THEMES } from '../constants/types';
import { toSingleLine } from '../utils/text';

const themeSchema = z.enum([THEMES.dark, THEMES.light, THEMES.system]);
const textSizeSchema = z.enum([TEXT_SIZES.small, TEXT_SIZES.medium, TEXT_SIZES.large]);
const currencySchema = z.enum(CURRENCY_IDS);
const amountFormatSchema = z.enum([AMOUNT_FORMATS.plain, AMOUNT_FORMATS.dot, AMOUNT_FORMATS.comma]);
const languageSchema = z.enum([
  LANGUAGES.en,
  LANGUAGES.es,
  LANGUAGES.ca,
  LANGUAGES.gl,
  LANGUAGES.eu,
  LANGUAGES.fr,
  LANGUAGES.de,
  LANGUAGES.pt,
  LANGUAGES.it,
]);
const layoutSchema = z.enum([LIST_LAYOUTS.grid, LIST_LAYOUTS.list]);
const listKindSchema = z.enum([LIST_KINDS.standard, LIST_KINDS.numeric]);
// Names are single-line everywhere: normalize at the storage/backup boundary so
// imported data can't reintroduce line breaks the inputs already prevent.
const nameSchema = z.string().transform(value => toSingleLine(value));

export const listSchema = z.object({
  id: z.number().int(),
  name: nameSchema,
  color: z.string(),
  icon: z.string(),
  created_at: z.string(),
  position: z.number().int(),
  pinned: z.union([z.literal(0), z.literal(1)]),
  kind: listKindSchema,
  collection_id: z.number().int().nullable(),
  currency: currencySchema.nullable(),
  amount_format: amountFormatSchema.nullable(),
  updated_at: z.string().nullable().optional(),
});

export const collectionSchema = z.object({
  id: z.number().int(),
  name: nameSchema,
  color: z.string(),
  icon: z.string(),
  created_at: z.string(),
  position: z.number().int(),
  pinned: z.union([z.literal(0), z.literal(1)]),
  updated_at: z.string().nullable().optional(),
});

export const itemSchema = z.object({
  id: z.number().int(),
  list_id: z.number().int(),
  name: nameSchema,
  checked: z.union([z.literal(0), z.literal(1)]),
  note: z.string().nullable(),
  position: z.number().int(),
  created_at: z.string(),
  updated_at: z.string(),
  pictures: z.string().nullable(),
  amount_minor: z.number().int().nullable(),
  quantity: z.number().int(),
});

/**
 * Projection used by the global search: only the fields `filterListsByQuery`
 * needs, so refreshing the app never parses every item's photos.
 */
export const itemSearchRowSchema = z.object({
  list_id: z.number().int(),
  name: nameSchema,
});

export const vaultSchema = z.object({
  list_id: z.number().int(),
  salt: z.string(),
  kdf_iterations: z.number().int(),
  kdf_digest: z.string(),
  kdf_version: z.number().int(),
  verifier: z.string(),
  payload: z.string(),
  updated_at: z.string(),
});

export const configSchema = z.object({
  theme: themeSchema,
  language: languageSchema,
  textSize: textSizeSchema,
  currency: currencySchema,
  amountFormat: amountFormatSchema,
  homeCollectionsLayout: layoutSchema,
  homeListsLayout: layoutSchema,
  collectionsLayout: layoutSchema,
  collectionDetailLayout: layoutSchema,
  listsLayout: layoutSchema,
  showNotes: z.boolean(),
  showPhotos: z.boolean(),
  editShowNotes: z.boolean(),
  editShowPhotos: z.boolean(),
  showNotesNumeric: z.boolean(),
  showPhotosNumeric: z.boolean(),
  editShowNotesNumeric: z.boolean(),
  editShowPhotosNumeric: z.boolean(),
});
