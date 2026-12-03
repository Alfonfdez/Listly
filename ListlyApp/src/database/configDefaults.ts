import { LANGUAGES } from '../constants/languages';
import { CURRENCY_NONE } from '../constants/currencies';
import { AMOUNT_FORMATS, LIST_LAYOUTS, TEXT_SIZES, THEMES } from '../constants/types';
import { configSchema } from './schemas';
import type { Config } from './types';

export const DEFAULT_CONFIG: Config = {
  theme: THEMES.system,
  language: LANGUAGES.en,
  textSize: TEXT_SIZES.medium,
  currency: CURRENCY_NONE,
  amountFormat: AMOUNT_FORMATS.plain,
  homeCollectionsLayout: LIST_LAYOUTS.grid,
  homeListsLayout: LIST_LAYOUTS.grid,
  collectionsLayout: LIST_LAYOUTS.grid,
  collectionDetailLayout: LIST_LAYOUTS.grid,
  listsLayout: LIST_LAYOUTS.list,
  showNotes: true,
  showPhotos: true,
  editShowNotes: true,
  editShowPhotos: true,
  showNotesNumeric: true,
  showPhotosNumeric: true,
  editShowNotesNumeric: true,
  editShowPhotosNumeric: true,
};

/**
 * The storage key of every setting. `satisfies Record<keyof Config, string>` is
 * the drift guard: adding a field to `Config` fails the typecheck until it has a
 * key here, so a new setting can never be written without being read back.
 */
export const DB_KEY_OF = {
  theme: 'theme',
  language: 'language',
  textSize: 'text_size',
  currency: 'currency',
  amountFormat: 'amount_format',
  homeCollectionsLayout: 'home_collections_layout',
  homeListsLayout: 'home_lists_layout',
  collectionsLayout: 'collections_layout',
  collectionDetailLayout: 'collection_detail_layout',
  listsLayout: 'lists_layout',
  showNotes: 'show_notes',
  showPhotos: 'show_photos',
  editShowNotes: 'edit_show_notes',
  editShowPhotos: 'edit_show_photos',
  showNotesNumeric: 'show_notes_numeric',
  showPhotosNumeric: 'show_photos_numeric',
  editShowNotesNumeric: 'edit_show_notes_numeric',
  editShowPhotosNumeric: 'edit_show_photos_numeric',
} as const satisfies Record<keyof Config, string>;

/** Database key -> config field (kept for the drift and screenshot tests). */
export const DB_KEY_MAP: Record<string, keyof Config> = Object.fromEntries(
  Object.entries(DB_KEY_OF).map(([configKey, dbKey]) => [dbKey, configKey as keyof Config]),
);

/**
 * Booleans accept only `true`/`1` and `false`/`0`; anything else is invalid and
 * must fall back to the default instead of silently becoming `false`.
 */
export function decodeConfigValue(key: keyof Config, raw: string): unknown | null {
  if (typeof DEFAULT_CONFIG[key] !== 'boolean') return raw;
  if (raw === 'true' || raw === '1') return true;
  if (raw === 'false' || raw === '0') return false;
  return null;
}

function isValidField(key: keyof Config, value: unknown): boolean {
  return configSchema.shape[key].safeParse(value).success;
}

/** Repairs a full config field by field; one bad value never resets the rest. */
export function sanitizeConfig(config: Config): Config {
  const source = config as unknown as Record<string, unknown>;
  const next: Record<string, unknown> = { ...DEFAULT_CONFIG };
  for (const key of Object.keys(DB_KEY_OF) as (keyof Config)[]) {
    if (isValidField(key, source[key])) next[key] = source[key];
  }
  return next as unknown as Config;
}

/** Drops only the invalid keys of a partial update, so nothing invalid is saved. */
export function sanitizeConfigPatch(partial: Partial<Config>): Partial<Config> {
  const source = partial as unknown as Record<string, unknown>;
  const next: Record<string, unknown> = {};
  for (const key of Object.keys(partial) as (keyof Config)[]) {
    if (source[key] !== undefined && isValidField(key, source[key])) {
      next[key] = source[key];
    }
  }
  return next as unknown as Partial<Config>;
}

export function toConfigRows(partial: Partial<Config>): { key: string; value: string }[] {
  const rows: { key: string; value: string }[] = [];
  for (const key of Object.keys(partial) as (keyof Config)[]) {
    const value = partial[key];
    if (value === undefined) continue;
    rows.push({ key: DB_KEY_OF[key], value: String(value) });
  }
  return rows;
}
