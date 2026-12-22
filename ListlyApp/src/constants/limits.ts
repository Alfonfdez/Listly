export const DEBOUNCE_MS = 300;
export const COPY_FEEDBACK_MS = 1500;
/** Wait for the keyboard animation before scrolling a field into view. */
export const KEYBOARD_SETTLE_MS = 300;
/** Scroll event sampling for the item list (one frame). */
export const SCROLL_EVENT_THROTTLE_MS = 16;
/** Upper bound for the press/drag feedback highlight. */
export const PRESSED_MAX_MS = 600;

export const PHOTO_QUALITY = 0.7;
/** Longest side kept when a picked photo is saved (full-screen is ~1080 px). */
export const MAX_PHOTO_DIMENSION = 1600;
export const TOAST_DURATION_MS = 3000;
export const MIN_PASSPHRASE_LENGTH = 6;

/** Photos summary: keep a visible sliver and colour the bar by backup usage. */
export const BACKUP_FILL_SLIVER_PERCENT = 1;
export const BACKUP_WARN_PERCENT = 80;
export const BACKUP_DANGER_PERCENT = 95;

// Sortable drag auto-scroll (react-native-sortables): scrolling starts once the
// dragged item is within AUTO_SCROLL_ACTIVATION_OFFSET px of the scroll area's
// edge, at up to AUTO_SCROLL_MAX_VELOCITY px/second.
export const AUTO_SCROLL_ACTIVATION_OFFSET = 90;
export const AUTO_SCROLL_MAX_VELOCITY = 1400;

export const MAX_LIST_NAME_LENGTH = 100;
export const MAX_COLLECTION_NAME_LENGTH = 100;
export const MAX_ITEM_NAME_LENGTH = 200;
export const MAX_ITEM_NOTE_LENGTH = 2000;
export const MAX_ITEM_PICTURES = 3;
export const MAX_CONFIG_KEY_LENGTH = 100;
export const MAX_ICON_NAME_LENGTH = 50;

/** Byte unit conversions shared by backup limits and size formatting. */
export const BYTES_PER_KB = 1024;
export const BYTES_PER_MB = BYTES_PER_KB * 1024;
export const BYTES_PER_GB = BYTES_PER_MB * 1024;

/** A backup can embed base64 photos, so the cap is generous but bounded. */
export const MAX_BACKUP_BYTES = 100 * BYTES_PER_MB;
/** Total rows across every table in one backup. */
export const MAX_BACKUP_ROWS = 250_000;
/** Guards against a config value used as a blob store. */
export const MAX_CONFIG_VALUE_LENGTH = 100_000;

export const MAX_AMOUNT_MINOR = 99_999_999;
export const MAX_QUANTITY = 9_999;
export const DEFAULT_QUANTITY = 1;
