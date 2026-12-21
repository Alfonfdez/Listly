import { describe, expect, it } from 'vitest';
import {
  DOMAIN_ERRORS,
  invalidInsertRowMessage,
} from '../../src/constants/domainErrors';
import {
  ENTITY_KINDS,
  MODAL_FOOTER_VARIANTS,
  MODAL_TONES,
  SELECTION_ACTION_VARIANTS,
} from '../../src/constants/types';

describe('domain literal constants', () => {
  it('pins the shared domain error messages', () => {
    expect(DOMAIN_ERRORS).toEqual({
      lockedCopy: 'Cannot copy items from or into a locked list',
      selfMerge: 'Cannot merge a list into itself',
      vaultNotFound: 'vault not found',
      vaultPayloadInvalid: 'vault payload is not a list',
      vaultPhotosNotAllowed: 'locked lists cannot contain photos',
      nestedTransaction: 'Nested transaction detected; runExclusive serializes transactions',
      itemNameDuplicate: 'An item with this name already exists',
      photoEncode: 'Photo could not be encoded',
    });
  });

  it('interpolates the table name in the invalid insert row message', () => {
    expect(invalidInsertRowMessage('lists')).toBe('Insert into lists did not return a valid row');
    expect(invalidInsertRowMessage('items')).toBe('Insert into items did not return a valid row');
  });

  it('pins the modal tones and keeps them unique', () => {
    expect(MODAL_TONES).toEqual({
      primary: 'primary',
      accent: 'accent',
      warning: 'warning',
      danger: 'danger',
      neutral: 'neutral',
    });
    const values = Object.values(MODAL_TONES);
    expect(new Set(values).size).toBe(values.length);
  });

  it('pins the modal footer variants', () => {
    expect(MODAL_FOOTER_VARIANTS).toEqual({ neutral: 'neutral', confirm: 'confirm' });
  });

  it('pins the selection action variants and entity kinds', () => {
    expect(SELECTION_ACTION_VARIANTS).toEqual({
      delete: 'delete',
      pin: 'pin',
      cancel: 'cancel',
    });
    expect(ENTITY_KINDS).toEqual({ list: 'list', collection: 'collection' });
  });
});
