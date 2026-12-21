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

/** Calculator keypad background and foreground color roles. */
export const CALC_KEY_BG_TONES = {
  primary: 'primary',
  green: 'green',
  red: 'red',
  surface: 'surface',
} as const;

export type CalcKeyBgTone = keyof typeof CALC_KEY_BG_TONES;

export const CALC_KEY_FG_TONES = {
  white: 'white',
  text: 'text',
} as const;

export type CalcKeyFgTone = keyof typeof CALC_KEY_FG_TONES;

/** Vault action button variants. */
export const VAULT_ACTION_VARIANTS = {
  primary: 'primary',
  link: 'link',
} as const;

export type VaultActionVariant = keyof typeof VAULT_ACTION_VARIANTS;

/** Backup usage tones for the photos summary bar. */
export const PHOTO_BACKUP_TONES = {
  primary: 'primary',
  warning: 'warning',
  danger: 'danger',
} as const;

export type PhotoBackupTone = keyof typeof PHOTO_BACKUP_TONES;
