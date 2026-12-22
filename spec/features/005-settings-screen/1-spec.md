# 005 - Settings screen

- **Objective**
  Turn the placeholder Settings screen into a real preferences and data-management hub: appearance (theme, text size), regional (language), personalization (list layout, item visibility), and data (export/import backup, delete all lists, factory reset). Mock/seed data is removed so a fresh install starts empty.

---

## Functional requirements

### 1. Config layer
- `Config` gains three keys persisted through the existing `config` table and `DB_KEY_MAP`: `listLayout` (`grid` | `list`, DB key `list_layout`), `showNotes` (boolean, DB key `show_notes`), `showPhotos` (boolean, DB key `show_photos`).
- Boolean values are stored as strings and decoded back with `decodeConfigValue` before Zod validation, so `configSchema` stays strict (`z.boolean()`).
- `ConfigContext` writes through `configRepo.save(partial)` on every change (optimistic update + rollback on error) and exposes `reload()`.
- Defaults: `listLayout: 'grid'`, `showNotes: true`, `showPhotos: true`.

### 2. Single Settings screen with four sections
- **Appearance**: Theme (Light / Dark / System) and Text size (Small / Medium / Large), each an inline selector.
- **Regional**: Language (English / Español).
- **Personalization**: a *Lists* card with the layout selector (Grid / List) and an *Item display* card with the `Show notes` and `Show photos` toggles.
- **Data**: `Export data`, `Import data`, `Delete all lists`, `Factory reset` rows; destructive rows use the red token.
- Values are read from `config` and every change is persisted immediately through `updateConfig`.
- The screen is a single scroll inside `ScreenShell`; no sub-screens.

### 3. Shared settings components
- New `src/components/settings/`: `settingsStyles.ts`, `SettingsSection.tsx` (title + optional card), `SettingsSelectRow.tsx` (label + inline selector), `SelectorInline.tsx` (single-select segmented control with `Option<T>` = `{ label, value, icon? }`), `ToggleRow.tsx` (label + toggle icon), `SettingsRow.tsx` (icon + label/description + chevron/`onPress`).
- All components use theme tokens, `fs()` scaling, and accessibility roles/labels.

### 4. Personalization effects
- The chosen list layout drives both `HomeScreen` and `ListsScreen` (both wrap `ListsScreenBase`, which reads `config.listLayout` and passes it as the `ListsView` variant).
- `showNotes` hides the note indicator, note preview, and note field (item form) everywhere.
- `showPhotos` hides the thumbnail strip and the photo section (item form) everywhere.
- The item form scope includes the list-detail add bar: its "toggle details" affordance hides when both `showNotes` and `showPhotos` are off, and each of the note field / photo section respects its own toggle independently.
- Hidden note/photo values are preserved (not wiped) when saving an item.

### 5. Backup format and IO
- **Android OS backup is disabled** (`expo.android.allowBackup: false` in `app.json`, which prebuild turns into `android:allowBackup="false"`). The SQLite database is app-private (`files/SQLite/Listly.db`); while Android's auto-backup included it, uninstalling and reinstalling the app restored a previous install's data instead of starting empty. With the flag off, a reinstall always starts from the empty database, and this JSON backup is the only way to move data between installs.
- `src/database/backup.ts`: `BACKUP_FORMAT_VERSION = 2` (format 1 still imports); snapshot `{ app: 'Listly', kind: 'backup', formatVersion, exportedAt, schema, data: { lists, items, config, vaults, photos } }`, where `photos` maps an app photo file name to a base64 image data URI (empty on web, whose photos are already inline); `buildBackup` reads all rows ordered by position **inside one transaction** (a consistent snapshot); `applyBackup` asserts the snapshot and replaces the tables inside one transaction; `parseBackup`/`serializeBackup`; `BackupValidationError` codes `invalid_json` | `invalid_format` | `newer_version` | `too_large`.
- **Import limits** (`MAX_BACKUP_BYTES` 100 MB, `MAX_BACKUP_ROWS` 250k, `MAX_CONFIG_VALUE_LENGTH` 100k in `constants/types.ts`): the size is checked before `JSON.parse`, and `assertImportableBackup` rejects duplicate ids (collections, lists, items, vaults, config keys) and dangling references (`lists.collection_id`, `items.list_id`, `vaults.list_id`) as `invalid_format`. It runs from `parseBackup` and again at the top of `applyBackup`, before anything is deleted.
- `src/database/backupService.ts`: `exportBackup()` serializes a snapshot at the current `SCHEMA_VERSION`, embeds every app photo file (base64) into `data.photos` and rejects a result above `MAX_BACKUP_BYTES` with `BackupTooLargeError` before reading the bytes; `importBackup(json)` rejects `schema > SCHEMA_VERSION` with `newer_version`, writes embedded photos back into the document directory, rewrites the item URIs to this device (or to data URIs on web), applies the snapshot (through `initDatabase()`, so migrations and foreign keys are in place), deletes the previous photo files the snapshot no longer references (restored photos are always kept) and reports how many file references had no embedded bytes.
- `src/utils/backupIO.ts` (native): writes `listly-backup-YYYY-MM-DD.json` in the document directory, then shares it through the local `listly-share` Expo module (`shareFileAsync`) after the `expo-sharing` availability gate; iOS reports the real share outcome (`saved`/`dismissed`). `saveBackupToDownloads(json)` writes to the public Downloads folder via the module's `saveToDownloadsAsync` (Android only; returns `false` when unsupported so the caller can fall back). Imports via `expo-document-picker`; a file larger than `MAX_BACKUP_BYTES` is rejected (`BackupFileTooLargeError`) **before** it is read into memory.
- `src/constants/shareResult.ts`: `ShareResult` (`saved`/`dismissed`) + `ShareResultValue`, shared by the module, `backupIO` and the screen.
- Local native module `ListlyApp/modules/listly-share/` (`ListlyShare`): share sheet + Android public-Downloads writer.
- `src/utils/backupIO.web.ts`: downloads a Blob via an anchor; imports via a hidden `<input type="file">` with a focus fallback when the picker is cancelled, rejecting an oversized file on its `size` before reading it.
- `backupFileName()` lives in `src/utils/formatters.ts`.

