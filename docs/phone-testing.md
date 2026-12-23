# Phone battery testing

The phone battery fixture is a committed Listly backup designed for a complete
manual regression pass on a real Android device (or any device that can import a
backup). It is disposable: import it, exercise every screen and flow, then
restore the developer's own backup.

## Fixture

- File: `ListlyApp/scripts/fixtures/phone-battery.json`
- Generator: `ListlyApp/scripts/generate-phone-fixture.mjs` (deterministic; fixed
  timestamps, fixed JPEG bytes, content-addressed photo names). Canonical photo
  names hash the stored base64 string like the app (`platformCrypto.sha256Hex`,
  spec 043); the legacy duplicate keeps a timestamp name.
- Guard: `ListlyApp/tests/tooling/phoneBatteryFixture.test.ts` validates the
  committed JSON through `parseBackup`, checks ids/FKs/positions/config keys,
  checks photo hashes and shared/legacy/missing references, and fails if the
  committed file drifts from the generator.
- Format: `formatVersion: 2`, `schema: 11` (still importable after future schema
  bumps; regenerate only when the fixture should carry new fields).
- Passphrase for lock tests: `listly`.

### Contents

- **Config:** dark, English, medium text, global `currency_euro` + `comma`,
  mixed layouts (`home_collections_layout` grid, `home_lists_layout` grid,
  `collections_layout` grid, `collection_detail_layout` list, `lists_layout`
  list), all optional-field flags on.
- **Collections (4):** `Home` (pinned, updated timestamp), `Work`, `Empty
  collection`, `Long collection name for wrapping checks`.
- **Lists (8):**
  - `Groceries` - standard, pinned, in `Home`, updated timestamp, 8 items:
    checked/unchecked, notes, a long two-line name, a multi-line note, a
    3-photo item, a shared photo, a legacy duplicate photo name and a missing
    photo reference.
  - `Budget` - numeric, in `Home`, per-list `currency_usd` + `dot` override,
    5 items with mixed checked state, amounts, quantities, a null amount and a
    0 quantity.
  - `Packing` - standard, in `Work`, 3 checked items (100%).
  - `Someday` - standard, pinned standalone.
  - `Books to read` - standard standalone.
  - `Fuel` - numeric standalone with null overrides (inherits global format),
    3 unchecked items (0%) including max amount `99999999` and max quantity
    `9999`.
  - `Locked diary` - standard standalone, 3 items, no photos (lock via UI).
  - `To lock` - standard standalone, 2 items, no photos (lock validation /
    lock-unlock-remove checks).
- **Items (29):** ids 1-29, contiguous positions per list/container, fixed
  December 2026 dates.
- **Photos:** 3 canonical `item_photo_<sha256>.jpg` files (red, blue, green),
  one legacy duplicate name (`item_photo_1700000000001_1.jpg`, same bytes as the
  red photo) and one missing reference
  (`item_photo_<64 x a>.jpg`). Import reports **1 missing photo** (one distinct
  missing file name). Automatic duplicate cleanup repoints the legacy reference
  to the canonical red photo, leaving **3 distinct files** with the red photo
  shared by 3 items (`Eggs`, `Coffee beans`, `Olive oil`).
- **Vaults:** none. Locking is exercised through the real UI path.

## Regenerate and verify

```bash
cd ListlyApp
node scripts/generate-phone-fixture.mjs
npx vitest run tests/tooling/phoneBatteryFixture.test.ts
```

The generator writes `scripts/fixtures/phone-battery.json` with CRLF and no BOM.
Use `--out <path>` to write a copy elsewhere.

## Push and import

```bash
adb push ListlyApp/scripts/fixtures/phone-battery.json /sdcard/Download/listly-phone-battery.json
```

Then in the app: Settings -> Data -> Import data -> choose
`listly-phone-battery.json` -> confirm. The success alert should mention the
missing photo. Restarting the app should keep every change.

## Battery checklist

1. **Upgrade/fresh start:** install the new build over the previous one and
   verify existing data; export/save a backup; reset app data and verify the
   empty Home/Lists/Collections/Photos states and drawer footer.
2. **Import:** verify the confirm modal, busy state, success alert with missing
   photo count, applied config and Home sections/badges/pinned order.
3. **Lists/Collections:** layouts, search (list, item, collection names),
   collection pills, numeric/lock/type badges, empty collection, navigation,
   select mode + select-all + combined delete chooser, pin/unpin, drag reorder
   and drag into/out of collections.
