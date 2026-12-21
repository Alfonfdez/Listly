// Generates the committed phone battery-test backup fixture.
//
// Run from ListlyApp/:
//   node scripts/generate-phone-fixture.mjs
//   node scripts/generate-phone-fixture.mjs --out <path>
//
// The output is deterministic: fixed timestamps, fixed JPEG bytes and
// content-addressed photo file names. tests/tooling/phoneBatteryFixture.test.ts
// validates the committed JSON through parseBackup and checks that it matches
// this generator.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_OUT = path.join(here, 'fixtures', 'phone-battery.json');

// 16x16 solid JPEGs (red, blue, green), small enough to keep the fixture light.
const PHOTO_RED = '/9j/2wBDAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0VFhEYIx8lJCIfIiEmKzcvJik0KSEiMEExNDk7Pj4+JS5ESUM8SDc9Pjv/2wBDAQoLCw4NDhwQEBw7KCIoOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozv/wAARCAAQABADASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAX/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAABQf/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCeAJUB/9k=';
const PHOTO_BLUE = '/9j/2wBDAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0VFhEYIx8lJCIfIiEmKzcvJik0KSEiMEExNDk7Pj4+JS5ESUM8SDc9Pjv/2wBDAQoLCw4NDhwQEBw7KCIoOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozv/wAARCAAQABADASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAX/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAABQb/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCeAsgj/9k=';
const PHOTO_GREEN = '/9j/2wBDAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0VFhEYIx8lJCIfIiEmKzcvJik0KSEiMEExNDk7Pj4+JS5ESUM8SDc9Pjv/2wBDAQoLCw4NDhwQEBw7KCIoOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozv/wAARCAAQABADASIAAhEBAxEB/8QAFAABAAAAAAAAAAAAAAAAAAAAAP/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAVAQEBAAAAAAAAAAAAAAAAAAAFBv/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/AAA5Mv/Z';

const APP_FILES = 'file:///data/user/0/com.listly.app/files/';
const LEGACY_PHOTO_NAME = 'item_photo_1700000000001_1.jpg';
const MISSING_PHOTO_NAME = `item_photo_${'a'.repeat(64)}.jpg`;

function hashOf(base64) {
  // Matches platformCrypto.sha256Hex(base64): the app names photos by the
  // SHA-256 of the stored base64 string (spec 043), not the decoded bytes.
  return createHash('sha256').update(base64).digest('hex');
}

const RED_NAME = `item_photo_${hashOf(PHOTO_RED)}.jpg`;
const BLUE_NAME = `item_photo_${hashOf(PHOTO_BLUE)}.jpg`;
const GREEN_NAME = `item_photo_${hashOf(PHOTO_GREEN)}.jpg`;

const dataUri = base64 => `data:image/jpeg;base64,${base64}`;
const fileUri = name => `${APP_FILES}${name}`;
const pictures = (...names) => JSON.stringify(names.map(fileUri));

function makeCollection(id, name, color, icon, position, options = {}) {
  return {
    id,
    name,
    color,
    icon,
    created_at: options.createdAt ?? '2026-12-01 09:00:00',
    position,
    pinned: options.pinned ?? 0,
    updated_at: options.updatedAt ?? null,
  };
}

function makeList(id, name, color, icon, position, options = {}) {
  return {
    id,
    name,
    color,
    icon,
    created_at: options.createdAt ?? '2026-12-01 10:00:00',
    position,
    pinned: options.pinned ?? 0,
    kind: options.kind ?? 'standard',
    collection_id: options.collectionId ?? null,
    currency: options.currency ?? null,
    amount_format: options.amountFormat ?? null,
    updated_at: options.updatedAt ?? null,
  };
}

function makeItem(id, listId, name, position, createdAt, options = {}) {
  return {
    id,
    list_id: listId,
    name,
    checked: options.checked ?? 0,
    note: options.note ?? null,
    position,
    created_at: createdAt,
    updated_at: options.updatedAt ?? createdAt,
    pictures: options.pictures ?? null,
    amount_minor: options.amountMinor ?? null,
    quantity: options.quantity ?? 0,
  };
}

