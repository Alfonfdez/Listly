import type { IconName } from './types';

export const ICONS: {
  collection: IconName;
  list: IconName;
  numeric: IconName;
  edit: IconName;
  notFound: IconName;
  removeFromCollection: IconName;
  lock: IconName;
  lockFilled: IconName;
  unlock: IconName;
  removeLock: IconName;
  key: IconName;
  copyNames: IconName;
  copyNotes: IconName;
  copyToList: IconName;
  duplicate: IconName;
  copied: IconName;
  merge: IconName;
  delete: IconName;
  more: IconName;
  add: IconName;
  info: IconName;
  warning: IconName;
  color: IconName;
  image: IconName;
  language: IconName;
  cash: IconName;
  sort: IconName;
  sortAsc: IconName;
  sortDesc: IconName;
  time: IconName;
  calculator: IconName;
  backspace: IconName;
  chevronDown: IconName;
  chevronForward: IconName;
  chevronForwardOutline: IconName;
  menu: IconName;
  alertCircle: IconName;
  camera: IconName;
  images: IconName;
  search: IconName;
  closeCircle: IconName;
  close: IconName;
  star: IconName;
  starOutline: IconName;
  checkmarkCircle: IconName;
  checkmark: IconName;
  plus: IconName;
  minus: IconName;
  searchFilled: IconName;
  closeFilled: IconName;
  share: IconName;
  download: IconName;
  refresh: IconName;
  ellipseOutline: IconName;
  squareOutline: IconName;
  checkboxFilled: IconName;
  radioSelected: IconName;
  radioUnselected: IconName;
  home: IconName;
  settings: IconName;
  checkbox: IconName;
  appearance: IconName;
  regional: IconName;
  personalization: IconName;
  data: IconName;
  completeAll: IconName;
  uncompleteAll: IconName;
  clearCompleted: IconName;
  move: IconName;
  themeDark: IconName;
  themeLight: IconName;
  themeSystem: IconName;
} = {
  collection: 'albums-outline',
  list: 'list-outline',
  numeric: 'calculator-outline',
  edit: 'create-outline',
  notFound: 'help-circle-outline',
  removeFromCollection: 'arrow-undo-outline',
  lock: 'lock-closed-outline',
  lockFilled: 'lock-closed',
  unlock: 'lock-open-outline',
  removeLock: 'lock-open-outline',
  key: 'key-outline',
  copyNames: 'copy-outline',
  copyNotes: 'reader-outline',
  copyToList: 'duplicate-outline',
  duplicate: 'documents-outline',
  copied: 'checkmark',
  merge: 'git-merge-outline',
  delete: 'trash-outline',
  more: 'ellipsis-horizontal',
  add: 'add-circle-outline',
  info: 'information-circle-outline',
  warning: 'warning-outline',
  color: 'color-palette-outline',
  image: 'image-outline',
  language: 'language-outline',
  cash: 'cash-outline',
  sort: 'swap-vertical',
  sortAsc: 'arrow-up',
  sortDesc: 'arrow-down',
  time: 'time-outline',
  calculator: 'calculator-outline',
  backspace: 'backspace-outline',
  chevronDown: 'chevron-down',
  chevronForward: 'chevron-forward',
  chevronForwardOutline: 'chevron-forward-outline',
  menu: 'menu-outline',
  alertCircle: 'alert-circle-outline',
  camera: 'camera-outline',
  images: 'images-outline',
  search: 'search-outline',
  closeCircle: 'close-circle',
  close: 'close-outline',
  star: 'star',
  starOutline: 'star-outline',
  checkmarkCircle: 'checkmark-circle',
  checkmark: 'checkmark',
  plus: 'add',
  minus: 'remove',
  searchFilled: 'search',
  closeFilled: 'close',
  share: 'share-outline',
  download: 'download-outline',
  refresh: 'refresh-outline',
  ellipseOutline: 'ellipse-outline',
  squareOutline: 'square-outline',
  checkboxFilled: 'checkbox',
  radioSelected: 'radio-button-on',
  radioUnselected: 'radio-button-off',
  home: 'home-outline',
  settings: 'settings-outline',
  checkbox: 'checkbox-outline',
  appearance: 'color-palette-outline',
  regional: 'globe-outline',
  personalization: 'options-outline',
  data: 'server-outline',
  completeAll: 'checkmark-done-outline',
  uncompleteAll: 'square-outline',
  clearCompleted: 'close-circle-outline',
  move: 'move-outline',
  themeDark: 'moon',
  themeLight: 'sunny',
  themeSystem: 'phone-portrait-outline',
};

/**
 * Icon glyph sizes by role. Values are unchanged from the previous literals;
 * the names document the intent (badge vs control vs header action).
 */
export const ICON_SIZES = {
  meta: 11, // dense date/time marks (entity metadata)
  xxs: 14, // selection check inside a compact box
  xs: 16, // inline marks, compact badges, secondary actions
  sm: 18, // controls and picker rows
  md: 20, // row actions, trailing icons, step buttons
  lg: 22, // settings rows, checkbox icons, entity tile badges
  xl: 24, // header glyphs, item checkbox
  xxl: 28, // FAB and fullscreen close
  hero: 40, // vault lock badge
} as const;