4. **List detail (standard):** header counters/percentage/bar, actions, item
   toggle persistence, note viewer, photos/viewer, shared "Also in"/"Used in",
   add item with note/photos and reveal, edit modal (Created/Updated, delete,
   cancel), sort modes, drag reorder, batch toolbar (complete/uncomplete/clear
   completed), copy names/copy all, copy to list dedupe, More actions
   (move/copy/duplicate/merge/delete).
5. **Numeric lists:** value bar 0/partial/100%, per-list override vs global
   format, amount focus-blank, calculator, editable quantity/clamp, line total
   slot and max values, numeric clipboard footer, copy/duplicate/merge fidelity.
6. **Locked lists:** lock validation, photos-blocked lock, lock `Locked diary`,
   wrong/right passphrase, re-encrypt edits, leave-screen and background relock,
   Change passphrase, Remove lock.
7. **Photos:** summary/sizes/backup estimate, collection bands, shared owners,
   missing card/filter/Show all/Remove missing, search, viewer, select mode +
   select-all + delete, automatic dedupe result.
8. **Create/Edit:** list/collection validation, counters, quick + custom color
   picker, icon grid, numeric-only currency/format, metadata Created/Updated,
   delete collection chooser (move lists out vs delete too).
9. **Settings:** Appearance (theme/text size), Regional (9 languages, currency
   search incl. None/CHF/AED, separators), Personalization (4 layouts, 8
   optional-field flags), Data (export to Downloads + saved alert + Share,
   inspect format 2/schema 11/photos/vault, invalid/newer import errors, Delete
   all buffered confirm keeping settings, Factory reset typed DELETE).
10. **Large text:** Listly Large + OS `font_scale 2.0` (numeric add/rows/edit
    wide layout, stacked selection bar, wrapped batch toolbar/select-all,
    ellipsized headers, stacked pickers/footers); restore Medium + OS `1.0`.
11. **Round-trip:** export the fixture (with a locked list and photos), Factory
    reset, import the export, verify everything restored including unlock and
    photos; restart and verify persistence.
12. **Cleanup:** restore the original backup, verify counts/settings/photos,
    force-stop the app, confirm OS font scale `1.0`, remove test files and test
    exports from Downloads (keep the original backup), and check logcat for
    ReactNativeJS/AndroidRuntime errors after each phase.

## Restore and cleanup

- Save/export your real data first (`Settings -> Data -> Export data`) and keep
  that backup on the device or copy it to the host.
- After the battery, import the original backup through `Settings -> Data ->
  Import data`, verify the restored data, and delete only the test fixture and
  test exports from `/sdcard/Download`.

## Battery run log

- **2026-12-21** - local release APK (`1.3.0` / versionCode 4) on
  `R5CX303MYNH`: upgrade over the existing data preserved every list/item; full
  battery passed after a fresh reset and fixture import (Home, Lists,
  Collections, Collection detail, standard/numeric list detail, search, sort,
  batch actions, select-all, drag reorder, pin, copy/duplicate/merge, Photos
  library/shared owners/missing cleanup/viewer/selection, lock/unlock/wrong
  passphrase/change/remove/background relock, create/edit forms + custom color
  picker, gallery + camera pick, all Settings screens, Large text + OS font
  scale 2.0 layouts, export -> Factory reset -> import round-trip with vault +
  photos, Delete all lists, restart persistence).
- Found and fixed: searchable picker rows needed a second tap while the
  keyboard was open (`PickerModal` now uses `keyboardShouldPersistTaps="handled"`);
  fixture canonical photo names now hash the stored base64 string like the app.
- Restored the original backup, removed the test fixture and test export, and
  left OS font scale at `1.0`.
- **2026-12-23** - EAS Android preview `1.4.0` / versionCode 5 on
  `R5CX303MYNH`: installed over EAS 1.3.0 preview (versionCode 4) after
  importing a temporary format-1/schema-10 fixture and locking `Someday` with
  `listly`; verified schema 10 -> 11 migration, preserved collections, lists,
  items, notes, photo, numeric EUR/comma totals, locked list and settings,
  unlocked `Someday`, Photos showed the imported photo and a restart kept the
  data. Then imported the real `listly-backup-2026-12-22.json` backup
  (`Compras 89/92`, `Viajes 9/10`, `Develop 0/2`, `Hogar 0/2`, `Deuda 8/9`,
  Photos `2 photos / 609 KB`), removed only the temporary fixture, left the
  real backup in place, force-stopped the app at OS font scale `1.0` with clean
  logcat.
