import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export const THEMES = {
  dark: 'dark',
  light: 'light',
  system: 'system',
} as const;

export type Theme = keyof typeof THEMES;

export const TEXT_SIZES = {
  small: 'small',
  medium: 'medium',
  large: 'large',
} as const;

export type TextSize = keyof typeof TEXT_SIZES;

export const LIST_LAYOUTS = {
  grid: 'grid',
  list: 'list',
} as const;

export type ListLayout = keyof typeof LIST_LAYOUTS;

export const LIST_VIEW_MODES = {
  home: 'home',
  lists: 'lists',
  collections: 'collections',
  collection: 'collection',
} as const;

export type ListViewMode = keyof typeof LIST_VIEW_MODES;

/** Responsive layout modes for numeric item/editor rows. */
export const NUMERIC_LAYOUTS = {
  inline: 'inline',
  stacked: 'stacked',
  wide: 'wide',
} as const;

export type NumericLayout = keyof typeof NUMERIC_LAYOUTS;

/** Numeric fields layout variants: add composer or item form. */
export const NUMERIC_FIELDS_VARIANTS = {
  add: 'add',
  form: 'form',
} as const;

export type NumericFieldsVariant = keyof typeof NUMERIC_FIELDS_VARIANTS;

export const COLLECTION_DELETE_MODES = {
  move: 'move',
  cascade: 'cascade',
} as const;

export type CollectionDeleteMode = keyof typeof COLLECTION_DELETE_MODES;

export const LIST_KINDS = {
  standard: 'standard',
  numeric: 'numeric',
} as const;

export type ListKind = keyof typeof LIST_KINDS;

/** Entity tiles render a list or a collection. */
export const ENTITY_KINDS = {
  list: 'list',
  collection: 'collection',
} as const;

export type EntityKind = keyof typeof ENTITY_KINDS;

/** Tile presentations, independent of the configured grid/list screen layout. */
export const TILE_LAYOUTS = {
  card: 'card',
  row: 'row',
} as const;

export type TileLayout = keyof typeof TILE_LAYOUTS;

/** Lock modal modes: create a lock or change its passphrase. */
export const VAULT_MODES = {
  lock: 'lock',
  change: 'change',
} as const;

export type VaultMode = keyof typeof VAULT_MODES;

/** Destructive Data-screen confirmations. */
export const CONFIRM_ACTIONS = {
  import: 'import',
  deleteAll: 'deleteAll',
  reset: 'reset',
} as const;

export type ConfirmAction = keyof typeof CONFIRM_ACTIONS;

/** Settings picker kinds used by regional and per-list format controls. */
export const SETTINGS_PICKERS = {
  language: 'language',
  currency: 'currency',
  format: 'format',
} as const;

export type SettingsPicker = keyof typeof SETTINGS_PICKERS;

export const AMOUNT_FORMATS = {
  plain: 'plain',
  dot: 'dot',
  comma: 'comma',
} as const;

export type AmountFormat = keyof typeof AMOUNT_FORMATS;

export const DESTRUCTIVE_CONFIRMATION = 'DELETE';
/** MIME type for backup files (export, import, share). */
export const BACKUP_MIME = 'application/json';

/** The three clipboard actions that can show a header confirmation. */
export const COPY_ACTIONS = {
  names: 'names',
  all: 'all',
  toList: 'to-list',
} as const;
export type CopyAction = (typeof COPY_ACTIONS)[keyof typeof COPY_ACTIONS];

/** Calculator keypad tokens; operators are stored in their evaluator form. */
export const CALC_KEYS = {
  clear: 'C',
  equals: '=',
  backspace: '\b',
  decimal: '.',
  add: '+',
  subtract: '-',
  multiply: '*',
  divide: '/',
} as const;

/** Calculator trigger presentations: field square or inline label icon. */
export const CALCULATOR_TRIGGER_VARIANTS = {
  field: 'field',
  inline: 'inline',
} as const;
export type CalculatorTriggerVariant = keyof typeof CALCULATOR_TRIGGER_VARIANTS;

/** Photos screen confirmation targets. */
export const PHOTO_CONFIRM = {
  delete: 'delete',
  missing: 'missing',
} as const;
export type PhotoConfirm = (typeof PHOTO_CONFIRM)[keyof typeof PHOTO_CONFIRM];

/** What a photo delete confirmation will act on. */
export const PHOTO_DELETE_TARGET_KINDS = {
  refs: 'refs',
  uris: 'uris',
  empty: 'empty',
} as const;
export type PhotoDeleteTargetKind = keyof typeof PHOTO_DELETE_TARGET_KINDS;
