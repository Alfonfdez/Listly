import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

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

/** Dialog header icon tones. */
export const MODAL_TONES = {
  primary: 'primary',
  accent: 'accent',
  warning: 'warning',
  danger: 'danger',
  neutral: 'neutral',
} as const;

export type ModalTone = keyof typeof MODAL_TONES;

/** Shared modal footer button variants. */
export const MODAL_FOOTER_VARIANTS = {
  neutral: 'neutral',
  confirm: 'confirm',
} as const;

export type ModalFooterVariant = keyof typeof MODAL_FOOTER_VARIANTS;

/** Selection action bar button variants. */
export const SELECTION_ACTION_VARIANTS = {
  delete: 'delete',
  pin: 'pin',
  cancel: 'cancel',
} as const;

export type SelectionActionVariant = keyof typeof SELECTION_ACTION_VARIANTS;

/** Modal message tones. */
export const MODAL_MESSAGE_TONES = {
  secondary: 'secondary',
  danger: 'danger',
} as const;

export type ModalMessageTone = keyof typeof MODAL_MESSAGE_TONES;

/** Modal message size roles. */
export const MODAL_MESSAGE_SIZES = {
  body: 'body',
  label: 'label',
} as const;

export type ModalMessageSize = keyof typeof MODAL_MESSAGE_SIZES;

/** Action button tones shared by batch and entity-form actions. */
export const ACTION_TONES = {
  primary: 'primary',
  danger: 'danger',
  warning: 'warning',
} as const;

export type ActionTone = keyof typeof ACTION_TONES;
export type BatchActionTone = Exclude<ActionTone, 'warning'>;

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

export const AMOUNT_FORMATS = {
  plain: 'plain',
  dot: 'dot',
  comma: 'comma',
} as const;

export type AmountFormat = keyof typeof AMOUNT_FORMATS;

export const DESTRUCTIVE_CONFIRMATION = 'DELETE';
/** MIME type for backup files (export, import, share). */
export const BACKUP_MIME = 'application/json';

export const DEBOUNCE_MS = 300;
export const COPY_FEEDBACK_MS = 1500;
/** Wait for the keyboard animation before scrolling a field into view. */
export const KEYBOARD_SETTLE_MS = 300;
/** Scroll event sampling for the item list (one frame). */
export const SCROLL_EVENT_THROTTLE_MS = 16;
/** Upper bound for the press/drag feedback highlight. */
export const PRESSED_MAX_MS = 600;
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
export const PHOTO_QUALITY = 0.7;
/** Longest side kept when a picked photo is saved (full-screen is ~1080 px). */
export const MAX_PHOTO_DIMENSION = 1600;
export const TOAST_DURATION_MS = 3000;
export const MIN_PASSPHRASE_LENGTH = 6;

/** Photos summary: keep a visible sliver and colour the bar by backup usage. */
export const BACKUP_FILL_SLIVER_PERCENT = 1;
export const BACKUP_WARN_PERCENT = 80;
export const BACKUP_DANGER_PERCENT = 95;

/** Photos screen confirmation targets. */
export const PHOTO_CONFIRM = {
  delete: 'delete',
  missing: 'missing',
} as const;
export type PhotoConfirm = (typeof PHOTO_CONFIRM)[keyof typeof PHOTO_CONFIRM];

// Sortable drag auto-scroll (react-native-sortables): scrolling starts once the
// dragged item is within AUTO_SCROLL_ACTIVATION_OFFSET px of the scroll area's
// edge, at up to AUTO_SCROLL_MAX_VELOCITY px/second.
export const AUTO_SCROLL_ACTIVATION_OFFSET = 90;
export const AUTO_SCROLL_MAX_VELOCITY = 1400;

export const MERGE_NOTICE = 'merged' as const;

export const MAX_LIST_NAME_LENGTH = 100;
export const MAX_COLLECTION_NAME_LENGTH = 100;
export const MAX_ITEM_NAME_LENGTH = 200;
export const MAX_ITEM_NOTE_LENGTH = 2000;
export const MAX_ITEM_PICTURES = 3;

/** A backup can embed base64 photos, so the cap is generous but bounded. */
export const MAX_BACKUP_BYTES = 100 * 1024 * 1024;
/** Total rows across every table in one backup. */
export const MAX_BACKUP_ROWS = 250_000;
/** Guards against a config value used as a blob store. */
export const MAX_CONFIG_VALUE_LENGTH = 100_000;

export const MAX_AMOUNT_MINOR = 99_999_999;
export const MAX_QUANTITY = 9_999;
export const DEFAULT_QUANTITY = 1;

export type RootStackParamList = {
  Home: undefined;
  Lists: undefined;
  Collections: undefined;
  Photos: undefined;
  ListDetail: { listId: number; notice?: typeof MERGE_NOTICE };
  CreateList: { collectionId?: number; duplicateFromListId?: number } | undefined;
  EditList: { listId: number };
  CollectionDetail: { collectionId: number };
  CreateCollection: undefined;
  EditCollection: { collectionId: number };
  Settings: undefined;
  SettingsAppearance: undefined;
  SettingsRegional: undefined;
  SettingsPersonalization: undefined;
  SettingsData: undefined;
};

export type NavigationProp<RouteName extends keyof RootStackParamList> =
  NativeStackNavigationProp<RootStackParamList, RouteName>;

/** Screen names as constants: a typo is a type error, not a runtime warning. */
export const ROUTES = {
  Home: 'Home',
  Lists: 'Lists',
  Collections: 'Collections',
  Photos: 'Photos',
  ListDetail: 'ListDetail',
  CreateList: 'CreateList',
  EditList: 'EditList',
  CollectionDetail: 'CollectionDetail',
  CreateCollection: 'CreateCollection',
  EditCollection: 'EditCollection',
  Settings: 'Settings',
  SettingsAppearance: 'SettingsAppearance',
  SettingsRegional: 'SettingsRegional',
  SettingsPersonalization: 'SettingsPersonalization',
  SettingsData: 'SettingsData',
} as const satisfies Record<keyof RootStackParamList, keyof RootStackParamList>;
