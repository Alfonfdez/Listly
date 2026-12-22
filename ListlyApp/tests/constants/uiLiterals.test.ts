import { describe, expect, it } from 'vitest';
import { SPACING } from '../../src/constants/layout';
import {
  ACTION_TONES,
  CALC_KEY_BG_TONES,
  CALC_KEY_FG_TONES,
  CALCULATOR_TRIGGER_VARIANTS,
  MODAL_FOOTER_CONFIRM_BG,
  MODAL_FOOTER_CONFIRM_FG,
  MODAL_FOOTER_SECONDARY,
  MODAL_MESSAGE_SIZES,
  MODAL_MESSAGE_TONES,
  MODAL_TONES,
  NUMERIC_FIELDS_VARIANTS,
  NUMERIC_LAYOUTS,
  PHOTO_BACKUP_TONES,
  PHOTO_DELETE_TARGET_KINDS,
  SETTINGS_PICKERS,
  VAULT_ACTION_VARIANTS,
} from '../../src/constants/types';
import { CURRENCY_IDS, CURRENCY_OPTIONS } from '../../src/constants/currencies';
import { ITEM_NAME_DUPLICATE } from '../../src/constants/domainErrors';
import { PHOTO_CARD_KEYS } from '../../src/utils/photoBands';
import { LISTS_DELETE_INTENTS } from '../../src/utils/listsSelection';

describe('UI literal constants', () => {
  it('pins the shared spacing scale', () => {
    expect(SPACING).toEqual({
      xxs: 2,
      xs: 4,
      xsMid: 6,
      sm: 8,
      smMid: 10,
      md: 12,
      mdMid: 14,
      lg: 16,
      xl: 20,
      xxl: 24,
      xxxl: 32,
    });
  });

  it('pins the modal message tones and keeps them unique', () => {
    expect(MODAL_MESSAGE_TONES).toEqual({ secondary: 'secondary', danger: 'danger' });
    expect(MODAL_MESSAGE_SIZES).toEqual({ body: 'body', label: 'label' });
    const values = Object.values(MODAL_MESSAGE_TONES);
    expect(new Set(values).size).toBe(values.length);
  });

  it('pins the action button tones', () => {
    expect(ACTION_TONES).toEqual({
      primary: 'primary',
      danger: 'danger',
      warning: 'warning',
    });
  });

  it('pins the numeric layout, photo delete and item duplicate tokens', () => {
    expect(NUMERIC_LAYOUTS).toEqual({ inline: 'inline', stacked: 'stacked', wide: 'wide' });
    expect(NUMERIC_FIELDS_VARIANTS).toEqual({ add: 'add', form: 'form' });
    expect(PHOTO_DELETE_TARGET_KINDS).toEqual({ refs: 'refs', uris: 'uris', empty: 'empty' });
    expect(CALCULATOR_TRIGGER_VARIANTS).toEqual({ field: 'field', inline: 'inline' });
    expect(SETTINGS_PICKERS).toEqual({ language: 'language', currency: 'currency', format: 'format' });
    expect(ITEM_NAME_DUPLICATE).toBe('item_name_duplicate');
  });

  it('derives currency ids from the single currency option table', () => {
    expect(CURRENCY_IDS).toEqual(CURRENCY_OPTIONS.map(option => option.id));
    expect(new Set(CURRENCY_IDS).size).toBe(CURRENCY_IDS.length);
  });

  it('pins the modal footer secondary and confirm role constants', () => {
    expect(MODAL_FOOTER_SECONDARY).toEqual({ close: 'close', cancel: 'cancel' });
    expect(MODAL_FOOTER_CONFIRM_BG).toEqual({
      surface: 'surface',
      danger: 'danger',
      primary: 'primary',
    });
    expect(MODAL_FOOTER_CONFIRM_FG).toEqual({
      textSecondary: 'textSecondary',
      background: 'background',
    });
  });

  it('pins the photo card key prefixes', () => {
    expect(PHOTO_CARD_KEYS).toEqual({
      collectionPrefix: 'collection-',
      standalone: 'standalone',
    });
  });

  it('pins the modal, calculator, vault, photo backup and list intent tokens', () => {
    expect(MODAL_TONES).toEqual({
      primary: 'primary',
      accent: 'accent',
      warning: 'warning',
      danger: 'danger',
      neutral: 'neutral',
    });
    expect(CALC_KEY_BG_TONES).toEqual({
      primary: 'primary',
      green: 'green',
      red: 'red',
      surface: 'surface',
    });
    expect(CALC_KEY_FG_TONES).toEqual({ white: 'white', text: 'text' });
    expect(VAULT_ACTION_VARIANTS).toEqual({ primary: 'primary', link: 'link' });
    expect(PHOTO_BACKUP_TONES).toEqual({
      primary: 'primary',
      warning: 'warning',
      danger: 'danger',
    });
    expect(LISTS_DELETE_INTENTS).toEqual({
      list: 'list',
      collection: 'collection',
      combined: 'combined',
    });
  });
});
