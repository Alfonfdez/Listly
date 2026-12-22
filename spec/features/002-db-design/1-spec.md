# 002 — Database design

- **Objective**
  Define the local database schema for Listly — tables, indexes, migrations, Drizzle mapping, and Zod validation — running identically on native (expo-sqlite) and web (sql.js + IndexedDB).

---

## Functional requirements

### 1. Tables

**`collections`**
- `id` INTEGER PRIMARY KEY AUTOINCREMENT
- `name` TEXT NOT NULL
- `color` TEXT NOT NULL
- `icon` TEXT NOT NULL
- `created_at` TEXT NOT NULL (format `YYYY-MM-DD HH:MM:SS`, local time)
- `updated_at` TEXT NULL (last metadata edit; `NULL` until the first one)
- `position` INTEGER NOT NULL DEFAULT 0
- `pinned` INTEGER NOT NULL DEFAULT 0 (0/1)

**`lists`**
- `id` INTEGER PRIMARY KEY AUTOINCREMENT
- `name` TEXT NOT NULL
- `color` TEXT NOT NULL
- `icon` TEXT NOT NULL
- `created_at` TEXT NOT NULL (format `YYYY-MM-DD HH:MM:SS`, local time)
- `updated_at` TEXT NULL (last metadata edit; `NULL` until the first one)
- `position` INTEGER NOT NULL DEFAULT 0
- `pinned` INTEGER NOT NULL DEFAULT 0 (0/1)
- `kind` TEXT NOT NULL DEFAULT `'standard'` (`standard` | `numeric`)
- `collection_id` INTEGER NULL → FK `collections(id)` (nullable)
- `currency` TEXT NULL (per-list currency override; `NULL` = inherit)
- `amount_format` TEXT NULL (per-list decimal/grouping override; `NULL` = inherit)

**`items`**
- `id` INTEGER PRIMARY KEY AUTOINCREMENT
- `list_id` INTEGER NOT NULL → FK `lists(id)` ON DELETE CASCADE
- `name` TEXT NOT NULL
- `checked` INTEGER NOT NULL DEFAULT 0 (0/1)
- `note` TEXT DEFAULT NULL
- `position` INTEGER NOT NULL DEFAULT 0 (manual ordering within the list)
- `created_at` TEXT NOT NULL
- `updated_at` TEXT NOT NULL
- `pictures` TEXT NULL (JSON array of photo URIs)
- `amount_minor` INTEGER NULL (integer minor units; numeric lists)
- `quantity` INTEGER NOT NULL DEFAULT 0

**`config`**
- `key` TEXT PRIMARY KEY
- `value` TEXT NOT NULL
- Rows: `theme` (dark/light/system), `language` (en, es, ca, gl, eu, fr, de, pt, it), `text_size` (small/medium/large), `currency`, `amount_format`, per-screen layout keys, and the eight standard/numeric optional-field booleans.

**`vaults`**
- `list_id` INTEGER PRIMARY KEY → FK `lists(id)` ON DELETE CASCADE
- `salt`, `kdf_iterations`, `kdf_digest`, `kdf_version`, `verifier`, `payload`, `updated_at` TEXT NOT NULL

### 2. Indexes
- `items_list_id` on `items(list_id)`.
- `items_list_position` on `items(list_id, position)`.
- `items_name_idx` on `items(name COLLATE NOCASE)` for search.
- `lists_name_idx` on `lists(name COLLATE NOCASE)` for the unique check.
- `lists_collection_id` on `lists(collection_id)`.
- `lists_position` on `lists(position)`.
- `collections_position` on `collections(position)`.

### 3. Uniqueness
- List names unique globally, case-insensitive (`COLLATE NOCASE`).
- Collection names unique globally, case-insensitive.
- Item names unique within their list, case-insensitive. `itemRepo.create` and `itemRepo.update` enforce this inside the write transaction and throw `DuplicateItemNameError`; `useVaultSession` enforces the same invariant for locked-list items.

### 4. Migrations
- Migrations run from `PRAGMA user_version` in `src/database/migrations/index.ts` (`migrateDatabase`), each step applied once inside a transaction. `RELEASED_BASELINE` is 9 (v1.0.0); databases at or above it are migrated, never dropped, while pre-release databases (`1..8`) are rebuilt.
- `001_initial` (schema 9 baseline): creates all current tables + indexes (canonical schema).
- `010_list_amount_format` (schema 10): adds nullable `lists.currency` and `lists.amount_format`.
- `011_entity_updated_at` (schema 11): adds nullable `lists.updated_at` and `collections.updated_at`.
- `SCHEMA_VERSION` is 11; `tests/database/migrations.test.ts` fails if the chain does not end there. `002_seed` was removed (fresh databases start empty).

