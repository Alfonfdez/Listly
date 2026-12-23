# Database upgrade testing

Listly keeps user data across releases. The migration chain in
`ListlyApp/src/database/migrations/index.ts` guarantees that a database at or
above `RELEASED_BASELINE` (9, the schema v1.0.0 shipped) is only ever migrated,
never dropped.

## What runs in CI

```bash
cd ListlyApp
npx vitest run tests/database/migrations.test.ts tests/database/upgrade.test.ts
```

`tests/database/migrations.test.ts` covers the chain itself:

- it ends at `SCHEMA_VERSION` and starts at `RELEASED_BASELINE`
- it has exactly one step per version (so bumping `SCHEMA_VERSION` without a
  step fails `test:all`)
- a fresh database (`user_version = 0`) gets the canonical schema at `SCHEMA_VERSION`
- a released database (`9`) is migrated to 11 (adds the per-list format columns and the nullable entity `updated_at`) and keeps its rows
- a pre-release database (`1..8`) is rebuilt once and logs a warning
- a future bump (`11 -> 12`) runs only the missing step and keeps the rows
- a database newer than the build is never touched

`tests/database/upgrade.test.ts` replays frozen snapshots of real installs:

- `tests/fixtures/upgrade/v1.0.0.sql` (schema 9) — collections, pinned and numeric lists, items with notes/photos/amounts, config rows and a vault — then runs the migration and asserts the rows are unchanged (apart from the new nullable per-list format columns and the nullable entity `updated_at`) and the version is current.
- `tests/fixtures/upgrade/v1.3.0.sql` (schema 10, the released 1.3.0 shape with per-list currency/format) — runs the 10 → 11 migration and asserts only the nullable `lists.updated_at` and `collections.updated_at` columns are added, with rows preserved and the upgrade idempotent.

## Fixture rules

- The fixture is **frozen**. Do not regenerate or edit `v1.0.0.sql` or `v1.3.0.sql`;
  they represent what 1.0.0 and 1.3.0 users actually have.
- When a release changes the schema, add a new fixture (for example
  `v1.4.0.sql`) and a new case in `upgrade.test.ts` instead of changing an old
  one.
- The fixture is plain SQL so it can be reviewed in the PR diff and replayed on
  both engines (sql.js in tests, SQLite on device).

## Manual device check for a release

The automated test proves the SQL logic; the device check proves the packaging:

1. Install the published previous release build (for example, for 1.4.0 use the
   published 1.3.0 build, `versionCode 4`) and create real data: a few lists, a
   pinned list, a numeric list, notes, a photo, and change theme/language/text
   size.
2. Export a backup from Settings -> Data and keep it.
3. Install the new EAS build **over** it, without uninstalling (same EAS signing
   key; `versionCode` must be higher).
4. Verify the lists, items, notes, photos, vault and settings are all there, and
   that new settings keep their defaults.
5. Open a list and edit an item, then restart the app to confirm writes persist.

Anything that cannot be checked this way is reported as not verified, never as
done.

## 1.1.0 verification result

Verified 2026-11-27 against the EAS builds:

- The EAS 1.0.0 APK (versionCode 1) was installed and used (lists, a pinned list,
  a numeric list, notes, a photo and changed settings).
- The EAS 1.1.0 preview (versionCode 2, build
  `91cb518d-d0bd-4ee3-bf28-2e833c8925d7`, commit `7f5ef41`) was installed **over
  it without uninstalling** (same EAS signing key).
- The upgrade completed in place and the app works; the drawer shows v1.1.0 and
  the data/settings are preserved.
- iOS simulator build: deferred to 1.2.0 (this release has no iOS artifact).

## 1.2.0 verification result

Verified 2026-11-29 against the EAS builds (tag `v1.2.0`, commit `72bca07`):

- Android `preview` (versionCode 3, build
  `1335b16c-1949-41b6-a320-42c54c58889e`): APK 140.4 MB, SHA-256
  `FBF885C4C9F5456779290786A07195FD9DD235696A2AB150B9F8A704093B8548`.
  Installed and exercised on a device: lists, items, notes and photos render;
  removing a saved photo from the edit modal and cancelling keeps it, saving
  deletes it; Delete all lists and Factory reset run with the buffered confirm
  and no success dialog; importing a backup reports "Import complete"; a fast
  double tap on Add creates a single item.
- iOS `preview-simulator` (build `1ea6ec6e-e0b2-45a4-a56a-042ad7a58543`):
  `.tar.gz`, 30.7 MB, SHA-256
  `6486315FCE9CE79CBC176AD85D1975BC76E48FF786A6384B65122E50B29CFD98`;
  compiles cleanly (not signed for devices).
- Upgrade over the 1.1.0 APK: the EAS 1.1.0 build (versionCode 2) was installed
  with real data (lists, a pinned list, a numeric list, notes, photos and changed
  settings) and the 1.2.0 preview (versionCode 3) was installed **over it without
  uninstalling** (same EAS signing key). The app upgraded in place and lists,
  items, notes, photos, the vault and the settings were all preserved; the schema
  stays at 10, so no migration runs on top of the released baseline.

