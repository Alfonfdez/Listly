import { describe, expect, it } from 'vitest';
import {
  MAX_PHOTO_URI_LENGTH,
  dataUriPayload,
  isDataPhotoUri,
  isFilePhotoUri,
  isImportablePhotoUri,
  isPhotoFileName,
  parsePhotoField,
  parsePhotoFilePath,
} from '../../src/utils/photoUri';

const DATA_URI = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
const HASH = 'a'.repeat(64);

describe('photoUri', () => {
  describe('isPhotoFileName', () => {
    it('accepts the names the app generates', () => {
      expect(isPhotoFileName('item_photo_1700000000000_1.jpg')).toBe(true);
      expect(isPhotoFileName('item_photo_1700000000000_12.png')).toBe(true);
      expect(isPhotoFileName('item_photo_1700000000000_3.webp')).toBe(true);
      expect(isPhotoFileName(`item_photo_${HASH}.jpg`)).toBe(true);
    });

    it('rejects other names', () => {
      expect(isPhotoFileName('photo_1_1.jpg')).toBe(false);
      expect(isPhotoFileName('item_photo_1_1.gif')).toBe(false);
      expect(isPhotoFileName('item_photo_1_1.jpg.exe')).toBe(false);
      expect(isPhotoFileName('item_photo_a_1.jpg')).toBe(false);
      expect(isPhotoFileName(`item_photo_${HASH.slice(1)}.jpg`)).toBe(false);
      expect(isPhotoFileName(`item_photo_${'z'.repeat(64)}.jpg`)).toBe(false);
    });
  });

  describe('parsePhotoFilePath', () => {
    it('splits a file uri into path and name', () => {
      expect(parsePhotoFilePath('file:///docs/item_photo_1_2.jpg')).toEqual({
        path: '/docs/item_photo_1_2.jpg',
        name: 'item_photo_1_2.jpg',
      });
      expect(parsePhotoFilePath(`file:///docs/item_photo_${HASH}.jpg`)).toEqual({
        path: `/docs/item_photo_${HASH}.jpg`,
        name: `item_photo_${HASH}.jpg`,
      });
    });

    it('rejects non-file schemes, traversal and foreign names', () => {
      expect(parsePhotoFilePath('https://x.dev/item_photo_1_2.jpg')).toBeNull();
      expect(parsePhotoFilePath('file:///docs/../item_photo_1_2.jpg')).toBeNull();
      expect(parsePhotoFilePath('file:///docs/other.jpg')).toBeNull();
    });
  });

  describe('isDataPhotoUri', () => {
    it('accepts base64 image data uris only', () => {
      expect(isDataPhotoUri(DATA_URI)).toBe(true);
      expect(isDataPhotoUri('data:image/png;base64,AAA')).toBe(true);
      expect(isDataPhotoUri('data:text/plain;base64,AAA')).toBe(false);
      expect(isDataPhotoUri('data:image/jpeg,not-base64')).toBe(false);
    });
  });

  describe('dataUriPayload', () => {
    it('returns the base64 payload after the marker', () => {
      expect(dataUriPayload(DATA_URI)).toBe('/9j/4AAQSkZJRg==');
      expect(dataUriPayload('data:image/png;base64,AAA')).toBe('AAA');
    });

    it('rejects non-base64 data uris and other schemes', () => {
      expect(dataUriPayload('data:image/jpeg,not-base64')).toBeNull();
      expect(dataUriPayload('file:///docs/item_photo_1_2.jpg')).toBeNull();
      expect(dataUriPayload('')).toBeNull();
    });
  });

  describe('isImportablePhotoUri', () => {
    it('accepts data uris and app photo file names', () => {
      expect(isImportablePhotoUri(DATA_URI)).toBe(true);
      expect(isImportablePhotoUri('file:///anywhere/item_photo_1_2.jpg')).toBe(true);
    });

    it('rejects anything else and oversized values', () => {
      expect(isImportablePhotoUri('file:///docs/other.jpg')).toBe(false);
      expect(isImportablePhotoUri('not-a-uri')).toBe(false);
      expect(isImportablePhotoUri(`data:image/jpeg;base64,${'A'.repeat(MAX_PHOTO_URI_LENGTH)}`)).toBe(false);
    });
  });

  describe('isFilePhotoUri', () => {
    it('matches file uris named like app photos', () => {
      expect(isFilePhotoUri('file:///docs/item_photo_1_2.jpg')).toBe(true);
      expect(isFilePhotoUri('file:///docs/other.jpg')).toBe(false);
    });
  });

  describe('parsePhotoField', () => {
    it('reads a JSON array and legacy bare values', () => {
      expect(parsePhotoField('["file://a","file://b"]')).toEqual(['file://a', 'file://b']);
      expect(parsePhotoField('file://legacy')).toEqual(['file://legacy']);
      expect(parsePhotoField('not-json')).toEqual(['not-json']);
      expect(parsePhotoField(null)).toEqual([]);
    });
  });
});