### 5. Drizzle + Zod
- Drizzle schema in `src/database/drizzle/schema.ts` mirrors the tables (query builder only; no `drizzle-kit`).
- Zod schemas in `src/database/schemas.ts` are the single source of truth for row shapes; `types.ts` re-exports `z.infer` types (`List`, `Collection`, `Item`, `Vault`, `Config`, etc.).
- Read-path validation on both backends; config is decoded and validated **per key** (a corrupt value falls back to that field's default only, an unknown storage key is ignored, and a boolean accepts only `true`/`1` or `false`/`0`).

### 6. Repositories
- `listRepo`: `list()`, `get(id)`, `create()`, `update()`, `delete()` (cascades items), `existsByName(name, excludeId?)`, `withCounts()`, pin/reorder/move/copy/duplicate operations.
- `itemRepo`: `listByList(listId)`, `searchNames()`, `create()`, `update()`, `delete()`, `toggle(id)`, `existsByName(listId, name, excludeId?)`, `duplicateItems`, `mergeInto`, plus batch check/reorder/delete-completed operations. `create()` checks for a case-insensitive duplicate name in the same list inside the write, computes the next position at the end of the list inside the same write when the caller omits it, and `update()` rejects renaming to another existing name while allowing a row to keep its own name.
- `itemPhotoRepo`: photo reference removal/replacement and transactional photo rewrites (`photoRewrite.ts`, `photoReferences.ts`).
- `configRepo`: `get()`, `update(key, value)` (or `updateAll`).
- `collectionRepo`: collection CRUD, counts, pin/reorder, and move/delete modes for member lists.
- `vaultRepo`: encrypted vault row CRUD, lock/unlock/remove-lock, re-encrypt, cascade delete.
- **Every mutation runs through `write()`** (`withTransaction`): single-statement writes and multi-statement ones alike, so `create()` computes `MAX(position)+1` and inserts atomically and no write can land inside another caller's transaction. `read()` is reserved for queries; `tests/tooling/noWritesInRead.test.ts` fails if `.insert`/`.update`/`.delete` appears inside a `read()` callback. Reads and writes share the serialized database chain (`runSerialized`), so a native handle never sees concurrent queries/transactions (avoiding the Android `expo-modules-core` shared-object release race).
- **Photo files are deleted only after the commit**: deletes collect the affected `pictures` inside the transaction (`writeDeletingPhotos` in `repositories/shared.ts`) and remove the files once it resolves, so a rolled-back write never leaves rows pointing at missing files. Content-addressed photos are shared and only deleted when the last reference goes; duplicating a list/item copies or shares photos according to the content-addressing rules.
- **App data is loaded in two slices**: `loadAppData()` reads lists/collections/locked ids plus an `itemRepo.searchNames()` projection (`list_id`, `name`, validated by `itemSearchRowSchema`) for search, but never the full item rows. `AppContext.ensureListItems(listId)` loads one list's items on demand (`itemRepo.listByList`), `dataVersion` re-fetches the open list after a refresh, and the search filter works from item names only. The Photos library reads full item rows/photos only when opened.

---

## Non-functional requirements

- **One engine on both platforms**: `DatabaseHandle` in `src/database/types.ts`; `engine.ts` (native) / `engine.web.ts` (sql.js + IndexedDB) select the engine.
- **Web persistence**: sql.js keeps the database in memory and snapshots it to IndexedDB. Writes mark the database dirty and the next microtask persists **one** snapshot for the whole burst (no full export per statement); a transaction persists once, after `COMMIT`, and never while it is open (a rollback persists nothing). The snapshot retries once, and a storage failure is reported once per session without failing the statement that was already committed. `flush()` is the durability point, called when the tab is hidden (`visibilitychange`) or closed (`pagehide`); it rejects when the latest snapshot failed after its retry (and resolves again once a later snapshot succeeds). IndexedDB open failures and blocked requests are not cached — the cached connection is dropped so the next operation retries — and a versionchange/close or failed transaction drops the connection so it reopens; a blocked attempt that later opens closes the late connection. A failed `sql.js` load is not cached, so a retry can succeed.
- **Drift guard**: a `dbDrift` test asserts the Zod schema keys exactly match the migration columns and `user_version` matches the expected version.
- **Slug/naming**: migrations and repos follow the conventions in `AGENTS.md`.

---

## Acceptance criteria

- [x] Schema creates `collections`, `lists`, `items`, `config` and `vaults` with the columns and FKs above (schema 11).
- [x] Deleting a list cascade-deletes its items and vault; deleting a collection keeps or deletes its lists per the chosen mode.
- [x] Migrations run once via `PRAGMA user_version` and are idempotent on re-init; released databases migrate from 9 to 11 without dropping data.
- [x] The same schema and repositories pass on the sql.js engine (web parity).
- [x] Zod schemas validate rows at read time; `types.ts` exports `z.infer` types.
- [x] Drizzle queries pass the contract suite (CRUD, toggle, counts, existsByName, positions, photo refs, vault operations).
- [x] Config defaults load when a config row is missing or invalid.
- [x] A corrupt config row resets only its own setting (the others keep their stored values), and `updateConfig` never persists an invalid value.
- [x] Mutations run inside a transaction (guarded by a tooling test) and photo files are deleted only after the commit; a failed write leaves them in place.
- [x] Content-addressed photos are shared safely and only deleted when the last reference is removed; legacy duplicates are deduped at startup.
- [x] On web, writes coalesce into one IndexedDB snapshot, a transaction persists only after `COMMIT`, and a storage failure never fails a committed statement (reported once per session); `flush()` rejects while the latest snapshot is unsaved and resolves again after a later success.
- [x] Web IndexedDB open failures/blocked requests and closed/version-changed connections are not cached, so the next operation retries (and a late connection from a blocked attempt is closed).
- [x] Loading the app reads only list/collection data and item **names**; full item rows (including photos) are read per list when it is opened, and search by item name still filters lists.