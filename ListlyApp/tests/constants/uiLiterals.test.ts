import { describe, expect, it } from 'vitest';
import { SPACING } from '../../src/constants/layout';
import { ACTION_TONES, MODAL_MESSAGE_SIZES, MODAL_MESSAGE_TONES } from '../../src/constants/types';
import {
  MODAL_FOOTER_CONFIRM_BG,
  MODAL_FOOTER_CONFIRM_FG,
  MODAL_FOOTER_SECONDARY,
} from '../../src/utils/modalFooter';
import { PHOTO_CARD_KEYS } from '../../src/utils/photoBands';

describe('UI literal constants', () => {
  it('pins the shared spacing scale', () => {
    expect(SPACING).toEqual({
      xs: 4,
      sm: 8,
      md: 12,
      lg: 16,
      xl: 20,
      xxl: 24,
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
});