### 6. Data actions
- `clearDataKeepSettings()` deletes all items and lists (and their photo files) but keeps settings.
- `resetDatabase()` additionally deletes all config rows, restoring defaults.
- After import/reset the screen refreshes app data (`useApp().refresh`) and reloads config (`ConfigContext.reload`).
- Both destructive actions use the same two-step guard: a plain confirmation, then a second modal that requires typing `DELETE` before the confirm button enables (`delete all lists` and `factory reset` alike).
- Export feedback is a native `Alert`: on **Android** it first saves the backup to the public **Downloads** folder and shows a *saved* alert with **Share** / **Done** (falling back to the share sheet when the Downloads write is unsupported); otherwise it opens the share sheet and shows success **only when the share actually completed** (a dismissed sheet shows nothing). Import/delete-all/factory-reset also show success/error alerts. Confirmation modals gate import, delete-all, and factory reset. `Alert` is a no-op on web, so this feedback is native-only and covered by tests rather than the browser loop.

### 7. Drawer separator and seed removal
- The drawer shows a separator between `Lists` and `Settings`.
- Seed data is removed: `migrations/002_seed.ts` and `seedData.ts` are deleted and the `currentVersion < 2` migration step dropped; fresh databases start empty. `SCHEMA_VERSION` stays 4 and existing databases (user_version >= 2) are unaffected.

---

## Non-functional requirements

- **TypeScript strict**, no `any`; theme tokens + `fs()` everywhere.
- **Multilingual**: all new strings exist in both `en` and `es`.
- **Dependencies**: `expo-sharing`, `expo-document-picker`, `expo-image-manipulator`, and the local native module `listly-share` (`ListlyApp/modules/listly-share/`), which requires a development/release build (not Expo Go).
- **Tests**: `SettingsScreen` (sections, preference writes, toggles, export/import/cancel/validation/invalid/newer, delete-all, factory reset, cancel); `backup` format + service + reset helpers; contract/dbDrift/schema tests updated for an empty seed and the new config keys; `ItemRow` visibility tests; list layout test.
- **Verification**: web loop at 375px - switch theme/text size/language/layout, toggle notes/photos, export and re-import a backup, delete all lists, factory reset, with 0 console errors. Export/import success/error **alerts** are native-only (`Alert` is a no-op on web) and are covered by unit tests instead.
- **Known limitation**: locked-list photos are restored under their original file names because their URIs live inside the encrypted vault payload; this is portable on Android (stable app data path) but not on iOS, whose app container path changes across installs.

---

## Acceptance criteria

- [x] Settings renders the Appearance, Regional, Personalization, and Data sections with themed controls.
- [x] Theme, text size, language, and list layout selections persist and take effect across the app.
- [x] `Show notes` / `Show photos` hide notes and photos everywhere and survive a reload.
- [x] The list layout setting changes how lists render on both Home and Lists.
- [x] Export downloads/shares a valid `listly-backup-YYYY-MM-DD.json`; on Android it is saved to the public Downloads folder with a *saved* alert offering Share/Done, and success feedback is shown only when the export actually succeeded.
- [x] Import restores lists, items, and config after confirmation and reports success.
- [x] An invalid or newer-version backup is rejected with a specific message and no data change.
- [x] An oversized or internally inconsistent backup (duplicate ids, dangling references, more than the row/byte limits) is rejected before anything is deleted, and the previous photo files are cleaned up after a successful import only when the snapshot does not reference them.
- [x] Photos are embedded in format-2 backups and restored on import (including after an uninstall/reinstall); format-1 backups still import and the screen reports how many photos they could not restore.
- [x] Delete all lists removes lists/items but keeps settings (guarded by a confirmation + typing `DELETE`); factory reset also restores defaults (same two-step guard).
- [x] A fresh install (and the app after reset) starts with no lists or items.
- [x] Uninstalling and reinstalling on Android starts empty: `android.allowBackup` is `false`, so the OS does not restore a previous install's database (the packaged manifest carries `android:allowBackup="false"`).
- [x] The drawer shows a separator between Lists and Settings.
- [x] `npm run test:all` passes.
