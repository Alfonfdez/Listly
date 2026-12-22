import { describe, expect, it } from 'vitest';
import {
  LEGACY_MAX_QUANTITY,
  parseBackup,
  serializeBackup,
  type BackupSnapshot,
} from '../../src/database/backupFormat';
import { MAX_AMOUNT_MINOR, MAX_BACKUP_BYTES, MAX_ITEM_NAME_LENGTH, MAX_ITEM_NOTE_LENGTH, MAX_LIST_NAME_LENGTH, MAX_QUANTITY } from '../../src/constants/types';
import { MAX_PHOTO_URI_LENGTH } from '../../src/utils/photoUri';
import { ITEM_ROW, makeSnapshot } from '../helpers/backupFixture';

describe('backup format', () => {
  it('round-trips through serialize and parse', () => {
    const snapshot = makeSnapshot();
    expect(parseBackup(serializeBackup(snapshot))).toEqual(snapshot);
  });

  it('rejects invalid JSON', () => {
    expect(() => parseBackup('not json')).toThrow(
      expect.objectContaining({ code: 'invalid_json' }),
    );
  });

  it('rejects a payload that is not a Listly backup', () => {
    expect(() => parseBackup('{}')).toThrow(
      expect.objectContaining({ code: 'invalid_format' }),
    );
    expect(() => parseBackup(JSON.stringify(makeSnapshot({ app: 'Other' } as never)))).toThrow(
      expect.objectContaining({ code: 'invalid_format' }),
    );
  });

  it('rejects a malformed data payload', () => {
    const snapshot = makeSnapshot();
    const malformed = { ...snapshot, data: { ...snapshot.data, items: [{ id: 'x' }] } };
    expect(() => parseBackup(JSON.stringify(malformed))).toThrow(
      expect.objectContaining({ code: 'invalid_format' }),
    );
  });

  it('rejects a backup bigger than the byte limit before parsing it', () => {
    expect(() => parseBackup('{"app":"Listly"}', { maxBytes: 4, maxRows: 100 })).toThrow(
      expect.objectContaining({ code: 'too_large' }),
    );
  });

  it('counts UTF-8 bytes for the size cap, not UTF-16 length', () => {
    const snapshot = makeSnapshot();
    snapshot.data.lists[0].name = 'é'.repeat(MAX_LIST_NAME_LENGTH);
    const json = serializeBackup(snapshot);
    // UTF-16 length fits, but the 100 accented characters take 100 extra bytes.
    const maxBytes = json.length + 10;

    expect(() => parseBackup(json, { maxBytes, maxRows: 100 })).toThrow(
      expect.objectContaining({ code: 'too_large' }),
    );
  });

  it('rejects a backup with more rows than the limit', () => {
    expect(() => parseBackup(serializeBackup(makeSnapshot()), { maxBytes: MAX_BACKUP_BYTES, maxRows: 1 })).toThrow(
      expect.objectContaining({ code: 'too_large' }),
    );
  });

  describe('importable references', () => {
    function badSnapshot(mutate: (snapshot: BackupSnapshot) => void): string {
      const snapshot = JSON.parse(JSON.stringify(makeSnapshot())) as BackupSnapshot;
      mutate(snapshot);
      return serializeBackup(snapshot);
    }

    it('rejects a list pointing at a missing collection', () => {
      const json = badSnapshot(snapshot => {
        snapshot.data.lists[0].collection_id = 42;
      });
      expect(() => parseBackup(json)).toThrow(expect.objectContaining({ code: 'invalid_format' }));
    });

    it('rejects an item pointing at a missing list', () => {
      const json = badSnapshot(snapshot => {
        snapshot.data.items[0].list_id = 42;
      });
      expect(() => parseBackup(json)).toThrow(expect.objectContaining({ code: 'invalid_format' }));
    });

    it('rejects a vault alongside plaintext items for the same list', () => {
      const json = badSnapshot(snapshot => {
        snapshot.data.vaults = [{
          list_id: snapshot.data.lists[0].id,
          salt: 'salt',
          kdf_iterations: 600000,
          kdf_digest: 'sha512',
          kdf_version: 1,
          verifier: 'verifier',
          payload: 'ciphertext',
          updated_at: '2026-01-01 00:00:00',
        }];
      });
      expect(() => parseBackup(json)).toThrow(expect.objectContaining({ code: 'invalid_format' }));
    });

    it('accepts a vault when its list has no plaintext items', () => {
      const json = badSnapshot(snapshot => {
        snapshot.data.items = [];
        snapshot.data.vaults = [{
          list_id: snapshot.data.lists[0].id,
          salt: 'salt',
          kdf_iterations: 600000,
          kdf_digest: 'sha512',
          kdf_version: 1,
          verifier: 'verifier',
          payload: 'ciphertext',
          updated_at: '2026-01-01 00:00:00',
        }];
      });
      expect(() => parseBackup(json)).not.toThrow();
    });

    it('rejects duplicate ids in a table', () => {
      const duplicateList = badSnapshot(snapshot => {
        snapshot.data.lists.push({ ...snapshot.data.lists[0] });
      });
      expect(() => parseBackup(duplicateList)).toThrow(expect.objectContaining({ code: 'invalid_format' }));

      const duplicateItem = badSnapshot(snapshot => {
        snapshot.data.items.push({ ...snapshot.data.items[0] });
      });
      expect(() => parseBackup(duplicateItem)).toThrow(expect.objectContaining({ code: 'invalid_format' }));
    });

    it('rejects a duplicated config key', () => {
      const json = badSnapshot(snapshot => {
        snapshot.data.config.push({ ...snapshot.data.config[0] });
      });
      expect(() => parseBackup(json)).toThrow(expect.objectContaining({ code: 'invalid_format' }));
    });

    it('rejects an unknown config key', () => {
      const json = badSnapshot(snapshot => {
        snapshot.data.config.push({ key: 'unknown_setting', value: 'x' });
      });
      expect(() => parseBackup(json)).toThrow(expect.objectContaining({ code: 'invalid_format' }));
    });

    it('rejects out-of-range amounts and quantities', () => {
      const negativeAmount = badSnapshot(snapshot => {
        snapshot.data.items[0].amount_minor = -1;
      });
      const hugeAmount = badSnapshot(snapshot => {
        snapshot.data.items[0].amount_minor = MAX_AMOUNT_MINOR + 1;
      });
      const negativeQuantity = badSnapshot(snapshot => {
        snapshot.data.items[0].quantity = -1;
      });
      const hugeQuantity = badSnapshot(snapshot => {
        snapshot.data.items[0].quantity = LEGACY_MAX_QUANTITY + 1;
      });
      for (const json of [negativeAmount, hugeAmount, negativeQuantity, hugeQuantity]) {
        expect(() => parseBackup(json)).toThrow(expect.objectContaining({ code: 'invalid_format' }));
      }
    });

    it('still imports a legacy quantity above the current UI cap', () => {
      const legacy = badSnapshot(snapshot => {
        snapshot.data.items[0].quantity = MAX_QUANTITY + 1;
      });
      expect(parseBackup(legacy).data.items[0].quantity).toBe(MAX_QUANTITY + 1);
    });

    it('rejects oversized names and notes', () => {
      const longName = badSnapshot(snapshot => {
        snapshot.data.items[0].name = 'x'.repeat(MAX_ITEM_NAME_LENGTH + 1);
      });
      const longNote = badSnapshot(snapshot => {
        snapshot.data.items[0].note = 'x'.repeat(MAX_ITEM_NOTE_LENGTH + 1);
      });
      const longListName = badSnapshot(snapshot => {
        snapshot.data.lists[0].name = 'x'.repeat(MAX_LIST_NAME_LENGTH + 1);
      });
      for (const json of [longName, longNote, longListName]) {
        expect(() => parseBackup(json)).toThrow(expect.objectContaining({ code: 'invalid_format' }));
      }
    });

    it('rejects colours that are not hex', () => {
      const badListColor = badSnapshot(snapshot => {
        snapshot.data.lists[0].color = 'red';
      });
      const badCollectionColor = badSnapshot(snapshot => {
        snapshot.data.collections = [{
          id: 2,
          name: 'Home',
          color: '#12',
          icon: 'folder-outline',
          created_at: '2026-01-01 00:00:00',
          position: 0,
          pinned: 0,
        }];
      });
      for (const json of [badListColor, badCollectionColor]) {
        expect(() => parseBackup(json)).toThrow(expect.objectContaining({ code: 'invalid_format' }));
      }
    });
  });

  it('accepts app photos and web data urls in an imported item', () => {
    const hashed = `file:///data/user/0/com.listly.app/files/item_photo_${'a'.repeat(64)}.jpg`;
    const snapshot = makeSnapshot({
      data: {
        ...makeSnapshot().data,
        items: [
          {
            ...ITEM_ROW,
            pictures: JSON.stringify([
              'file:///data/user/0/com.listly.app/files/item_photo_1700000000000_1.jpg',
              hashed,
              'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
            ]),
          },
        ],
      },
    });

    expect(() => parseBackup(serializeBackup(snapshot))).not.toThrow();
  });

  it('round-trips the embedded photo payload', () => {
    const photo = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
    const snapshot = makeSnapshot({
      data: {
        ...makeSnapshot().data,
        photos: {
          'item_photo_1700000000000_1.jpg': photo,
          [`item_photo_${'a'.repeat(64)}.jpg`]: photo,
        },
      },
    });

    expect(parseBackup(serializeBackup(snapshot)).data.photos).toEqual(snapshot.data.photos);
  });

  it('accepts a format-1 backup without the photo payload', () => {
    const snapshot = makeSnapshot();
    const { photos: _photos, ...data } = snapshot.data;
    const json = JSON.stringify({ ...snapshot, formatVersion: 1, data });

    const parsed = parseBackup(json);
    expect(parsed.data.photos).toEqual({});
  });

  it('rejects unsafe embedded photos', () => {
    const base = makeSnapshot();
    const withPhotos = (photos: Record<string, string>) =>
      serializeBackup({ ...base, data: { ...base.data, photos } });

    expect(() => parseBackup(withPhotos({ '../item_photo_1_1.jpg': 'data:image/jpeg;base64,AA' })))
      .toThrow(expect.objectContaining({ code: 'invalid_format' }));
    expect(() => parseBackup(withPhotos({ 'item_photo_1_1.jpg': 'https://example.com/a.jpg' })))
      .toThrow(expect.objectContaining({ code: 'invalid_format' }));
    expect(() => parseBackup(withPhotos({
      'item_photo_1_1.jpg': `data:image/jpeg;base64,${'A'.repeat(MAX_PHOTO_URI_LENGTH)}`,
    }))).toThrow(expect.objectContaining({ code: 'invalid_format' }));
  });

  it('rejects imported pictures that are not app photos', () => {
    const base = makeSnapshot();
    const withPictures = (pictures: string) =>
      serializeBackup({
        ...base,
        data: { ...base.data, items: [{ ...ITEM_ROW, pictures }] },
      });

    // An arbitrary path the app must not be able to touch later.
    expect(() => parseBackup(withPictures(JSON.stringify(['file:///data/user/0/com.listly.app/databases/listly.db']))))
      .toThrow(expect.objectContaining({ code: 'invalid_format' }));
    expect(() => parseBackup(withPictures(JSON.stringify(['not-a-uri']))))
      .toThrow(expect.objectContaining({ code: 'invalid_format' }));
    // Non-string entries must fail validation instead of throwing a TypeError.
    expect(() => parseBackup(withPictures(JSON.stringify([null]))))
      .toThrow(expect.objectContaining({ code: 'invalid_format' }));
    expect(() => parseBackup(withPictures(JSON.stringify([1]))))
      .toThrow(expect.objectContaining({ code: 'invalid_format' }));
    // More photos than the UI can create.
    expect(() =>
      parseBackup(withPictures(JSON.stringify([
        'data:image/jpeg;base64,AA',
        'data:image/jpeg;base64,BB',
        'data:image/jpeg;base64,CC',
        'data:image/jpeg;base64,DD',
      ]))))
      .toThrow(expect.objectContaining({ code: 'invalid_format' }));
  });
});