export function buildPhoneBatteryFixture() {
  return {
    app: 'Listly',
    kind: 'backup',
    formatVersion: 2,
    exportedAt: '2026-12-21T10:00:00.000Z',
    schema: 11,
    data: {
      collections: [
        makeCollection(1, 'Home', '#22D3EE', 'home-outline', 0, {
          pinned: 1,
          updatedAt: '2026-12-02 10:30:00',
        }),
        makeCollection(2, 'Work', '#A855F7', 'briefcase-outline', 1, {
          createdAt: '2026-12-01 09:05:00',
        }),
        makeCollection(3, 'Empty collection', '#34D399', 'albums-outline', 2, {
          createdAt: '2026-12-01 09:10:00',
        }),
        makeCollection(4, 'Long collection name for wrapping checks', '#FBBF24', 'star-outline', 3, {
          createdAt: '2026-12-01 09:15:00',
        }),
      ],
      lists: [
        makeList(1, 'Groceries', '#34D399', 'cart-outline', 0, {
          pinned: 1,
          collectionId: 1,
          updatedAt: '2026-12-03 11:45:00',
        }),
        makeList(2, 'Budget', '#F87171', 'wallet-outline', 1, {
          createdAt: '2026-12-01 10:05:00',
          kind: 'numeric',
          collectionId: 1,
          currency: 'currency_usd',
          amountFormat: 'dot',
        }),
        makeList(3, 'Packing', '#FBBF24', 'briefcase-outline', 0, {
          createdAt: '2026-12-01 10:10:00',
          collectionId: 2,
        }),
        makeList(4, 'Someday', '#38BDF8', 'star-outline', 0, {
          createdAt: '2026-12-01 10:15:00',
          pinned: 1,
        }),
        makeList(5, 'Books to read', '#A78BFA', 'book-outline', 1, {
          createdAt: '2026-12-01 10:20:00',
        }),
        makeList(6, 'Fuel', '#22D3EE', 'wallet-outline', 2, {
          createdAt: '2026-12-01 10:25:00',
          kind: 'numeric',
        }),
        makeList(7, 'Locked diary', '#F472B6', 'heart-outline', 3, {
          createdAt: '2026-12-01 10:30:00',
        }),
        makeList(8, 'To lock', '#A3E635', 'list-outline', 4, {
          createdAt: '2026-12-01 10:35:00',
        }),
      ],
      items: [
        makeItem(1, 1, 'Milk', 0, '2026-12-01 11:00:00', {
          checked: 1,
          note: 'Semi-skimmed, two bottles',
          updatedAt: '2026-12-02 08:00:00',
        }),
        makeItem(2, 1, 'Sourdough bread', 1, '2026-12-01 11:05:00', {
          note: 'Ask for the seeded loaf',
        }),
        makeItem(3, 1, 'Organic bananas and seasonal fruit basket for the weekend', 2, '2026-12-01 11:10:00', {
          note: 'Line one of a long note that should scroll inside the viewer.\nLine two with more details and a second paragraph.\nLine three.\nLine four.\nLine five.',
        }),
        makeItem(4, 1, 'Eggs', 3, '2026-12-01 11:15:00', {
          checked: 1,
          pictures: pictures(RED_NAME, BLUE_NAME, GREEN_NAME),
        }),
        makeItem(5, 1, 'Coffee beans', 4, '2026-12-01 11:20:00', {
          checked: 1,
          note: 'Shared photo item',
          pictures: pictures(RED_NAME),
        }),
        makeItem(6, 1, 'Olive oil', 5, '2026-12-01 11:25:00', {
          pictures: pictures(LEGACY_PHOTO_NAME),
        }),
        makeItem(7, 1, 'Tap water', 6, '2026-12-01 11:30:00', {
          note: 'Missing photo reference',
          pictures: pictures(MISSING_PHOTO_NAME),
        }),
        makeItem(8, 1, 'Dish soap', 7, '2026-12-01 11:35:00', { checked: 1 }),

        makeItem(9, 2, 'Rent', 0, '2026-12-01 12:00:00', {
          checked: 1,
          amountMinor: 120000,
          quantity: 1,
        }),
        makeItem(10, 2, 'Coffee beans', 1, '2026-12-01 12:05:00', {
          note: 'Calculator check',
          amountMinor: 1299,
          quantity: 3,
        }),
        makeItem(11, 2, 'Internet', 2, '2026-12-01 12:10:00', {
          checked: 1,
          amountMinor: 3999,
          quantity: 1,
        }),
        makeItem(12, 2, 'Gym', 3, '2026-12-01 12:15:00', {
          amountMinor: 2999,
          quantity: 1,
        }),
        makeItem(13, 2, 'No amount item', 4, '2026-12-01 12:20:00'),

        makeItem(14, 3, 'Passport', 0, '2026-12-01 13:00:00', {
          checked: 1,
          note: 'Check expiry date',
        }),
        makeItem(15, 3, 'Charger', 1, '2026-12-01 13:05:00', { checked: 1 }),
        makeItem(16, 3, 'Toothbrush', 2, '2026-12-01 13:10:00', { checked: 1 }),

        makeItem(17, 4, 'Learn Japanese', 0, '2026-12-01 14:00:00', {
          note: 'Start with hiragana',
        }),
        makeItem(18, 4, 'Build a shelf', 1, '2026-12-01 14:05:00'),

        makeItem(19, 5, 'Dune', 0, '2026-12-01 15:00:00', {
          checked: 1,
          note: 'Read in December',
        }),
        makeItem(20, 5, 'The Left Hand of Darkness', 1, '2026-12-01 15:05:00'),
        makeItem(21, 5, 'Project Hail Mary', 2, '2026-12-01 15:10:00', {
          note: 'Lent by a friend',
        }),

        makeItem(22, 6, 'Full tank', 0, '2026-12-01 16:00:00', {
          note: 'Diesel',
          amountMinor: 8500,
          quantity: 1,
        }),
        makeItem(23, 6, 'Max amount item', 1, '2026-12-01 16:05:00', {
          amountMinor: 99999999,
          quantity: 1,
        }),
        makeItem(24, 6, 'Max quantity item', 2, '2026-12-01 16:10:00', {
          amountMinor: 100,
          quantity: 9999,
        }),

        makeItem(25, 7, 'Morning pages', 0, '2026-12-01 17:00:00', {
          note: 'Private note one',
        }),
        makeItem(26, 7, 'Ideas', 1, '2026-12-01 17:05:00', {
          checked: 1,
          note: 'Private note two',
        }),
        makeItem(27, 7, 'Gratitude', 2, '2026-12-01 17:10:00'),

        makeItem(28, 8, 'Draft item', 0, '2026-12-01 18:00:00'),
        makeItem(29, 8, 'Another draft', 1, '2026-12-01 18:05:00'),
      ],
      vaults: [],
      config: [
        { key: 'theme', value: 'dark' },
        { key: 'language', value: 'en' },
        { key: 'text_size', value: 'medium' },
        { key: 'currency', value: 'currency_euro' },
        { key: 'amount_format', value: 'comma' },
        { key: 'home_collections_layout', value: 'grid' },
        { key: 'home_lists_layout', value: 'grid' },
        { key: 'collections_layout', value: 'grid' },
        { key: 'collection_detail_layout', value: 'list' },
        { key: 'lists_layout', value: 'list' },
        { key: 'show_notes', value: 'true' },
        { key: 'show_photos', value: 'true' },
        { key: 'edit_show_notes', value: 'true' },
        { key: 'edit_show_photos', value: 'true' },
        { key: 'show_notes_numeric', value: 'true' },
        { key: 'show_photos_numeric', value: 'true' },
        { key: 'edit_show_notes_numeric', value: 'true' },
        { key: 'edit_show_photos_numeric', value: 'true' },
      ],
      photos: {
        [RED_NAME]: dataUri(PHOTO_RED),
        [BLUE_NAME]: dataUri(PHOTO_BLUE),
        [GREEN_NAME]: dataUri(PHOTO_GREEN),
        [LEGACY_PHOTO_NAME]: dataUri(PHOTO_RED),
      },
    },
  };
}

export function serializePhoneBatteryFixture() {
  return `${JSON.stringify(buildPhoneBatteryFixture(), null, 2).replace(/\n/g, '\r\n')}\r\n`;
}

function parseOutArg(argv) {
  const index = argv.indexOf('--out');
  if (index < 0) return DEFAULT_OUT;
  const value = argv[index + 1];
  if (!value) throw new Error('Missing path after --out');
  return path.resolve(value);
}

const isMain = process.argv[1] !== undefined
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const out = parseOutArg(process.argv.slice(2));
  mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(out, serializePhoneBatteryFixture(), 'utf8');
  console.log(`wrote ${path.relative(process.cwd(), out)}`);
}