## 1.3.0 verification result

Verified 2026-12-05 against the EAS builds (release tree `19c0fc1`; tag applied after the merge):

- Android `preview` (versionCode 4, build
  `14a79fcb-cec1-4818-a86b-084a50c532b0`): APK 140.5 MB, SHA-256
  `0F85F29EE796AA76BD86B70A33A71E2E267605DC3FC8234E74169917327FAB6B`.
  Installed and exercised on a device: lists/collections totals, the numeric
  header bars (`18/21 · 85,71 %` and `68,77 € / 68,77 € · 100,00 %`), the More
  actions menu (copy/merge entries) and the locked-list gate all render; the
  drawer footer shows `v1.3.0`.
- iOS `preview-simulator` (build `b12660b2-03b6-4196-adfe-77a5961e9783`):
  `.tar.gz`, 30.7 MB, SHA-256
  `AA300889B9269CDC7DA9A98F3F14D4F4153B0AE4397AB51BDD37967038AF81F6`;
  compiles cleanly (not signed for devices). EAS warns that
  `ios.infoPlist.ITSAppUsesNonExemptEncryption` is unset - answer it in App
  Store Connect if the app is ever submitted.
- Upgrade over the 1.2.0 APK: the EAS 1.2.0 preview (versionCode 3) was installed
  with an imported backup and the 1.3.0 preview (versionCode 4) was installed
  **over it without uninstalling** (same EAS signing key, `adb install -r`,
  3.4 s). The package reports `versionName 1.3.0` / `versionCode 4` and the data
  (collections, lists, items, notes, amounts, the vault and settings) was
  preserved. The schema stays at 10, so no migration runs on top of the released
  baseline.
- The imported backup had one list under the `Test` collection; it was moved
  back to `Compras` after the upgrade, restoring the pre-test totals
  (Compras 55/60, Viajes 9/10, Develop 0/1, Otros 2/3, Test 0/3).

## 1.4.0 verification result

Verified 2026-12-23 against the EAS builds (tag `v1.4.0`, commit `f21cd54`):

- Android `preview` (versionCode 5, build
  `18b575a1-4ecc-4875-b23d-b6994375655e`): APK 140.7 MB
  (`147,581,916` bytes), SHA-256
  `6E24DC85237960C86FB653741DD9A3404B389157DB1BB941807633BFEE0A014F`.
  Installed over the EAS 1.3.0 preview (versionCode 4) without uninstalling;
  the package reports `versionName 1.4.0` / `versionCode 5`, the drawer footer
  shows `v1.4.0`, and the schema migrated from 10 to 11.
- iOS `preview-simulator` (build `6d6af8ae-0cfd-43ff-81c0-dab7cfeacd68`):
  `.tar.gz`, 31.9 MB (`33,429,309` bytes), SHA-256
  `F064D7098B6747C94ED04D8E9EB11940A780A767206EBBE8A3074ABA4A7F19EA`;
  compiles cleanly (not signed for devices). EAS warns that
  `ios.infoPlist.ITSAppUsesNonExemptEncryption` is unset - answer it in
  App Store Connect if the app is ever submitted.
- In-place upgrade verification: the EAS 1.3.0 preview was installed with a
  temporary format-1/schema-10 fixture (2 collections, 4 lists, 12 items,
  photo, notes, numeric EUR/comma list, config), and `Someday` was locked with
  passphrase `listly`. Installing the 1.4.0 preview over it preserved every
  collection, list, item, note, photo, numeric total/format, locked list and
  setting; `Someday` unlocked with `listly`; Photos listed the imported photo;
  a force-stop/relaunch kept all data.
- Real backup restore: imported `listly-backup-2026-12-22.json` on 1.4.0 and
  verified the restored data (Compras 89/92, Viajes 9/10, Develop 0/2,
  Hogar 0/2, Deuda 8/9; Spanish UI; Photos 2 photos / 609 KB). The temporary
  test fixture was removed from Downloads, the real backup was left untouched,
  OS font scale is `1.0` and logcat is clean.
- The GitHub release `v1.4.0` was published with both artifacts attached.

## Adding the next migration

1. Append one step to `MIGRATIONS` in
   `ListlyApp/src/database/migrations/index.ts`:

   ```ts
   {
     version: 11,
     run: async db => {
       await db.execAsync('ALTER TABLE lists ADD COLUMN archived INTEGER NOT NULL DEFAULT 0;');
     },
   }
   ```

2. Bump `SCHEMA_VERSION` to the same number.
3. Make the step idempotent (check `PRAGMA table_info(...)` or use
   `IF NOT EXISTS`), because a fresh install also runs it.
4. Run `npm run test:all`; the chain guard fails until step and version match.
5. Update the Zod schema, the Drizzle schema and the drift expectations in
   `tests/database/dbDrift.test.ts`.
