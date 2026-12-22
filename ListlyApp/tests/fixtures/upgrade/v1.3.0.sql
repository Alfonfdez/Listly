-- Listly 1.3.0 database fixture (schema version 10).
--
-- Frozen snapshot of the shape a v1.3.0 install leaves on disk: the schema-9
-- canonical DDL plus migration 010 (per-list currency/amount_format), without
-- the schema-11 entity updated_at columns. Replayed by
-- `tests/database/upgrade.test.ts` to prove the 10 -> 11 upgrade keeps data.
--
-- Do not regenerate or edit it. A future release with a schema change adds a
-- new fixture instead of changing this one.
PRAGMA user_version = 10;

CREATE TABLE IF NOT EXISTS collections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  color TEXT NOT NULL,
  icon TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  position INTEGER NOT NULL DEFAULT 0,
  pinned INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS lists (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  color TEXT NOT NULL,
  icon TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  position INTEGER NOT NULL DEFAULT 0,
  pinned INTEGER NOT NULL DEFAULT 0,
  kind TEXT NOT NULL DEFAULT 'standard',
  collection_id INTEGER,
  currency TEXT,
  amount_format TEXT,
  FOREIGN KEY (collection_id) REFERENCES collections(id)
);

CREATE TABLE IF NOT EXISTS items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  list_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  checked INTEGER NOT NULL DEFAULT 0,
  note TEXT,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  pictures TEXT,
  amount_minor INTEGER,
  quantity INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (list_id) REFERENCES lists(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS vaults (
  list_id INTEGER PRIMARY KEY,
  salt TEXT NOT NULL,
  kdf_iterations INTEGER NOT NULL,
  kdf_digest TEXT NOT NULL,
  kdf_version INTEGER NOT NULL,
  verifier TEXT NOT NULL,
  payload TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  FOREIGN KEY (list_id) REFERENCES lists(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS items_list_id ON items(list_id);
CREATE INDEX IF NOT EXISTS items_list_position ON items(list_id, position);
CREATE INDEX IF NOT EXISTS items_name_idx ON items(name COLLATE NOCASE);
CREATE INDEX IF NOT EXISTS lists_name_idx ON lists(name COLLATE NOCASE);
CREATE INDEX IF NOT EXISTS lists_collection_id ON lists(collection_id);
CREATE INDEX IF NOT EXISTS lists_position ON lists(position);
CREATE INDEX IF NOT EXISTS collections_position ON collections(position);

INSERT INTO collections (id, name, color, icon, created_at, position, pinned) VALUES
  (1, 'Home', '#22D3EE', 'home-outline', '2026-11-18 09:00:00', 0, 1),
  (2, 'Work', '#A855F7', 'briefcase-outline', '2026-11-18 09:05:00', 1, 0);

INSERT INTO lists (id, name, color, icon, created_at, position, pinned, kind, collection_id, currency, amount_format) VALUES
  (1, 'Groceries', '#34D399', 'cart-outline', '2026-11-18 09:10:00', 0, 1, 'standard', 1, NULL, NULL),
  (2, 'Budget', '#F87171', 'wallet-outline', '2026-11-19 08:30:00', 1, 0, 'numeric', 1, 'currency_euro', 'comma'),
  (3, 'Packing', '#FBBF24', 'briefcase-outline', '2026-11-20 18:40:00', 2, 0, 'standard', 2, NULL, NULL),
  (4, 'Someday', '#38BDF8', 'star-outline', '2026-11-21 12:00:00', 3, 0, 'standard', NULL, NULL, NULL);

INSERT INTO items (id, list_id, name, checked, note, position, created_at, updated_at, pictures, amount_minor, quantity) VALUES
  (1, 1, 'Milk', 1, 'Semi-skimmed', 0, '2026-11-24 09:00:00', '2026-11-28 17:20:00', NULL, NULL, 0),
  (2, 1, 'Eggs', 0, NULL, 1, '2026-11-24 09:01:00', '2026-11-24 09:01:00', '["file:///data/user/0/com.listly.app/files/item_photo_legacy.jpg"]', NULL, 0),
  (3, 1, 'Bread', 0, 'Whole grain', 2, '2026-11-24 09:02:00', '2026-11-24 09:02:00', NULL, NULL, 0),
  (4, 2, 'Rent', 1, NULL, 0, '2026-11-19 08:31:00', '2026-11-25 08:00:00', NULL, 120000, 1),
  (5, 2, 'Coffee beans', 0, 'Dark roast', 1, '2026-11-19 08:32:00', '2026-11-26 18:30:00', NULL, 1299, 3),
  (6, 3, 'Passport', 1, NULL, 0, '2026-11-20 18:41:00', '2026-11-23 10:15:00', NULL, NULL, 0),
  (7, 3, 'USB-C charger', 0, '65W', 1, '2026-11-20 18:42:00', '2026-11-20 18:42:00', NULL, NULL, 0),
  (8, 4, 'Read Dune', 1, NULL, 0, '2026-11-21 12:01:00', '2026-11-29 21:40:00', NULL, NULL, 0);

INSERT INTO config (key, value) VALUES
  ('theme', 'dark'),
  ('language', 'en'),
  ('text_size', 'medium'),
  ('currency', 'currency_euro'),
  ('amount_format', 'comma'),
  ('home_collections_layout', 'grid'),
  ('home_lists_layout', 'grid'),
  ('collections_layout', 'grid'),
  ('collection_detail_layout', 'list'),
  ('lists_layout', 'list'),
  ('show_notes', 'true'),
  ('show_photos', 'true'),
  ('edit_show_notes', 'true'),
  ('edit_show_photos', 'true'),
  ('show_notes_numeric', 'true'),
  ('show_photos_numeric', 'true'),
  ('edit_show_notes_numeric', 'true'),
  ('edit_show_photos_numeric', 'true');

INSERT INTO vaults (list_id, salt, kdf_iterations, kdf_digest, kdf_version, verifier, payload, updated_at) VALUES
  (4, 'c2FsdC0xLjMuMA==', 600000, 'sha512', 1, 'v1:verifier:1.3.0', 'eyJ2IjoxLCJjaXBoZXJ0ZXh0IjoiMDEwMjAzMDQifQ==', '2026-11-21 12:30:00');
