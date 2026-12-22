# 002 — Database design

- **Objective**
  Define the local database schema for Listly — tables, indexes, migrations, Drizzle mapping, and Zod validation — running identically on native (expo-sqlite) and web (sql.js + IndexedDB).

---

## Functional requirements

### 1. Tables

**`lists`**
- `id` INTEGER PRIMARY KEY AUTOINCREMENT
- `name` TEXT NOT NULL
- `color` TEXT NOT NULL
- `icon` TEXT NOT NULL
- `created_at` TEXT NOT NULL (format `YYYY-MM-DD HH:MM:SS`, local time)
- `updated_at` TEXT NULL (last metadata edit; `NULL` until the first one)

**`items`**
- `id` INTEGER PRIMARY KEY AUTOINCREMENT
- `list_id` INTEGER NOT NULL → FK `lists(id)` ON DELETE CASCADE
- `name` TEXT NOT NULL
- `checked` INTEGER NOT NULL DEFAULT 0 (0/1)
- `note` TEXT DEFAULT NULL
- `position` INTEGER NOT NULL DEFAULT 0 (manual ordering within the list)
- `created_at` TEXT NOT NULL

**`config`**
- `key` TEXT PRIMARY KEY
- `value` TEXT NOT NULL
- Rows: `theme` (dark/light/system), `language` (en/es), `text_size` (small/medium/large).

### 2. Indexes
- `items_list_id` on `items(list_id)`.
- `items_list_position` on `items(list_id, position)`.
- `items_name_idx` on `items(name COLLATE NOCASE)` for search.
- `lists_name_idx` on `lists(name COLLATE NOCASE)` for the unique check.

### 3. Uniqueness
- List names unique globally, case-insensitive (`COLLATE NOCASE`).
- Item names unique within their list, case-insensitive. `itemRepo.create` and `itemRepo.update` enforce this inside the write transaction and throw `DuplicateItemNameError`; `useVaultSession` enforces the same invariant for locked-list items.

### 4. Migrations
- Migrations run from `PRAGMA user_version` in `src/database/database.ts`, each step applied once inside a transaction.
- `011_entity_updated_at` (schema 11) adds nullable `updated_at` to `lists` and `collections`; the chain never drops a released database.
- `001_initial`: creates the three tables + indexes.
- `002_seed`: seed lists + items (development seed, idempotent with `INSERT OR IGNORE`).

### 5. Drizzle + Zod
- Drizzle schema in `src/database/drizzle/schema.ts` mirrors the tables (query builder only; no `drizzle-kit`).
- Zod schemas in `src/database/schemas.ts` are the single source of truth for row shapes; `types.ts` re-exports `z.infer` types (`List`, `Item`, `Config`).
- Read-path validation on both backends; config is decoded and validated **per key** (a corrupt value falls back to that field's default only, an unknown storage key is ignored, and a boolean accepts only `true`/`1` or `false`/`0`).

### 6. Repositories
- `listRepo`: `list()`, `get(id)`, `create()`, `update()`, `delete()` (cascades items), `existsByName(name, excludeId?)`, `withCounts()`.
- `itemRepo`: `listByList(listId)`, `create()`, `update()`, `delete()`, `toggle(id)`, `existsByName(listId, name, excludeId?)`. `create()` checks for a case-insensitive duplicate name in the same list inside the write, computes the next position at the end of the list inside the same write when the caller omits it (callers no longer pass a client-computed `max + 1`), and `update()` rejects renaming to another existing name while allowing a row to keep its own name.
- `configRepo`: `get()`, `update(key, value)` (or `updateAll`).
- **Every mutation runs through `write()`** (`withTransaction`): single-statement writes and multi-statement ones alike, so `create()` computes `MAX(position)+1` and inserts atomically and no write can land inside another caller's transaction. `read()` is reserved for queries; `tests/tooling/noWritesInRead.test.ts` fails if `.insert`/`.update`/`.delete` appears inside a `read()` callback. Reads and writes share the serialized database chain (`runSerialized`), so a native handle never sees concurrent queries/transactions (avoiding the Android `expo-modules-core` shared-object release race).
- **Photo files are deleted only after the commit**: deletes collect the affected `pictures` inside the transaction (`writeDeletingPhotos` in `repositories/shared.ts`) and remove the files once it resolves, so a rolled-back write never leaves rows pointing at missing files. Duplicating a list/item copies each photo; if a copy fails the photo is dropped instead of sharing the original file with two rows.
- **App data is loaded in two slices**: `loadAppData()` reads lists/collections/locked ids plus an `itemRepo.searchNames()` projection (`list_id`, `name`, validated by `itemSearchRowSchema`) for search, but never the full item rows. `AppContext.ensureListItems(listId)` loads one list's items on demand (`itemRepo.listByList`), `dataVersion` re-fetches the open list after a refresh, and the search filter works from item names only.

---

## Non-functional requirements

- **One engine on both platforms**: `DatabaseHandle` in `src/database/types.ts`; `engine.ts` (native) / `engine.web.ts` (sql.js + IndexedDB) select the engine.
- **Web persistence**: sql.js keeps the database in memory and snapshots it to IndexedDB. Writes mark the database dirty and the next microtask persists **one** snapshot for the whole burst (no full export per statement); a transaction persists once, after `COMMIT`, and never while it is open (a rollback persists nothing). The snapshot retries once, and a storage failure is reported once per session without failing the statement that was already committed. `flush()` is the durability point, called when the tab is hidden (`visibilitychange`) or closed (`pagehide`); it rejects when the latest snapshot failed after its retry (and resolves again once a later snapshot succeeds). IndexedDB open failures and blocked requests are not cached — the cached connection is dropped so the next operation retries — and a versionchange/close or failed transaction drops the connection so it reopens; a blocked attempt that later opens closes the late connection. A failed `sql.js` load is not cached, so a retry can succeed.
- **Drift guard**: a `dbDrift` test asserts the Zod schema keys exactly match the migration columns and `user_version` matches the expected version.
- **Slug/naming**: migrations and repos follow the conventions in `AGENTS.md`.

---

## Acceptance criteria

- [x] Schema creates `lists`, `items`, and `config` with the columns and FKs above.
- [x] Deleting a list cascade-deletes its items.
- [x] Migrations run once via `PRAGMA user_version` and are idempotent on re-init.
- [x] The same schema and repositories pass on the sql.js engine (web parity).
- [x] Zod schemas validate rows at read time; `types.ts` exports `z.infer` types.
- [x] Drizzle queries pass the contract suite (CRUD, toggle, counts, existsByName).
- [x] Config defaults load when a config row is missing or invalid.
- [x] A corrupt config row resets only its own setting (the others keep their stored values), and `updateConfig` never persists an invalid value.
- [x] Mutations run inside a transaction (guarded by a tooling test) and photo files are deleted only after the commit; a failed write leaves them in place.
- [x] Duplicating never makes two rows share one photo file.
- [x] On web, writes coalesce into one IndexedDB snapshot, a transaction persists only after `COMMIT`, and a storage failure never fails a committed statement (reported once per session); `flush()` rejects while the latest snapshot is unsaved and resolves again after a later success.
- [x] Web IndexedDB open failures/blocked requests and closed/version-changed connections are not cached, so the next operation retries (and a late connection from a blocked attempt is closed).
- [x] Loading the app reads only list/collection data and item **names**; full item rows (including photos) are read per list when it is opened, and search by item name still filters lists.