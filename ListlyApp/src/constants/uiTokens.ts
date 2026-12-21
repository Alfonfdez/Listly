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
