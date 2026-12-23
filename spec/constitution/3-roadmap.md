# Roadmap

Local-first list manager (React Native / Expo) for iOS, Android, and web.

## 001-home-screen
Status: done.

Lists overview screen (Home):
- Grid/list of lists with name, color, icon, and progress (N/total completed).
- Floating "+" button (FAB) that navigates to Create List.
- Search bar to filter lists and items.
- Tapping a list navigates to the list detail screen.
- Empty state when there are no lists.
- Drawer navigation with Home, Lists, and Settings.
- Spec: spec/features/001-home-screen/.

## 002-db-design
Status: done.

Local database design:
- `lists`: id, name, color, icon, created_at.
- `items`: id, list_id, name, checked, note, position, created_at (FK → lists ON DELETE CASCADE).
- `config`: key-value configuration table (theme, language, text size).
- Drizzle schema, Zod schemas with `z.infer` types, migrations with `PRAGMA user_version`.
- One SQLite engine on all platforms (expo-sqlite native, sql.js + IndexedDB web).
- Spec: spec/features/002-db-design/.

## 003-list-detail-screen
Status: done.

List detail screen with items:
- Item list with checkbox toggle, name (wraps to up to 2 lines), note preview (up to 3 lines, tap opens the full note viewer; closes with the X or by tapping outside).
- Edit-item modal: 2-line multiline name and a 5-line note area (both fixed-height with internal vertical scroll); the field area scrolls while Delete/Cancel/Save stay fixed.
- A failed item save or delete keeps the edit modal open with its draft and photos; only a successful write closes it.
- Add item via input (or modal).
- Edit/delete item.
- Per-list progress indicator.
- The header (icon/name/buttons + count bar + numeric value bar), transient notices, and the batch toolbar are a **sticky top area** fixed above the scrolling items and the pinned add bar; on Android it stays above the keyboard (body keeps `paddingBottom = keyboard height`).
- Spec: spec/features/003-list-detail-screen/.

## 004-create-list-screen
Status: done.

Screen for creating a new list:
- Name with validation (not empty, not duplicate).
- Color selection from a grid.
- Icon selection from a grid.
- "Create" button with validation.
- Spec: spec/features/004-create-list-screen/.

## 005-settings-screen
Status: done.

Settings screen:
- Single scroll with four sections: Appearance (theme, text size), Regional (language), Personalization (list layout; Show notes / Show photos), Data (export, import, delete all lists, factory reset).
- Config gains `listLayout`, `showNotes`, `showPhotos` (persisted in the `config` table); `ConfigContext` writes through `configRepo.save` and exposes `reload()`.
- List layout drives Home + Lists; note/photo toggles hide those fields everywhere.
- Backup format `{ app: 'Listly', kind: 'backup', formatVersion: 1, schema, data: { lists, items, config } }`; native uses `expo-sharing` + `expo-document-picker`, web uses Blob download + file input.
- Export UX (local `listly-share` module): Android saves the backup to the public **Downloads** folder and shows a *saved* alert with Share/Done (falling back to the share sheet), iOS reports the true share outcome, web downloads; success feedback only when the export actually succeeded. Requires a development/release build (not Expo Go).
- `clearDataKeepSettings()` / `resetDatabase()` clean data (and photo files), optionally restoring default settings.
- Drawer separator between Lists and Settings; seed data removed (fresh installs start empty).
- Spec: spec/features/005-settings-screen/.

## 006-create-list-color-picker
Status: done.

Color picker for the Create List screen:
- Quick colors row + custom-color circle.
- "+" opens a full color picker modal (`reanimated-color-picker` panel/hue/opacity + preview) with OK/Cancel.
- Picked custom colors persist as a shortcut circle in the row.
- Spec: spec/features/006-create-list-color-picker/.

## 007-home-and-nav-polish
Status: done.

Home & navigation polish:
- FAB centered at the bottom (Home and Lists).
- Per-screen header with icon + title.
- Distinct "Lists" drawer screen with full-width rows (icon, name, progress).
- Shared grid/list `ListsView` (pre-stages the Settings layout toggle).
- Spec: spec/features/007-home-and-nav-polish/.

## 008-add-item-note
Status: done.

Expandable note area in the add-item bar:
- Chevron toggle reveals a note field below the name input.
- Note is optional and included when creating an item.
- Fields clear and the area collapses after submission.
- Spec: spec/features/008-add-item-note/.

## 009-reorder-lists
Status: done.

Drag-to-reorder lists on Home and Lists:
- Migration 003 adds `lists.position` (backfill + index), `SCHEMA_VERSION` 3; Drizzle/Zod/`ListWithCounts` include `position`; `listRepo` orders by position, appends on create, and `reorder(orderedIds)` persists atomically.
- Home grid and Lists rows are drag-reorderable via `Sortable.Grid` (long-press drag, write-through + refresh); dragging is disabled while a search query is active.
- Dragging near the top/bottom edge auto-scrolls the screen (`scrollableRef` on the `Animated.ScrollView`; 90 px activation, 1400 px/s) so a list can be moved across a long screen in one gesture.
- Spec: spec/features/009-reorder-lists/.

## 010-bulk-select-delete
Status: done.

Bulk select/delete + header search:
- Multi-select lists (long-press to enter select mode) with bottom action bar (count + delete + cancel).
- Multi-select items (long-press to enter select mode) with the same pattern.
- Bulk delete with confirmation dialog, transactional, refresh after.
- Single list/item delete via long-press in select mode.
- The item batch toolbar shows two rows: Row 1 = item sort pill (022) + *Merge into…* (025, amber `warning` tint); Row 2 = All / None / Clear (full names as a11y labels). Both rows fit at 375px in en/es.
  - Updated (025 + sort compaction): the toolbar is now a **single non-wrapping row** — icon-only sort pill (022) + All / None / Clear share the width evenly (`flex: 1` label pills), so it fits one line at 375px in all nine languages. *Merge into…* moved to Edit List (025).
- Search toggle moved from inline ListsView to `headerRight` in the navigator for Home and Lists.
- The bottom action bar wraps its count/buttons (button group right-aligned) so no action is clipped on narrow screens (375px) with long labels (es) or scaled text; button order is Delete → Pin → Cancel (destructive first, separated).
- Spec: spec/features/010-bulk-select-delete/.

## 011-item-pictures
Status: done.

Up to 3 pictures per item:
- `items.pictures` TEXT column (JSON array of URIs), migration 004 / `SCHEMA_VERSION` 4.
- "Add photos" section in the expanded details area of the add bar (under the note input) and under the Note field in the edit modal.
- Thumbnail strip on item rows; full-screen viewer on tap (closes with the X or by tapping outside the image).
- Native stores file URIs in the document directory; web stores base64 data URLs inline; photo files cleaned up on item/list delete.
- Spec: spec/features/011-item-pictures/.

## 012-reorder-items
Status: done.

Drag-to-reorder items inside a list:
- `itemRepo.reorder(listId, orderedIds)` persists the new order atomically via `items.position`.
- Sortable list-detail container (`Sortable.Grid`, 1 column); long-press drag; write-through + refresh.
- Reordering disabled with <2 items, while a search query is active, or in select mode.
- Long-press reserved for drag (no longer enters item select mode; select mode stays behind the header toggle).
- Dragging near the top/bottom edge auto-scrolls the item list (`scrollableRef` on the `Animated.ScrollView`; 90 px activation, 1400 px/s), so a long list can be reordered to the top in one gesture.
- Spec: spec/features/012-reorder-items/.

## 013-edit-list
Status: done.

Edit an existing list (name, icon, color):
- Shared `ListForm` component extracted from `CreateListScreen`, reused by the new `EditListScreen` (route `EditList: { listId }`).
- Pencil entry point on the List detail header block navigates to the edit screen.
- Save via `listRepo.update(listId, { name, icon, color })`; duplicate check excludes the edited list itself.
- Delete moved into Edit List: an outlined-red *Delete list* button above Save (confirm → `listRepo.delete` → returns to the overview); the list-detail header no longer shows a delete icon.
- The Edit List bottom stack is ordered Delete → Merge into… (025) → Duplicate list → Save.
- Spec: spec/features/013-edit-list/.

## 014-code-quality
Status: done.

Behavior-preserving code-quality refactor before Settings (005):
- Removed dead code (`utils/language.ts`, `LIST_COLORS`, `useSelectMode.enterSelectMode`, unused hook returns/styles).
- Centralized style tokens/magic values in `componentStyles.ts`; on-primary text uses `c.background`.
- Extracted shared primitives `SelectionCheck`, `FullscreenViewer`, `FormField`, `ListsScreenBase`, and `useDragOrder`; single-source `Config`/`DEFAULT_CONFIG`.
- Unified i18n naming (`Translations`/`LanguageId`) and test layout (`tests/components`, `tests/hooks`, `tests/helpers`) with new-primitive coverage.
- Spec: spec/features/014-code-quality/.

## 015-settings-sections
Status: done.

Settings restructured as a hub with dedicated sub-screens:
- Settings hub (Appearance, Regional, Personalization, Data) navigating to new stack screens.
- `listLayout` split into `homeLayout` (grid) + `listsLayout` (list); new `editShowNotes` / `editShowPhotos` option checkboxes gate the edit-item modal while `showNotes` / `showPhotos` scope to list-detail rows.
- Finly parity: Appearance options carry icons (Dark, Light, System) and size glyphs with one shared button height; Regional shows an uppercase `LANGUAGE` header above the `Language` label over a bordered flag dropdown (emoji on native, SVG on web) with a temporary selection applied via Select / discarded via Cancel; Personalization splits the Lists screen into three background-separated cards (Layout / Item display / Edit item) with no dividers, the last two using "Optional fields" checkboxes.
- Factory reset requires typing `DELETE` in a second modal.
- Spec: spec/features/015-settings-sections/.

## 016-collections
Status: done.

User-defined collections that organize lists, plus a first-class Collections screen, combined select, per-section layouts, and detail/visual polish:
- New `collections` table (id, name, color, icon, created_at, position); `lists.collection_id` nullable FK → collections with a `lists_collection_id` index; `SCHEMA_VERSION` 5 (pre-1.0, the schema is rebuilt from the canonical `createSchema` instead of a versioned migration chain). Drizzle + Zod schemas, DB drift expectations, backup export/import, and `clearDataKeepSettings()` / `resetDatabase()` all cover the new table.
- AppContext groups lists per collection (`listsByCollectionId`) and exposes `baseLists` (standalone lists) + `collections` (`CollectionWithCounts`).
- Home shows a *Collections* section (collection tiles with icon, name, and N/total progress over their member lists) above the standalone *Lists* section; both are drag-reorderable via `Sortable.Grid`, and search scopes collections by name (lists still by name + item names).
- Home FAB opens an "Add" chooser (Add collection / Add list); Lists and Collection modes keep the direct FAB → Create list, and creating inside a collection passes `collectionId` to scope the new list's position.
- Collection detail: header block (tinted icon badge, colored name, N/total), member-list grid with search + select-mode bulk delete, pencil → edit (delete lives on Edit Collection), FAB adds a list into the collection.
- Shared `CollectionForm` (name with `validateCollectionName` + debounced duplicate check excluding the edited collection, icon grid, quick/custom color picker), `CreateCollectionScreen` and `EditCollectionScreen`.
- Drawer gains a *Collections* entry (`albums-outline`) opening a dedicated Collections screen (`ListsScreenBase` in `collections` mode: collections only, grid/list, search, drag-reorder, FAB → Create Collection, header select toggle).
- Home select mode mixes collections and standalone lists (combined `N selected`); *Delete* opens a single modal — the shared `CollectionDeleteModal` chooser (`Delete N collections?`, *Move lists to Lists* / *Delete lists too*) when a selected collection has lists, or one destructive confirm (`Delete N collections and M lists?`) when none do — deleting the standalone lists and collections together with no fallthrough.
- Per-section layout keys `homeCollectionsLayout` / `homeListsLayout` / `collectionsLayout` / `listsLayout` (defaults grid/grid/grid/list; legacy `home_layout` ignored) with Personalization rows for Home Collections, Home Lists, Collections screen, and Lists screen.
- Detail-header cleanup: list/collection detail headers show only search/select toggles (gated on items/member lists); delete moved into the Edit List / Edit Collection screens (outlined-red button above Save, empty → confirm / non-empty → chooser).
- Visual polish: the collection identity icon `albums-outline` replaces folder icons (empty states, Create/Detail headers, Add-chooser); Home's fully-empty state gets a combined "no collections or lists" message (`home-outline`); collections and lists carry a small fixed type badge (`albums-outline` / `list-outline`) plus a colored accent bar (top on grid cards, left on list rows); Home's *Collections* / *Lists* section titles show their type icon, and the *Lists* title appears even when there are only lists; on the Lists screen a collection-list shows its collection name (collection color) under the list name — that line is reserved on every row so rows match. Tile names wrap to up to 2 lines and every tile reserves two lines of height, so cards/rows keep a uniform height whether the name is one or two lines.
- i18n: `collection_*`, `collections_empty`, `home_add_collection`, `home_add_choice_title`, `home_section_lists`, `home_empty_all` / `home_empty_all_hint`, `collection_delete_many_title` / `collection_delete_combined_title` (+ messages), layout/settings keys in both `en` and `es`.
- Spec: spec/features/016-collections/.

## 017-copy-list
Status: done.

Copy a list's contents to the clipboard from the list detail screen:
- Two header-row copy buttons (shown only when the list has items): *Copy names* (`list-outline`) and *Copy all* (`copy-outline`).
- `src/utils/copyList.ts` `buildListCopyText(listName, items, withNotes)` → list name first, then a **blank line**, then each item in position order; done items prefixed `✅`; notes appended after ` — ` when copying all.
- Clipboard via `expo-clipboard` (`setStringAsync`); transient checkmark + "Copied" feedback.
- Spec: spec/features/017-copy-list/.

## 018-drag-list-into-collection
Status: done.

Drag a standalone list onto a collection on Home to group it:
- `listRepo.moveToCollection(listId, collectionId)` appends the list at the collection's end (`MAX(position) + 1`) in a transaction.
- The collections grid renders each card/row inside `Sortable.BaseZone` under a `Sortable.MultiZoneProvider`; while a list is dragged over a collection it shows an accent highlight (`dropTarget`) + `home_drop_hint` accessibility hint.
- Zones ignore collection drags (collections-grid `onDragStart` clears the dragging-list ref); the drop skips the grid's reorder for that drag.
- On Home the lists grid enables dragging with ≥ 1 list (other screens keep the `> 1` reorder guard), so a lone list can be dragged into a collection.
- Spec: spec/features/018-drag-list-into-collection/.

## 019-remove-list-from-collection
Status: done.

Drag a member list out of a collection on Collection detail to make it standalone:
- A "Remove from collection" target (pill with icon + label) appears above the FAB while a member list is dragged; dropping on it removes the list (`listRepo.removeFromCollection` sets `collection_id = NULL` and appends it at the end of the standalone lists) and skips the grid reorder.
- The target is highlighted while hovered; releasing a member elsewhere keeps reordering within the collection.
- The members grid enables dragging with ≥ 1 list on Collection detail (like Home), so a lone member can be dragged out.
- Spec: spec/features/019-remove-list-from-collection/.

## 020-complete-all-and-clear-completed
Status: done.

Batch actions for a list's items, from a toolbar under the List detail header:
- A bounded-chip toolbar (Complete all / Uncomplete all / Clear completed) shows when the list has items and no search or select mode is active; each button is disabled when its action is a no-op.
- `itemRepo.setAllChecked(listId, checked)` checks/unchecks every item of one list (Complete all / Uncomplete all); `itemRepo.deleteCompleted(listId)` transactionally deletes the checked items (cleaning up their photos) after a destructive confirmation dialog that displays the count.
- Spec: spec/features/020-complete-all-and-clear-completed/.

## 021-pin-favorites
Status: done.

Pin/favorite lists and collections (star) so they stay on top:
- The select-mode action bar gains a star action on Home, Lists, Collections, and Collection detail: **Pin** (`star`) pins every selected list/collection, **Unpin** (`star-outline`) appears when all selected items are already pinned and restores their order; the button is disabled at 0 selected (the icon depicts the result of pressing the button). Runs under `ERROR_SCOPE.pinLists`/`unpinLists` and refreshes even after a partial/failed write.
- Pinned lists and collections float to the top of their sections (`pinned DESC, position` ordering via `listRepo.setPinned`/`collectionRepo.setPinned`) and show an amber `star` indicator (theme token `c.star`, a11y `home_pinned`) next to the name on grid cards and rows; the star is also visible while in select mode so pinning/unpinning gives immediate feedback.
- The action bar's star action wraps with the other buttons so it is never clipped on narrow screens (long es labels, scaled text).
- The sortable grids are keyed on the **ordered** item ids so pinning/unpinning re-measures and re-lays out immediately (pinned cards never overlap stale slots), across Home, Lists (grid+list), Collections, and Collection detail; the key is frozen during an active drag (`useFrozenKey`).
- Dragging a single item across the pinned boundary toggles its pin — drop at/above the block **pins**, drop below **unpins** — keeping the dropped position (`listRepo`/`collectionRepo.reorderFromDrag`, applied atomically); the pinned block shows an accent tint while a non-pinned card is dragged. Deterministic (no optimistic-order/refresh race).
- Schema: `lists.pinned`, `collections.pinned` (`SCHEMA_VERSION 6`); backup includes the flags and old schema-5 backups import with everything unpinned.
- Spec: spec/features/021-pin-favorites/.

## 022-item-sorting
Status: done.

Per-list sort toggle on List detail (Manual → Name → Created) with a direction arrow, kept in local state (not a settings option):
- A compact, icon-only sort pill (`swap-vertical` + direction arrow + `chevron-down`, no mode word) is the first chip of the toolbar; it opens the shared `OptionPickerModal` with five one-tap options (Manual, Name asc/desc, Created asc/desc); the pill is primary-tinted and drag-reorder is disabled in non-manual modes. The icon-only chip keeps the toolbar one line at 375px in all nine languages; the full mode + direction live in its a11y label.
- Pure `src/utils/itemSort.ts` (`sortItems` stable, case-insensitive numeric-aware `localeCompare` for name, lexicographic for `created_at`); search keeps the active sort applied to filtered results; the choice resets to Manual on re-entry.
- Schema `SCHEMA_VERSION 7`: `items.updated_at` added to DDL/Drizzle/Zod, stamped on create/update/toggle/setAllChecked/reorder; backup round-trips it and leniently defaults it to `created_at` for schema-6 imports.
- i18n en/es keys `item_sort*`. Verified on web at 375px (all sort modes, search retention, drag persistence, reset-to-Manual, Spanish labels).
- Spec: spec/features/022-item-sorting/.

## 023-copy-lists
Status: done.

Copy a list's data into the app (beyond the feature-017 clipboard copy):
- *Duplicate list*: Edit List gains a *Duplicate list* button opening the create flow pre-filled as an editable draft (`"<Name> copy"`, same icon/color); Save creates the list and copies its items in one transaction.
- *Copy items into another list*: a third compact header action on List detail (hidden when empty or when no other list exists, `duplicate-outline` icon) opens a shared `ListPickerModal` with a descriptive title + subtitle, and appends a full-fidelity copy of the items (name, note, checked, pictures; fresh timestamps; image files deep-copied so each list owns its photos; same-name items already in the target are skipped — case-insensitive dedupe, target items never modified, positions stay contiguous); feedback names the result ("Items copied into \"<Target>\"").
- Repo: `itemRepo.duplicateItems(sourceListId, targetListId)` + a transactional duplicate-list path; no schema change (`SCHEMA_VERSION` 7).
- Spec: spec/features/023-copy-lists/.

## 024-move-list-between-collections
Status: done.

Assign / move a list between collections (and back to standalone) from Edit List, complementing drag-in/drag-out:
- A *Collection* selector row opens a `CollectionPickerModal` (all collections + *Standalone / No collection*, current selection checked); the move applies on Save via `listRepo.moveToCollection` / `listRepo.removeFromCollection` (append at destination's end, parity with drag) only when the selection changed.
- No schema or repo change (`SCHEMA_VERSION` 7).
- Spec: spec/features/024-move-list-between-collections/.

## 025-merge-lists
Status: done.

Merge one list into another:
- A *Merge into…* action on the source list **Edit List** screen (visible when the list has items **and another list exists**, hidden for locked lists; the second button of the bottom stack, under *Delete list*, amber `warning` token); it opens `ListPickerModal` (excludes self), then a destructive confirmation ("Merge N items into <Target> and delete <Source>?").
- `itemRepo.mergeInto(sourceId, targetId)` transactionally appends a full-fidelity copy of the source's items to the target (same case-insensitive name-dedupe rule as 023: same-name items already in the target are skipped and the target item is never modified), deletes the source (cleaning up only the dedupe-skipped items' photos), and rolls back on failure; after merging the app resets the stack to the target (Home → ListDetail) with a "Merged into <Target>" toast.
- No schema change (`SCHEMA_VERSION` 7).
- Spec: spec/features/025-merge-lists/.

## 026-numeric-lists
Status: done.

Lists whose items also carry a generic Amount and an integer Quantity (shopping, counting materials):
- `lists.kind` (`'standard'` | `'numeric'`), chosen in Create List and changeable in Edit List. `items.amount_minor` (integer minor units, nullable) and `items.quantity` (INTEGER, default 0); schema `SCHEMA_VERSION` 8.
- On a numeric list, `AddItemBar` / `ItemFormModal` / `ItemRow` show an Amount (2 decimals, cap 999,999.99), a Quantity stepper (0..99,999, starts at 1) and a read-only line total (`amount × quantity`); standard lists are unchanged.
- The list detail header sums **Total** (all items) and **Done** (checked items only) in integer minor units (no float drift), formatted with 2 decimals, and shows them on the **value-weight progress bar** (feature 034) — the former standalone Total/Done text rows were removed.
- Duplicate / copy-to-list / merge carry `kind` and the numeric fields (any kind into any kind); backups round-trip them with lenient defaults for older backups.
- A numeric list's tile shows a kind badge (`calculator-outline`, accessible label `list_kind_numeric`) on Home / Lists / Collection detail, so the kind is visible without opening it; standard lists and collections show none.
- `utils/numeric.ts` (parse/format/clamp/lineTotal/sumTotals); i18n en/es `list_kind*`, `item_amount_label`, `item_quantity_label`, `item_line_total_label`, `list_total_label`, `list_done_total_label`.
- Spec: spec/features/026-numeric-lists/.

## 027-locked-lists
Status: done.

Lock a list with a passphrase so its items are encrypted at rest (real confidentiality):
- Per-list passphrase (min 6 chars) → PBKDF2-HMAC-SHA-512 (600,000 iterations) → AES-256-GCM; a `vaults` table (`list_id`, `salt`, `kdf_iterations`, `kdf_digest`, `kdf_version`, `verifier`, `payload`, `updated_at`); `SCHEMA_VERSION` 8 → 9.
- Locking encrypts the items into the vault and deletes the plaintext rows in one transaction; any list can be locked (even empty — lock first, add items after unlocking); a locked list shows a lock badge, hides its progress, is excluded from search/totals, and opens a passphrase lock screen.
- Unlock decrypts into memory for the open session and re-locks on leaving the screen; edits are re-encrypted; *Remove lock* restores plaintext rows. No recovery (lost passphrase = permanent loss); photos are disallowed in locked lists (v1).
- The photo rule is enforced at the data layer too: `vaultRepo.lock` rejects items with pictures (the lock modal still blocks first), so photo-file cleanup can safely ignore vault payloads; a plaintext URI index would be required before photos could be allowed in locked lists.
- Cross-list actions (copy-to-list / merge / duplicate) are unavailable for a locked list; backup exports the vault encrypted and omits locked items from plaintext.
- KDF is native (`react-native-quick-crypto`) on device and `crypto.subtle` on web; requires a development build (no Expo Go). Crypto spike verified: PBKDF2 sha512 600k ≈ 165 ms on the emulator. In Expo Go the native crypto is loaded lazily so the app runs normally and vault actions show an explanatory message (see `docs/locked-lists.md`).
- An unlocked locked list renders as a normal list (bottom-pinned add bar, search, select, sort, batch toolbar, edit/delete), with every write re-encrypted via `saveUnlocked`; a locked list offers *Change passphrase* (current + new ×2, fresh salt, same KDF config, items unchanged) instead of *Lock list*. The photo affordance is hidden in the add bar and edit modal whenever the list is locked (so photos can't enter a locked list), and *Change passphrase* is never photo-blocked — the photos guard applies only to locking a plaintext-with-photos list.
- Spec: spec/features/027-locked-lists/.

## 028-per-kind-optional-fields
Status: done.

Configure the optional item fields (Notes, Photos) independently for standard and numeric lists:
- `Config` gains `showNotesNumeric` / `showPhotosNumeric` / `editShowNotesNumeric` / `editShowPhotosNumeric` (default `true`, DB keys `*_numeric`); the existing four keys remain the standard-list flags. No schema-version change (row-per-key config, lenient read).
- `useItemDisplayFlags(numeric)` resolves the effective flag pair; `ItemRow`, `AddItemBar` and `ItemFormModal` read through it.
- Personalization groups the optional-field cards by kind (Standard lists / Numeric lists), eight checkboxes total.
- Spec: spec/features/028-per-kind-optional-fields/.

## 029-more-languages
Status: done.

Ship the app in the same nine languages as Finly (same order, same flags):
- `LANGUAGES` = `en, es, ca, gl, eu, fr, de, pt, it`; the `language` config enum and `i18n/index` registry cover all nine.
- New translation files `ca/gl/eu/fr/de/pt/it` (typed against `en`'s `Translations`, so key parity is enforced by typecheck + an i18n parity test). Shared strings are ported from Finly; Listly-only strings (collections, items, lists, vault, numeric) are translated.
- Regional picker lists all nine in order; `lang_*` labels show each language in its own language. Native flags use emoji where available (en/es/fr/de/pt/it) and a neutral glyph for ca/gl/eu (no emoji flag); web renders SVG flags for all nine.
- The multilingual README (English + eight translations) ships under 030.

## 030-multilingual-readme
Status: done.

Ship a full multilingual README for the project (mirroring Finly), documenting the released app:
- Nine files at the repo root: `README.md` (English) + `README.{es,ca,gl,eu,fr,de,pt,it}.md`, each with a language bar linking the other eight and identical section headings.
- Sections: intro + info table (platforms, version, languages, data, themes); a feature list covering features 001-029; a screenshot gallery; a tech-stack table; Development (requirements, first run, commands, testing, project layout, database, Android build, methodology); License.
- `images/screenshots/` holds the real **375x812** captures of the web build in **dark mode** (Home empty/populated, drawer with the app version, create list, list detail, numeric list, add-item expanded, item edit, collections/lists/collection detail, lock + locked, select mode, settings hub/appearance/language/regional/personalization/data).
- Small app change for parity + the screenshot: the drawer shows `v{Constants.expoConfig?.version}` (`v1.0.0`) right-aligned at the bottom, via the new `expo-constants` dependency.
- Spec: spec/features/030-multilingual-readme/.

## 031-release-pipeline
Status: done.

Prepare the v1.0.0 release: version metadata, EAS Build scaffolding, and signing-key strategy (mirrors Finly):
- `app.json` gains `android.versionCode` (`1`) and `ios.buildNumber` (`"1.0.0"`), read by EAS via `cli.appVersionSource: "local"`; `android.adaptiveIcon.backgroundColor` aligned to Finly (`#E6F4FE`).
- `ListlyApp/eas.json` (development / preview / production profiles; production = store AAB) and a root `.easignore`. `npx eas-cli init` creates Listly's own `extra.eas.projectId`.
- Signing: the official artifact is an EAS Build, which generates and stores the Android release keystore for the project so later versions share one signature and update in place, with no uninstall. Back the key up with `eas credentials`; keystores are never committed.
- Declared `expo-font` (`~57.0.4`) so `expo doctor` passes 21/21 (peer dependency required by `@expo/vector-icons`; missing it fails the EAS build).
- CI simplified to Finly parity (test-only: `npm ci` + `npm run test:all`).
- Spec: spec/features/031-release-pipeline/.

## 032-numeric-copy-amounts
Status: done.

Include amounts, quantities and sums when copying a numeric list to the clipboard:
- Numeric item lines become `[✅ ]<name> — <amount> × <quantity> = <lineTotal>` (segment always shown, incl. quantity 1; a null amount renders as `0.00`).
- A non-empty numeric list ends with a blank line then `Total:` (all items) and `Done:` (checked only), using the existing localized `list_total_label` / `list_done_total_label`. Empty numeric lists omit the footer.
- Standard lists are unchanged. `buildListCopyText` takes an options object `{ withNotes, numeric?, labels? }` and stays pure (labels injected by `useClipboardCopy` via `useLabels`).
- Spec: spec/features/032-numeric-copy-amounts/.

## 033-amount-blank-on-focus
Status: done.

Stop forcing users to delete a pre-filled `0.00` before typing an amount when editing a numeric item:
- Focusing the **Amount** field of a numeric item clears it when the current text is empty or parses to `0` (empty, `0`, `0.00`); a non-zero amount is left untouched so it can be edited in place.
- Blurring an untouched (cleared) field restores the previous text, so a `0` amount stays `0` and a `null` amount stays empty; typing keeps the typed value and saves it.
- Logic lives in `useItemDraft` (shared by the edit modal and the add bar); `ItemAmountField` only forwards `onFocus`/`onBlur`. Quantity (a stepper) is unchanged; no way to clear an amount to "no amount".
- Spec: spec/features/033-amount-blank-on-focus/.

## 034-value-progress-bar
Status: done.

Add a second, value-weighted progress bar to numeric list headers:
- Below the existing item-count bar, numeric lists show a value bar whose fill is `doneValue / totalValue` (sum of checked value over total value), with the numbers (`3.20 / 22.93`) and a right-aligned percentage to two decimals (dot separator). No currency symbol.
- **Always shown on numeric lists**, including the zero state (`0.00 / 0.00 · 0.00 %`); absent only on standard lists. The value bar replaces the former stacked **Total**/**Done** text rows (their values now live on the bar), and carries a combined a11y label `Value progress: <done> / <total>, <percent> %`.
- Pure helpers `valueProgressPercent` / `formatPercent2` in `src/utils/numeric.ts`; no DB/repo changes. A11y label `list_value_progress_label`.
- Spec: spec/features/034-value-progress-bar/.

## 035-form-name-feedback
Status: done.

Make the Create/Edit list and collection name fields behave like Finly's forms:
- A freshly opened form is never red: the name error and border appear only after the field has been **changed or blurred**; tapping in and out with an empty name reveals the hint.
- The error is a red line above the submit button, in a **reserved two-line band** so Delete/Save never move; the input border turns red while the error is visible.
- The "Name" label row shows a live `current/max` counter (100 for lists and collections); it turns **red and bold** at the limit, and the item name/note counters gain the same style.
- Shared components: `CharCounter` (styling), `FormHint` (band), `FormField` right slot, `EntityForm` touched state; no new i18n keys.
- Spec: spec/features/035-form-name-feedback/.

## Android: a reinstall no longer restores app data
Status: done.

Uninstalling the app and installing it again came back with data from the previous install (seen while testing the v1.1.0 upgrade; the same behaviour had already been fixed in Finly):
- **Cause:** the app used Android's default `android:allowBackup="true"` with no backup rules, so the OS cloud backup copied the private SQLite database (`files/SQLite/Listly.db`) and Android **restored it on install** — even across a differently signed build of the same package.
- **Fix:** `expo.android.allowBackup: false` in `app.json`; prebuild emits `android:allowBackup="false"` in the packaged manifest, disabling cloud backup and restore (and `adb backup`). A reinstall now starts empty; data moves only through the in-app JSON export/import.
- Gate: `npm run test:all` green (86 files / 776 tests).

Spec: spec/constitution/7-platform-differences.md, spec/features/005-settings-screen/.

## Compact add-bar details
Status: done.

The expandable details area of the list-detail add bar felt top-heavy:
- Photo tiles in the inline add bar shrink to **56×56** (from 80×80), with a 20px image icon, an 18px remove badge and tighter gaps; the "Photos" title is hidden there (the icon and dashed add box identify the section), while the edit modal keeps the regular 80×80 tiles, the title and the 5-line note. `PhotoSection` / `ItemPhotosField` take an opt-in `compact` prop.
- The add-bar note input reserves **3 lines** by default (`ADD_ITEM_NOTE_LINES`, height from the same line-height/padding tokens as the edit modal); longer notes scroll inside the field.
- `tests/components/{PhotoSection,AddItemBar}.test.tsx` cover both tile sizes, the hidden compact title and the 3-line note; the updated screen was captured as **`v1.1.0-06-a-add-item-expanded-v2.png`** (a new filename so GitHub's image cache serves the new layout).

Spec: spec/features/011-item-pictures/.

## Standardise the FAB position
Status: done.

The “+” FAB sat higher on Collection detail than on Home:
- **Cause:** `ListsView` rendered its own `ScreenShell` (bottom safe-area inset), and `CollectionDetailScreen` wrapped it in a second one. On devices with a home indicator / gesture bar the inset was applied twice, so the FAB and the list's bottom padding moved up (web screenshots hid it because insets are 0).
- **Fix:** one `ScreenShell` per screen — `ListsView` is now a plain `flex: 1` view, `ListsScreenBase` and `CollectionDetailScreen` own the shell. The FAB stays the shared `Fab` with `FAB_BOTTOM_OFFSET = 56` (Finly parity), and the scroll padding is `LIST_BOTTOM_FAB_PADDING` (= offset + size + 16) so the last row clears it.
- Tests assert exactly one `screen-shell` on Home and Collection detail; gate `npm run test:all` green (86 files / 783 tests).

Spec: spec/constitution/7-platform-differences.md.

## Form feedback standard
Status: done.

Counters and validation messages were inconsistent across forms:
- **Counters:** the item edit modal showed Name/Note counters under the inputs even though both fields have labels. They now render in the label rows (`FormField right`), matching the list/collection forms (035) and Finly; the label-less add bar keeps its counters under the inputs.
- **Validation:** every invalid field gets a red border and an **inline message under the field** in every form. The hint band above Save was removed because the keyboard hid it; the lock modal reds only the field that needs fixing (passphrase/confirm/current). Messages are announced as alerts.
- **Space:** the edit-item modal uses the saved room for 3 name lines and 7 note lines; photo tiles are 64×64 (from 80) with the same `images-outline` icon as the compact add bar, and the tiles sit 8px above the buttons.
- Gate: `npm run test:all` green (86 files / 785 tests). The `03-create-list`, `05-edit-list` and `06-b-item-edit` screenshot refresh is deferred to the next UI batch.

Spec: spec/features/036-form-feedback-standard/, spec/constitution/4-design-system.md.

## Pre-release code cleanup
Status: done.

Small, behaviour-neutral refactors before v1.1.0:
- **One inline error renderer:** new `FieldError` (red, 12px, `role="alert"` + polite live region) used by `FormField`, `AddItemBar`, `LockListModal` and `VaultUnlockView`; the repeated `borderColor: invalid ? red : border` became `fieldBorderColor(colors, invalid)` in `componentStyles`.
- **`LIST_KINDS` constants** replace the remaining `'numeric'` / `'standard'` literals in `EntityTile`, `ListDetailScreen`, `useClipboardCopy` and the backup Zod enum.
- **`src/constants/layout.ts`** now owns the UI layout tokens (`PHOTO_METRICS`, `EDIT_ITEM_*`, `ADD_ITEM_NOTE_LINES`); `constants/types.ts` keeps behavioural constants and types.
- Deferred to post-release (bigger): splitting `ListDetailScreen` (674 lines) and `ListsView` (479), shared input-style/typography tokens.
- Gate: `npm run test:all` green (86 files / 785 tests). Pixel-identical, so no screenshot refresh.

Spec: spec/constitution/4-design-system.md.

## Stable numeric line totals
Status: done.

Long line totals used to stretch the numeric rows and squeeze the Amount/Quantity fields on the list detail:
- Every line total (item row, add bar, edit modal) now renders in a fixed, right-aligned slot sized for the grouped clamped maximum (`999.999,99` / `999,999.99`, scaled by the OS font scale) plus the active currency suffix (0 when currency is None); the old 16px placeholder gap is gone. It scales with the text size, shows one line with tabular digits, and never resizes the row (`LINE_TOTAL_SLOT_WIDTH` + `currencySuffixWidth()`).
- The Edit item modal adds a read-only **Total** as a third column in the same row and height as Amount/Quantity, right of Quantity; it is plain right-aligned text (no input chrome, like the compact add bar) and updates live while editing. The modal's Quantity stepper uses a compact variant (26px buttons, 5-digit value width) so the three columns fit at 375px. The item-row `amount × quantity` detail can shrink (single line) but the total keeps its slot.
- Tests: `ItemFields` (max value fits the slot, one line, right aligned), `AddItemBar` (slot survives typing the max) and `ItemFormModal` (live total, not an input). Gate: `npm run test:all` green (86 files / 788 tests); web 375px verified with 0 console errors.

Spec: spec/features/026-numeric-lists/1-spec.md.

## Currency and number format
Status: done.

Numeric amounts can now carry a currency and a decimal/grouping style:
- Settings → Regional → Money format: Currency (None + 30, searchable) and Plain (1234.56) / Comma (1.234,56) / Dot (1,234.56). Defaults are None + Plain, so existing lists look unchanged. Stored as config `currency` / `amount_format`; older backups fall back to the defaults.
- `formatAmount` appends the symbol (`12.34 €`) and applies grouping; it is used by the add bar, item rows, value bar, edit Total and the value-bar percentage. Clipboard copies use `formatAmountCode` (ISO codes such as `USD`) so `$...$` never becomes a formula in Notes apps. Inputs accept both separators and display the configured one; storage stays integer minor units.
- The fixed total slot fits the grouped maximum (`999.999,99` / `999,999.99`) plus `currencySuffixWidth()` and scales with the OS font scale; 1–2 character symbols stay inline in the edit modal, while 3-letter codes (CHF/AED/SAR) move to the Total label so the Amount input keeps its width.
- **Per-list overrides:** `lists.currency` / `lists.amount_format` (nullable, schema 10) with **Use global (…)** as the first option; a concrete value overrides the global setting, `none` disables the symbol. Create/Edit list shows the two selectors only for numeric lists; Standard hides and retains them. Duplicate carries the overrides; copy/merge keep the target format.
- Migration 10 is idempotent; backups round-trip both fields and schema-9 backups import as inherit.
- Tests: numeric formatting/parsing, slot widths, Regional screen search/apply, add bar/modal/row rendering, clipboard, config/list schemas, per-list resolution and UI, migration 9→10, backup round-trip/legacy import. Gate: `npm run test:all` green (86 files / 818 tests); web 375px verified with global and per-list formats, 0 console errors.

Spec: spec/features/037-currency-format/.

## List header actions
Status: done.

The list-detail header made long names and low-contrast list colors hard to read:
- The title row has the icon, the name with the full remaining width (**2 lines**, tail ellipsis) and the edit pencil; the copy / copy-with-notes / copy-to-list / lock actions sit in their own right-aligned row below it. The copied feedback label stays in that action group, shrinks and truncates.
- The `N/total` count and the numeric done/all amount now start at the same full-width left edge and both show a right-aligned percentage (2 decimals, list separator); the count percentage was added, and each is followed by its bar.
- The name and action icons use the theme text color (`c.text`) instead of the list color; the icon badge, progress bars and empty-state icon keep the list color.
- The batch **None** action now uses `c.primary` when enabled (matching **All**) and `c.textSecondary` when disabled, instead of the list color.
- Tests: `DetailHeader` (theme name color, two-line ellipsis, actions/count/percentage rows) and `ListDetailScreen` (None primary/secondary states and the formatted count percentage). Gate: `npm run test:all` green (86 files / 821 tests); web 375px verified with a 100-char name and all actions, 0 console errors.

Spec: spec/features/003-list-detail-screen/, spec/features/020-complete-all-and-clear-completed/.

## Distinct add-item composer
Status: done.

The bottom add area blended into the list because both used the screen background:
- The composer now uses the card surface (`c.surface`) with a 1px top border (`c.border`), matching the select-mode action bar.
- Its name/amount/note inputs, details toggle, quantity stepper and compact photo tiles use the screen background (`c.background`), so they stay visible on the surface; the edit modal keeps its regular surface tiles.
- Tests: add-bar background/border/field colors and compact/regular photo tile backgrounds. Gate: `npm run test:all` green (86 files / 823 tests); web 375px verified in light and dark themes, 0 console errors.

Spec: spec/features/003-list-detail-screen/.

## Framed list top area
Status: done.

The top of the list detail now matches the bottom composer and reads top-down:
- Order is title (two-line name) → item count row/bar → numeric value row/bar → copy/lock actions row → batch toolbar.
- The header card (title, counters, bars, copy/lock actions) and notices use the card surface (`c.surface`) with a 1px bottom border (`c.border`), so the list content is clearly separated while the top and bottom bars frame it.
- The item-level batch toolbar (sort, complete all, uncomplete all, clear completed) sits outside that card on the screen background, separated by the card's bottom border, because it acts on items rather than on the list.
- Tests: header-surface background/border, batch toolbar outside the card, and the ordered header content. Gate: `npm run test:all` green (86 files / 824 tests); web 375px verified with a long name and both counters, light/dark, 0 console errors.

Spec: spec/features/003-list-detail-screen/.

## Composer height for the keyboard
Status: done.

Opening the details area and typing a note left the last rows behind the soft keyboard. The composer and header were tightened, and the non-essential rows hide while typing:
- Note input: own style with `textAlignVertical: 'top'`/`textAlign: 'left'` (the shared centered input style was overriding it), 8px vertical padding, height 76; the amount row sits 8px below the name row.
- Compact photo tiles 48px, 6px gap, no extra bottom margin; composer padding 6/8.
- While the keyboard is visible the copy/lock actions row and the item batch toolbar are hidden, freeing about 80px; the title, counters and bars stay and everything returns when it closes.
- Tests: note top-left alignment and 48px tiles; keyboard mode hides the actions row and batch toolbar. Gate: `npm run test:all` green (86 files / 825 tests); web 375px checked for layout and overflow. The keyboard behaviour itself needs a device check (APK).

Spec: spec/features/003-list-detail-screen/.

## Composer limits and action row
Status: done.

- Action icons are back to 20px with 8px between buttons; the header-to-batch gap was trimmed (header margin 8, card bottom padding 8, batch top padding 6) so the bigger buttons still read as a separate group.
- The name/note counters are hidden in the composer, which closes the note-photo gap and removes about 34px. At the max length the field keeps its normal border (red would read as "cannot add", but the value is valid) and exposes an `accessibilityHint` plus an announcement (`item_max_length_reached`, 9 languages); the edit modal keeps its counters.
- Tests: hint at max for both fields, normal border at max, and no counters in the composer. Gate: `npm run test:all` green (86 files / 825 tests); web 375px checked.

Spec: spec/features/003-list-detail-screen/.

## Copy feedback under the actions
Status: done.

The green copy confirmation rendered inside the actions row and pushed the icons sideways when it appeared:
- `DetailHeader` now takes a `feedback` node and renders it in a fixed-height slot directly under the actions row, right-aligned; the actions row keeps only the copy/lock buttons.
- The slot is always present when the actions are visible (hidden with them while the keyboard is open), so showing or clearing the message moves nothing. The header grows ~10px once (190 -> 200) to make room.
- The message keeps its 2s auto-clear, ellipsizes on one line, uses a 16px line height that matches the slot and is announced with `accessibilityLiveRegion="polite"`.
- Tests: `DetailHeader` feedback slot (outside the actions row) and the screen-level copy confirmation. Gate: `npm run test:all` green (86 files / 827 tests); web 375px: button positions identical before/after copying, header 200px, no overflow.

Spec: spec/features/003-list-detail-screen/.

## Filled sort chip
Status: done.

- The sort chip in the batch toolbar is filled with `c.surface` (dark `#1E293B` on `#0F172A`, light `#F1F5F9` on white), so it reads as a setting next to the three bulk actions.
- When a non-manual order is active it switches to `withAlpha(c.primary, ALPHA_SELECTED)` + primary border, matching the app's selected-state tint (`IconGrid`, `SelectorInline`, selected rows). The bulk pills stay transparent with the normal border.
- Tests: surface fill in Manual, primary tint + border when sorted, bulk pill stays transparent. Gate: `npm run test:all` green (86 files / 828 tests); web 375px checked in light and dark.

Spec: spec/features/003-list-detail-screen/.

## Single-line names
Status: done.

Pasting a copied list into a name field (new list or collection) stored the line breaks in the value, and Android sized the single-line box to its content, so the field grew ~3 lines and shrank again as characters were deleted:
- New `toSingleLine()` (`utils/validation.ts`) collapses line breaks, tabs and their indentation into a single space; used by the shared `EntityForm` name input (list + collection, create + edit) and by `ItemNameField` (add composer + edit modal).
- The `EntityForm` name input gets a fixed 44px height, so no content can grow the box; the text scrolls horizontally instead.
- Notes keep their line breaks (multiline by design).
- Tests: `toSingleLine` unit cases (CRLF, tabs, U+2028/9, indentation) and screen/component checks (fixed height, pasted breaks normalized). Gate: `npm run test:all` green (86 files / 832 tests); web 375px checked. The paste behaviour is Android-specific and is confirmed with the APK.

Spec: spec/features/003-list-detail-screen/, spec/features/004-create-list-screen/, spec/features/016-collections/.

## Shared tokens and name helpers
Status: done.

Quality pass over the last UI work, with no intended visual change:
- Layout tokens: `FORM_INPUT_HEIGHT` (44), `FEEDBACK_LINE_HEIGHT` (16) and `FIELD_HEIGHT` (40); `EDIT_ITEM_FIELD_*` renamed `ITEM_FIELD_*` because the add composer shares them with the edit modal.
- Copy/batch icon names moved into `ICONS` and the clipboard action values into `COPY_ACTIONS`, replacing inline literals in the list header/toolbar.
- `toSingleLine` moved to `utils/text.ts`; `EntityForm` and `useItemDraft` now normalize seeded names too, so rows saved with line breaks are cleaned when edited.
- `useLimitAnnouncement` replaces the two duplicated max-length effects; removed a redundant `textAlign`, an unused test ID, and merged the batch row style.
- Gate: `npm run test:all` green (87 files / 832 tests); 375px web check unchanged.

Spec: (refactor, no requirement changes).

## List detail component split
Status: done.

- `CopyActions` + `CopyFeedback` (`ListHeaderActions`) and `BatchToolbar` now live in their own components and render from one spec array each, so the copied/active icon, tint and disabled logic exists once.
- The transient notices are built as an array and mapped instead of duplicating the `Text` blocks.
- No behavior change; test IDs, DOM order and visibility rules are unchanged. `ListDetailScreen` is 720 -> 539 lines.
- Gate: `npm run test:all` green (87 files / 832 tests); 375px web check (header 200px, feedback slot, sort states, batch disabled states, keyboard hiding).

Spec: spec/features/003-list-detail-screen/.

## Shared regional options
Status: done.

- New `components/settings/regionalOptions.tsx` builds the currency (symbol/ISO icon) and separator (`Plain (1234.56)`, …) options once; Settings → Regional and the per-list Create/Edit selectors both use it.
- The per-list pickers now show the currency symbols and the worked separator examples; the “Use global (…)” text keeps the bare name to avoid double parentheses.
- Gate: `npm run test:all` green (87 files / 832 tests); 375px web check of both screens.

Spec: spec/features/037-currency-format/.

## List detail list and modals split
Status: done.

- Extracted `ItemList` (scroll view + empty/no-results states + `Sortable.Grid` + auto-scroll config) and `ListDetailModals` (edit form, delete/clear confirms, sort and copy pickers, lock and info modals) from `ListDetailScreen`; 539 -> 457 lines with the same test IDs and DOM order.
- List/collection/item `name` fields now normalize through `toSingleLine` in `database/schemas.ts`, so backups (and reads) can't reintroduce line breaks the inputs already prevent.
- Gate: `npm run test:all` green (87 files / 836 tests); 375px web smoke: items render, edit modal, sort picker and copy picker open/close, no overflow.

Spec: spec/features/003-list-detail-screen/.

## Shared field surface
Status: done.

- New `fieldSurface(colors, invalid?)` in `componentStyles.ts` returns the screen-background fill + (error or normal) border used by inputs and secondary buttons.
- Adopted in the add composer, item modal, quantity stepper, photo picker, chooser/footer buttons and the text-confirm input, replacing the repeated inline `{ backgroundColor, borderColor }` objects; the item modal's outlined cancel button keeps its `borderWidth` in the StyleSheet.
- Gate: `npm run test:all` green (87 files / 836 tests); no visual change.

Spec: (refactor, no requirement changes).

## Release 1.2.0
Status: released (2026-11-29).

- Version bumped to **1.2.0** (`app.json` version + `ios.buildNumber`, `android.versionCode 3`, `package.json`, `package-lock.json`); the 9 READMEs show `1.2.0`.
- Screenshot set re-captured as `v1.2.0-*` (22 screens, 375x812, English, dark) from a **schema-10** fixture whose numeric list now carries a EUR + comma override, so the money-format feature is visible; the set adds the **currency picker** (symbols + search). The previous `v1.1.0` set was removed and `SET`, docs and AGENTS updated.
- Release contents since 1.1.0: money-format settings + per-list overrides, list-detail redesign (framed header, batch toolbar outside the card), keyboard-safe composer, copy feedback slot, filled sort chip, single-line name guarantees.
- Added before the release: keyboard-aware modals (IME + Android navigation-bar inset, note scroll), buffered destructive data actions with no post-delete success dialog, wipes that delete the item photo files only after the rows commit, no duplicate item on a double Add tap, the "Change saved" message when an import/wipe lands but the reload fails, and the photo lifecycle (saved photos survive a cancel, unsaved files are cleaned up, deletion limited to app-owned files, imports validate picture references).
- Gate: `npm run test:all` green (91 files / 871 tests).
- Artifacts from tag `v1.2.0` (commit `72bca07`): Android `preview` build `1335b16c-1949-41b6-a320-42c54c58889e` (versionCode 3, APK SHA-256 `FBF885C4C9F5456779290786A07195FD9DD235696A2AB150B9F8A704093B8548`); iOS `preview-simulator` build `1ea6ec6e-e0b2-45a4-a56a-042ad7a58543` (SHA-256 `6486315FCE9CE79CBC176AD85D1975BC76E48FF786A6384B65122E50B29CFD98`). Device check and upgrade result in `docs/upgrade-testing.md`.

Spec: spec/features/037-currency-format/, spec/features/003-list-detail-screen/.

## Release 1.3.0
Status: released (2026-12-05).

- Version bumped to **1.3.0** (`app.json` version + `ios.buildNumber`, `android.versionCode 4`, `package.json`, `package-lock.json`); the 9 READMEs show `1.3.0`.
- Screenshot set re-captured as `v1.3.0-*` (**23** screens, 375x812, English, dark) from the schema-10 fixture; it adds the **list actions menu** (`07-d-list-actions`) and corrects the Edit-list caption (duplicate/merge/delete live in More actions). The previous `v1.2.0` set was removed; `SET`, READMEs, docs and AGENTS updated.
- Release contents since 1.2.0:
  - **List actions:** one More-actions menu for copy items to another list, move to a collection, merge, duplicate and delete; moving a list between collections appends it at the end.
  - **Performance and ordering:** per-list item loading (only the open list is fetched), per-container list positions, drag-session reducer, accessible reordering.
  - **UI standardisation:** modal headers/footers, selection action bar layout, typography and modal-size tokens, readable entity badges/tiles, contrast-safe progress bars and empty state, item delete button, item-modal focus ring, collection pill and lock badge polish.
  - **Security and data integrity:** vault writes serialized with optimistic snapshots and session guards, decrypted payload validation, locked lists excluded as copy/merge targets, background relock; backup-import bounds and unknown-key rejection; per-list item cache cleared on import/reset; photo lifecycle and write-path safety; config save ordering; web persistence.
  - **Tooling:** deprecated typed APIs and the `pointerEvents` prop fail lint; structural refactor (`ProgressBar`, list-detail hooks/header/gate, `ItemFormFields`, shared entity picker, repo helpers, `ICON_SIZES`).
- Gate: `npm run test:all` green (112 files / 1023 tests); screenshot capture green.
- Artifacts from the release tree (`19c0fc1`, tagged `v1.3.0` on the main merge commit): Android `preview` build `14a79fcb-cec1-4818-a86b-084a50c532b0` (versionCode 4, APK 140.5 MB, SHA-256 `0F85F29EE796AA76BD86B70A33A71E2E267605DC3FC8234E74169917327FAB6B`); iOS `preview-simulator` build `b12660b2-03b6-4196-adfe-77a5961e9783` (30.7 MB, SHA-256 `AA300889B9269CDC7DA9A98F3F14D4F4153B0AE4397AB51BDD37967038AF81F6`). The EAS 1.3.0 preview installed over the EAS 1.2.0 preview in place and kept every row; device and upgrade result in `docs/upgrade-testing.md`.

Spec: spec/features/027-locked-lists/, spec/features/003-list-detail-screen/, spec/constitution/4-design-system.md.

## Release 1.4.0
Status: released (2026-12-23).

- Version bumped to **1.4.0** (`app.json` version + `ios.buildNumber`, `android.versionCode 5`, `package.json`, `package-lock.json`); the 9 READMEs show `1.4.0`.
- Screenshot set re-captured as `v1.4.0-*` (**24** screens, 375x812, English, dark) from the enriched schema-11 fixture: adds the **Photos library** screen (`07-e-photos`), 4 photo-bearing items / 3 distinct data-URI photos with a shared photo, entity `updated_at` metadata, and the book title `The Hitchhiker's Guide to the Galaxy`. The previous `v1.3.0` set was removed; `SET`, READMEs, docs and AGENTS updated.
- Release contents since 1.3.0: features 038–045 (entity metadata, calculator, quantity input, photo backup, Photos library, content-addressed photos, photo sharing/owners, selection UX), plus filtered selection reconciliation, multi-term list search, search clear/focus polish and pre-release hardening.
- Added the frozen `v1.3.0.sql` upgrade fixture and test for the schema 10 → 11 migration.
- Gate: `npm run test:all` green (406 files / 2639 tests); screenshot capture green (24 screens).
- Artifacts from tag `v1.4.0` (commit `f21cd54`): Android `preview` build `18b575a1-4ecc-4875-b23d-b6994375655e` (versionCode 5, APK 140.7 MB / 147,581,916 bytes, SHA-256 `6E24DC85237960C86FB653741DD9A3404B389157DB1BB941807633BFEE0A014F`); iOS `preview-simulator` build `6d6af8ae-0cfd-43ff-81c0-dab7cfeacd68` (31.9 MB / 33,429,309 bytes, SHA-256 `F064D7098B6747C94ED04D8E9EB11940A780A767206EBBE8A3074ABA4A7F19EA`). The GitHub release was published with both assets.
- Upgrade verification: EAS 1.3.0 preview (versionCode 4) installed over the temporary format-1/schema-10 fixture and locked `Someday` with `listly`; EAS 1.4.0 preview (versionCode 5) installed in place, migrated schema 10 to 11, preserved data/photos/numeric formats/locked list/settings, unlocked `Someday`, and kept data after restart. Real `listly-backup-2026-12-22.json` was restored on 1.4.0 (Compras 89/92, Viajes 9/10, Develop 0/2, Hogar 0/2, Deuda 8/9; Photos 2 photos / 609 KB). See `docs/upgrade-testing.md`.

Spec: spec/features/038-entity-metadata/, spec/features/039-calculator/, spec/features/040-quantity-input/, spec/features/041-photo-backup/, spec/features/042-photos-library/, spec/features/043-photo-content-addressing/, spec/features/044-photo-sharing/, spec/features/045-selection-ux/.

## Keyboard-aware modals
Status: done.

- New `useKeyboardInset()` reports the keyboard height on Android and iOS (0 when hidden); `ModalShell` pads the overlay by it (plus the Android navigation-bar inset, which RN excludes from the keyboard height) and clamps the card to `windowHeight − lift − 2 × overlayPadding`, so modals lift above the keyboard instead of being covered.
- The item edit modal scrolls its fields to the note on focus (after the keyboard settles), so the whole 7-line note is visible; the Data DELETE / factory-reset confirmations use the same avoidance.
- Corrected the stale 2-line/5-line notes: the modal has used 3 name lines and 7 note lines since `07e1dd6`; specs 003/015 updated.
- Tests: ModalShell keyboard padding + clamped height with a mocked inset. Gate: `npm run test:all` green (89 files / 839 tests); device check via the local APK.

Spec: spec/features/003-list-detail-screen/, spec/features/015-settings-sections/.

## Buffered destructive data actions
Status: done.

- `ModalFooter` gained `confirmLoading` (spinner + `accessibilityState.busy`) and `cancelDisabled`; `ConfirmModal` gained `busy` (spinner, Cancel disabled, dismissal blocked) and `ConfirmWithTextModal` passes it through with a read-only input while running.
- Data screen: Delete all lists, Factory reset and Import now buffer their confirm buttons; the two post-delete success alerts were removed (they fought the keyboard dismissal and Finly doesn't show them either) and their i18n keys dropped.
- Compared with Finly: export/import logic is equivalent (same backup service and share/download flow); the missing pieces were the busy feedback and the success alerts. Finly's `alertInfo` helpers were left out of scope (the import-refresh message landed later, see `## Data hardening`).
- Tests: deferred deletion asserts the confirm is `busy`, Cancel disabled and the input read-only; success-alert assertions replaced with "no alert". Gate: `npm run test:all` green (89 files / 840 tests).

Spec: spec/features/015-settings-sections/.

## Data hardening
Status: done.

- Wipes moved to `src/database/wipe.ts`: both Delete all lists and Factory reset collect the item photo URIs first, delete the rows in one transaction and remove the photo files only after it commits. Deleting the files first (the previous order) could leave rows pointing at missing files when the wipe failed.
- The item add composer ignores a second tap (or a second keyboard return) while the insert is running, so a double tap can no longer create the same item twice; the edit-item modal does the same for a slow save.
- `refresh()` (AppContext) and `reload()` (ConfigContext) now return `boolean`; import, delete all lists and factory reset report `settings_refresh_error_*` ("Change saved" + restart hint) when the change landed but the screen could not reload, instead of a clean-import dialog (which invites a duplicating retry) or a silently stale screen. A wipe that throws keeps its own error. Same idea as Finly's `resetAll` return value.
- Tests: `tests/database/wipe.test.ts` proves the files survive a failed wipe and are removed after a successful one; `AddItemBar` asserts a double press inserts once; the Data screen asserts the refresh-failure alert with a `false` stub. Gate: `npm run test:all` green (90 files / 845 tests).

Spec: spec/features/003-list-detail-screen/, spec/features/015-settings-sections/.

## Photo lifecycle
Status: done.

- `useItemPhotos` tracks the row's photos, the files created in the form and the saved photos removed in it: removing a saved photo only marks it, `finalizePhotos()` deletes it once the row is written, and `discardPhotos()` (cancel/unmount) drops only the files that were never saved. Cancelling an edit can no longer leave a thumbnail pointing at a deleted file, and photos added to the add composer without saving no longer leak files.
- Deletion is limited to app-owned photos: `isAppPhotoUri` (app documents directory + `item_photo_<timestamp>_<counter>.<ext>`) so an imported or hand-edited URI cannot make the app delete an arbitrary file.
- Backup import validates `pictures` with `isImportablePhotoUri`: data URI or app photo name, at most 3 and 8 MB each. The storage schema stays permissive so existing rows keep loading.
- Tests: `tests/utils/photoUri.test.ts`, the extended `itemPhotos` tests, `useItemPhotos` lifecycle tests and two backup cases. Gate: `npm run test:all` green (91 files / 869 tests).

Spec: spec/features/011-item-pictures/.

## Write-path and photo-file safety
Status: done.

- Every repository mutation now runs through `write()` (`withTransaction`): `create()` computes `MAX(position)+1` and inserts in one transaction, and no write can execute inside another caller's open transaction (which the single-connection web engine would roll back while the caller's promise had already resolved). `read()` is queries only.
- `writeDeletingPhotos()` in `repositories/shared.ts` collects the affected `pictures` inside the transaction and deletes the files after it commits; `itemRepo.delete/deleteMany/deleteCompleted/mergeInto`, `listRepo.delete/deleteMany` and `collectionRepo.delete/deleteMany` all use it. A rolled-back write leaves the files untouched.
- `collectionRepo.delete/deleteMany` resolve their list ids inside the transaction, closing the read→write race.
- `duplicateItemPhotos` no longer falls back to the original URI when the copy fails: a photo is dropped instead of two rows sharing one file (deleting either would have removed the other's image).
- Tests: `tests/tooling/noWritesInRead.test.ts` (source scan, with fixture cases), `itemRepo` photo-cleanup oracles (the rows are already gone when the files are deleted; a failed transaction does not call `deleteItemPhotos`), and the `duplicateItemPhotos` copy-failure case. Gate: `npm run test:all` green (92 files / 879 tests).

Spec: spec/features/002-db-design/.

## Web persistence
Status: done.

- `SqlJsDatabase` (web) no longer exports the database after every statement: writes mark it dirty and one microtask persists a single snapshot, so a burst of writes (or a whole import) produces one IndexedDB write instead of one per statement. Transactions persist once after `COMMIT` and not while open; a rolled-back transaction persists nothing.
- A failed snapshot retries once, reports through `onPersistenceError` at most once per session, and never rejects the statement: the row was already committed in memory, so surfacing a "failed write" invited duplicate retries. `flush()` is the explicit durability point and `engine.web.ts` calls it on `visibilitychange` (hidden) and `pagehide`.
- `BEGIN` now runs before the transaction counter is incremented, so a failed `BEGIN` cannot disable persistence for the rest of the session; a rejected `sql.js` load is no longer cached, so a retry can succeed.
- Tests: `tests/database/sqliteWeb.test.ts` runs the real sql.js engine and covers coalescing, commit-only persistence, rollback, nested/BEGIN failures, retry, one-time reporting, and the no-storage / already-clean flush paths. Gate: `npm run test:all` green (92 files / 886 tests).

Spec: spec/features/002-db-design/.

## Backup import hardening
Status: done.

- `parseBackup` checks `MAX_BACKUP_BYTES` (50 MB) before `JSON.parse`, and `assertImportableBackup` rejects more than `MAX_BACKUP_ROWS` (250k) rows, duplicate ids per table, duplicate vault/config keys and dangling `lists.collection_id` / `items.list_id` / `vaults.list_id` references. It runs from `parseBackup` and again at the top of `applyBackup`, before any `DELETE`, so a hand-built snapshot cannot corrupt the database. `config` values are capped at `MAX_CONFIG_VALUE_LENGTH`.
- `buildBackup` reads every table inside one transaction (consistent snapshot); `backupService` uses `initDatabase()` so migrations and foreign keys are in place, and after a successful import deletes the previous photo files the snapshot no longer references (re-importing on the same device keeps the files it keeps).
- The pickers reject an oversized file by its `size` before reading it (`BackupFileTooLargeError`), and the Data screen shows `settings_import_too_large_*` for either path. Drizzle errors are logged through `describeError`, which walks the `cause` chain to the real SQLite message.
- Tests: size/row limits, duplicate ids, dangling references, duplicate config keys, `applyBackup` refusing an inconsistent snapshot without deleting, import photo cleanup both ways, the two too-large alerts, and `describeError`. Gate: `npm run test:all` green (93 files / 898 tests).

Spec: spec/features/005-settings-screen/, spec/features/015-settings-sections/.

## Config resilience
Status: done.

- `configDefaults` now owns a typed storage vocabulary: `DB_KEY_OF` is `as const satisfies Record<keyof Config, string>` (a new `Config` field fails typecheck until it has a key) and `DB_KEY_MAP` is derived from it, so the drift/screenshot tests keep their shape.
- Reads decode and validate each setting independently: a corrupt `theme` falls back to the default theme while `language`, layouts and toggles keep their stored values; unknown storage keys are ignored; booleans accept only `true`/`1` and `false`/`0` (anything else is invalid instead of silently `false`).
- `sanitizeConfig` repairs field by field (it used to return `DEFAULT_CONFIG` if any key failed) and the new `sanitizeConfigPatch` drops invalid keys from an update, so `ConfigContext.updateConfig` never persists a value that would be rejected on read.
- Tests: per-field repair, strict boolean decoding, `toConfigRows` covering every key, and `configRepo.get()` with one corrupt row plus one valid non-default row. Gate: `npm run test:all` green (94 files / 908 tests).

Spec: spec/features/002-db-design/.

## Accessible reordering
Status: done.

- Lists and collections can now be reordered without the drag gesture: every tile exposes `Move up` / `Move down` accessibility actions (only the directions available at that edge), each carrying a localized label in the nine packs.
- The action goes through the same `reorderFromDrag` + `resolvePinOnDrop` path as a drag, so moving an unpinned list above the pinned block still pins it and moving a pinned list below still unpins it - drag and screen reader produce identical order and pin state.
- `src/utils/order.ts` (`moveWithinOrder`) computes the new id order and reports the from/to indices; `useDragSession.handleListMove` and `useListsViewData.moveCollectionBy` persist it for lists and collections.
- Tests: pure helper edges/unknown id, `EntityTile` action wiring (and absent without handlers), the hook's persistence + pin case + edge no-op, and an isolated `ListsView` integration test. Gate: `npm run test:all` green (96 files / 921 tests).

Spec: spec/features/021-pin-favorites/.

## Move a list between collections
Status: done.

- The list actions menu gains a *Move to collection* row (`albums-outline`) that opens the shared `CollectionPickerModal` with the current collection preselected and a *Standalone / No collection* row; it is hidden when the list is standalone and no collections exist.
- Choosing a different collection persists through `listRepo.moveToCollection`, the standalone row through `listRepo.removeFromCollection`, then refreshes and **stays on the list detail** with a transient *Moved to …* line in the header feedback slot. Choosing the current collection is a no-op and a failed write logs without navigating.
- Tests: `ListDetailScreen` move flows (into a collection, between collections, out of one, stays on the list with its confirmation, current-collection no-op, hidden row, failure). Gate: `npm run test:all` green (96 files / 922 tests).

Spec: spec/features/016-collections/.

## List actions menu
Status: done.

- The list detail header gains a *More actions* (`ellipsis-horizontal`) button that opens a menu ordered *Move to collection → Copy items → Duplicate list → Merge into… → Delete list*; each row carries a one-line description and its own tone (move neutral, copy primary, duplicate accent, merge warning, delete red). Copy is hidden without items or another list, move is hidden when the list cannot move, merge is hidden when it cannot merge, and duplicate is hidden for locked lists. The header keeps only the clipboard copies, the lock and the menu.
- The copy-to-list picker loses its subtitle (the explanation is the menu row) and its list is still excluded from the targets; the copy feedback stays in the reserved header slot.
- Edit List becomes a pure form (name, icon, color, type, currency/format) with only *Save*; the collection row, merge, duplicate and delete move out of it, and the now-unused `CollectionSelectRow` is removed.
- Delete confirms, removes the list, refreshes and returns Home; merge reuses `useMergeFlow` (reset to the target list); duplicate opens Create List with `duplicateFromListId`.
- The merge and passphrase-changed confirmations now render in the reserved header feedback slot (right-aligned, one line, no height change) instead of a centered line under the header.
- Tests: the actions menu contents/order and conditions, duplicate navigation, delete confirm/cancel + `popToTop`, merge into a target with the reset notice, merge and passphrase notices in the header slot, and Edit List no longer rendering the secondary actions. Gate: `npm run test:all` green (96 files / 922 tests).

Spec: spec/features/016-collections/.

## Modal headers and footers
Status: done.

- New `ModalHeader`: a tinted icon badge (32×32, tone-tinted, hidden from screen readers) followed by a centered title (`fs(18)`/700, two lines max) and an optional centered subtitle (`fs(13)`), with the badge vertically centered with the title block.
- Every dialog now carries a header icon: pickers (more/copy/move/merge/sort/language/currency/separator), item form, lock/change passphrase, color picker, add chooser, photo source, confirms (trash or merge) and the delete-all warning. The fullscreen note/photo viewers stay title-less.
- `ModalFooter` gains a neutral single-action close (`closeLabel`) and a left-aligned tertiary action; single-action dialogs no longer render their close as a primary button. Item Form and the photo source chooser use the shared footer, and the item form keeps its left destructive *Delete item* text action.
- The design system documents the action-button rules (header icons, More actions order/tones, footer hierarchy) and the modal standard (primitives, header, icon map, geometry, viewers).
- Tests: `ModalHeader` (centered title/subtitle, tone tint) and `ModalFooter` (neutral close, destructive tertiary) plus the existing modal suites. Gate: `npm run test:all` green (98 files / 926 tests).

Spec: spec/constitution/4-design-system.md.

## Readable entity badges and tile polish
Status: done.

- Entity icons render in a solid circle of the entity colour with a white or near-black glyph chosen by WCAG contrast (`contrastInk`): grid cards get the same 40px circle as list rows, detail headers and list/collection pickers use the solid badge, and the create/edit icon grid previews the chosen colour (selected tile). Colour-swatch checks and the “more colours” glyph follow the same ink rule.
- The collection delete modal uses theme ink for names, a 28px solid badge per collection row and a neutral circle around the action icons; the list fits exactly four 40px rows (184px) and shows the scroll indicator only when more than four collections are selected.
- List detail select mode adds the 8px top gap that the hidden batch toolbar used to provide.
- Tests: `contrastInk` (quick colours, dark colours, invalid input), `IconGrid` selected-colour preview, `EntityTile` badge ink, and `CollectionDeleteModal` four-row sizing plus indicator. Gate: `npm run test:all` green (100 files / 932 tests).

Spec: spec/constitution/4-design-system.md.

## Item delete button
Status: done.

- The Edit item modal footer now renders *Delete item* as an outlined red button beside Cancel and Save, matching the Edit List/Collection delete triggers, instead of a plain red text action.
- The final “Delete this item?” confirmation keeps the filled red button; the design system states that destructive triggers are outlined red and confirmations filled red, never plain text.
- Audit result: this was the only plain-text action inside a modal; every other delete surface already used a button, row or confirmation. The screen-level *Remove lock* link stays as-is.
- Tests: `ModalFooter` asserts the outlined destructive button (border and ink) and its press. Gate: `npm run test:all` green (100 files / 932 tests).

Spec: spec/constitution/4-design-system.md.

## Item modal focus ring
Status: done.

- Web: focusing the Edit item name/note/amount fields showed Chrome's focus ring with its left and right sides clipped, because the fields are exactly as wide as the modal's `ScrollView` (`overflow: hidden auto`) and the ring is painted outside the field box.
- Fix: the item modal scroller pulls its clip box 4px into the card padding (`marginHorizontal: -4`) and its content adds the same padding back, so the fields keep their exact position and width while the ring has room on all four sides. No other modal changes the focus treatment; the other scroll container (entity form) already insets its fields.
- The platform focus ring is kept (not restyled); the design system records the 4px room rule for any horizontally clipping container around full-width fields.
- Tests: the RN test renderer has no CSS overflow, so this is verified in the browser (light/dark, 375 and 748px); gate `npm run test:all` green (100 files / 932 tests).

Spec: spec/constitution/4-design-system.md.

## Lists view split
Status: done.

- `ListsView` (517 lines) is now a 192-line composition: `ListsSections` owns the sortable collections/lists grids, section titles, empty state choice and the remove-from-collection target; `ListsActions` owns the add FAB or selection bar plus the add chooser and delete confirmation; `ListsEmptyState` picks the search/mode placeholder.
- Tile rendering, sortable keys (`useFrozenKey`), column count and the screen-reader move actions moved into `ListsSections`, next to the data they render; `useListsDrag` exports `ListsDragHandlers` so the section component receives the drag surface as one typed object.
- No behaviour change: the same grids render in the same order, the same drag/selection hooks stay in `ListsView`, and the existing `ListsView`/reorder/Home tests pass unchanged. Gate: `npm run test:all` green (100 files / 932 tests); web checked at 375px (Home, Lists, Collections empty, collection detail empty, search/no-results, select mode, add chooser).

Spec: spec/constitution/3-roadmap.md.

## Per-list item loading
Status: done.

- `loadAppData` no longer reads every item row: the global search uses a new `itemRepo.searchNames()` projection (`list_id`, `name`, validated by `itemSearchRowSchema`) and the app data carries `itemNamesByListId` instead of a full item map.
- `AppContext.itemNamesByListId` feeds search; `AppContext.itemsByListId` is now a per-list cache filled by `ensureListItems(listId)`, and `dataVersion` re-fetches the open list after any refresh/mutation. `ListDetailScreen` ensures its list on mount and shows a spinner only until that first read, so opening a list never loads other lists' photos.
- Local benchmark (sql.js, 300 items × 80 KB photo, 10 runs): full `SELECT *` median **13.97 ms / 24.58 M chars** vs projection **0.12 ms / 2.6 K chars**.
- Tests: new `appData` suite (sections, names, locked ids, no `listAll`, failure propagation), `itemRepo.searchNames` projection test, names-based filter tests; existing ListDetail/ListsView suites unchanged via the stub. Gate: `npm run test:all` green (101 files / 937 tests). Web and device checked (Home, search by item name, open list, toggle item survives the refresh).

Spec: spec/features/002-db-design/.

## Per-container list positions
Status: done.

- `listRepo.reorder` and `reorderFromDrag` now number positions **per container** (`collection_id`, with standalone lists as their own container) instead of writing a global `0..n` over the dragged ids. A mixed order from the Lists tab keeps each container's sequence, so collection members never inherit base-list positions; single-container grids behave as before and the pin logic is unchanged.
- Collection drops still append (`moveToCollection`/`removeFromCollection` via `nextPosition`): a collection card is a container target, not a slot, so there is no index to pass. The audit's "drop index" item is closed as intentional.
- `itemRepo.create` computes the next position at the end of its list inside the same write when the caller omits it; `useItemStore`, `AddItemBar` (its `position` prop is gone) and `ListDetailScreen` no longer compute `max + 1`. The vault keeps its own computation because encrypted items never touch the SQL table.
- Tests: `listRepo` per-container `reorder` and `reorderFromDrag` + pin, `itemRepo.create` append/per-list/explicit position, composer/store assertions that no client position is sent. Gate: `npm run test:all` green (101 files / 941 tests). Web check: adding an item appended it at the end and it was removed cleanly. Device check: adding an item to a list appended it; no logcat errors.

Spec: spec/features/002-db-design/, spec/features/003-list-detail-screen/, spec/features/009-reorder-lists/.

## Drag session reducer
Status: done.

- `useCollectionDropZones` (five refs, two drop signals) is replaced by `useDragSession`, a `useReducer` state machine with explicit phases (`idle` → `dragging` → `dropping`), a typed action list and pure `dragSessionReducer` exported for tests. `useListsDrag` is now `useDragSession` + `useDragOrder`.
- The handler surface (`start`/`end`/zone/remove/reset/`handleListMove`) is unchanged, so `ListsSections`/`ListsView` did not change. Persistence and `refresh()` stay in the hook.
- One `stateRef` mirror remains, on purpose: the sortable library can fire `onItemDrop` and `onDragEnd` in the same tick, so drag end must see the handled drop before React commits. Every transition goes through `dispatchSync`, keeping the mirror in step with the reducer.
- Tests: new `dragSessionReducer` transitions (start list/collection, hover, handled drop, remove drop, end-while-pending, reset preserves the pending write) plus the migrated behaviour suite (`useDragSession.test.ts`, 20 cases). `useListsDrag` and the `ListsView` integration suites are unchanged. Gate: `npm run test:all` green (101 files / 947 tests).
- Web 375: long-press drag reordered two lists, the order survived a reload. Device: two temporary lists were drag-reordered and then deleted; no logcat errors.

Spec: spec/features/009-reorder-lists/, spec/features/021-pin-favorites/.

## Typography and modal size tokens
Status: done.

- New `TYPE_SCALE` (`constants/typography.ts`): micro 11, caption 12, label 13, body 14, control 15, subtitle 16, heading 18. All 92 mapped `fs(<literal>)` sites across 42 files now use `fs(TYPE_SCALE.<role>)`; the one-offs (17/19/20/22/24/42) stay literal because they are icon sizes, line heights or a fixed slot width. Values are unchanged, so there is no visual diff.
- New modal presets in `componentStyles.ts`: `MODAL_SIZES` (narrow/default/wide), `MODAL_PADDING` (compact/default/comfortable), `MODAL_OVERLAY_PADDING` (none/compact/default) and `MODAL_MAX_HEIGHT` (default/tall). `ModalShell` defaults and the seven dialogs with explicit geometry now take presets that keep their current values.
- `MINOR_UNITS` and `DECIMALS` in `utils/numeric.ts` replace the money literals in parsing and formatting.
- A tooling test (`tests/tooling/typeScale.test.ts`) fails if a mapped `fs()` literal reintroduces a size outside the scale.
- Tests: existing style/format suites pass unchanged (same values); new type-scale guard. Gate: `npm run test:all` green (102 files / 948 tests). Web and device spot check for no visual change.

Spec: spec/constitution/4-design-system.md.

## Route, icon and palette vocabulary
Status: done.

- `ROUTES` in `constants/types.ts` mirrors `RootStackParamList` via `satisfies`; all `navigate('X')` literals and the navigator's screen/drawer names use it (`Main` stays literal because it is the drawer wrapper, not a stack route).
- `ICONS` gains the drawer/settings group (`home`, `settings`, `appearance`, `regional`, `personalization`, `data`, `checkbox`) and shared glyphs (`chevronForward(+Outline)`, `menu`, `alertCircle`, `camera`, `images`, `search`, `closeCircle`, `close`, `star(+Outline)`, `checkmarkCircle`, `ellipseOutline`, `squareOutline`, `checkboxFilled`); the inline names and the duplicated settings icons in `AppNavigator`/`SettingsScreen` now come from it.
- `constants/listColors.ts` defines the quick colours once as ordered `{ value, label }` pairs; `QUICK_COLORS` and `QUICK_COLOR_LABELS` are derived. `flagColors.ts` gains the French/German/Portuguese/Italian triads used by `FlagIcon.web`.
- Tests: `tests/constants/vocabulary.test.ts` (route keys equal values, every icon is a valid name, every quick colour has a label). Existing component suites pass unchanged. Gate: `npm run test:all` green (103 files / 951 tests). Web and device spot check for no visual change.

Spec: spec/constitution/4-design-system.md.

## Domain enums and update helpers
Status: done.

- `ENTITY_KINDS`, `TILE_LAYOUTS`, `VAULT_MODES` and `CONFIRM_ACTIONS` join the shared vocabulary (`key = value as const`, derived types). `EntityTile`/`ListsSections` use the entity/layout constants, `useDragSession` reuses `EntityKind`, `LockListModal` uses `VaultMode`, and the Data screen uses `ConfirmAction`.
- `LIST_KINDS.standard` now feeds the three `listRepo` kind defaults and the Drizzle `kind` default (the frozen `001_initial` DDL is untouched).
- Boolean columns go through `toFlag()` on every write (item toggle, pin/unpin, drag pin change) instead of inline `? 1 : 0`.
- New `pickDefined()` (`utils/pickDefined.ts`) replaces the hand-written `if (x !== undefined)` chains in `itemRepo`/`listRepo`/`collectionRepo` updates, keeping `null`, `0`, `false` and `''`.
- Tests: `pickDefined` (drops only `undefined`, keeps falsy values, no mutation) and the vocabulary test also checks every enum is keyed by its value. Gate: `npm run test:all` green (104 files / 955 tests). Web and device spot check for no behaviour change.

Spec: spec/constitution/4-design-system.md.

## Context and collection-screen tests
Status: done.

- `AppContext` now has direct coverage: initial load (lists/collections/names/locked ids + `dataVersion`), refresh success/failure (old data kept, `false` returned), `ensureListItems` caching, and a slow first read never overwriting a newer one.
- `ConfigContext` is tested against the real provider (the global test stub is unmocked in that file): defaults while loading → stored config/colors/language, valid patch persisted + palette swapped, rollback + log on save failure, invalid patch ignored, `reload()` true/false keeping values on failure. `useToast` was exported so the toast timer can be tested directly; the error subscription is covered too.
- `CreateCollectionScreen` has its missing tests: form defaults, create with the selected icon/colour → repo call, `refresh()` and `goBack()`, duplicate-name rejection, and a failed create staying on the screen with the error logged.
- No behaviour change (only the new `useToast` export). Gate: `npm run test:all` green (108 files / 971 tests).

Spec: spec/constitution/3-roadmap.md.

## Database tests through the migration chain
Status: done.

- New `tests/database/migrateTestDatabase.ts` opens the real chain (`migrateDatabase`) instead of hand-running `createSchema` + `010_list_amount_format`; `listRepo`, `itemRepo`, `collectionRepo`, `vaultRepo` and the sql.js contract suite now fail if a future `SCHEMA_VERSION` step is not applied to their fixtures.
- Removed the duplicated "single-column list" case in `CollectionDetailScreen.test.tsx`.
- Harness baseline updated (108 files / 970 tests). Deferred: consolidating the repeated expo-sqlite/AppContext mocks and an `AppNavigator` render test.
- Gate: `npm run test:all` green.

Spec: spec/constitution/3-roadmap.md.

## UI polish: collection pill, lock badge, form and footer
Status: done.

- Lists rows show the collection as a solid pill in the collection colour, with the icon and name in `contrastInk`, so light collections stay readable over the list's tinted tile; the hidden placeholder keeps row alignment.
- Locked lists lose the name lock and the "Locked" text: a 16px lock badge sits on the entity icon badge (card and row), the progress line is hidden but keeps its height, and the tile label announces the state. `list_locked_progress` was removed from the nine packs.
- `EntityForm` derives required/max validation during render and keys the debounced duplicate result to the name it checked, so the first keystroke no longer paints the empty field's error; typing also drops a stale duplicate hint immediately.
- `ModalFooter`: the inline destructive trigger (Edit item) is pinned left and sized to its content, with Cancel/Save grouped on the right; confirmations keep Cancel left / filled Delete right and the selection bar is unchanged.
- Tests: EntityTile pill ink + lock badge/label, ModalFooter placement, first-keystroke and duplicate-clearing cases. Gate: `npm run test:all` green (108 files / 974 tests).
- Web 375 check with the screenshot fixture: Home/Lists pills readable with both inks, locked row and card show only the lock badge, the first typed character leaves the field clean, and the Edit item footer puts Delete on the left.

Spec: spec/constitution/4-design-system.md.

## Selection action bar layout
Status: done.

- The select-mode bottom bar is now two rows: the count (`N selected`) alone on top, left-aligned, and the actions below it.
- Delete (filled red) sits at the left; Pin and Cancel keep their natural widths on the right. When the measured buttons do not fit (narrow width, large text, long translations such as German *Anheftung aufheben*), all buttons fill the row equally, Delete still first.
- Fit detection seeds from `width < 360 || fontScale > 1.2`, then measures the row and the natural button widths (`selectionBarNeedsCompact`), resetting on width/font-scale changes; no wrapping.
- The bar stays visible at 0 selected with the buttons dimmed, and the count is announced (`accessibilityLiveRegion`).
- Tests: count/actions rows, button order, disabled state, compact seed and fit helper. Gate: `npm run test:all` green (108 files / 980 tests).
- Web 375: Spanish 3-button bar (Delete left, Unpin/Cancel right), German unpin falls back to equal full-row buttons, and the item bar keeps Delete left / Cancel right.

Spec: spec/constitution/4-design-system.md.

## Icon-only delete trigger in the item modal
Status: done.

- `ModalFooter`'s inline destructive trigger is now a 46px icon-only outlined red button (trash icon) pinned to the left, instead of a labeled Delete button. The localized label stays as the accessibility label; the icon is decorative.
- Removes the language-dependent trigger width (German was the tightest footer) and frees space for Cancel/Save; the in-modal confirmation keeps the explicit filled red labeled Delete.
- Tests: ModalFooter asserts the icon-only square, label, border and press; ItemFormModal opens the confirmation from the trigger. Gate: `npm run test:all` green (108 files / 981 tests).
- Web 375 (German): 46×45 outlined red bin at the left, Cancel/Save right, confirmation unchanged.

Spec: spec/constitution/4-design-system.md.

## Contrast-safe progress bars
Status: done.

- The list-detail header bars (item count and numeric value) fill with a contrast-adjusted list colour: `ensureContrast(color, background, 3)` keeps the colour unchanged when it already reaches 3:1 and otherwise moves only its lightness toward white (dark theme) or black (light theme). The icon badge and list name keep the exact list colour.
- The track is now a neutral `textSecondary` tint (20%) with a 1px 40% border and grows to 8px (6px fill), so empty bars and the 0% state stay visible in both themes.
- Tests: `ensureContrast` unchanged/lighten/darken/invalid input; `DetailHeader` keeps a high-contrast fill exact and adjusts both bars when the colour matches the surface, with the neutral bordered track.
- Web 375: dark theme with a `#0F172A` list and light theme with a `#F8FAFC` numeric list both show the fill and the bordered track at 0/partial/100%; standard and numeric bars share the fix.
- Gate: `npm run test:all` green (108 files / 987 tests).

Spec: spec/constitution/4-design-system.md.

## Contrast-safe empty state and icon badges
Status: done.

- The List detail empty state paints its 64px icon with `c.textSecondary` instead of the list colour; `EmptyState` no longer accepts a colour and `ItemList`/`ListDetailScreen` drop `emptyColor`. The list icon shape stays, and the identity colour remains in the header badge/name.
- `EntityIconBadge` gains a 1px `withAlpha(textSecondary, 25)` hairline around the solid circle, so the badge stays visible when the entity colour matches the page; the glyph keeps `contrastInk`.
- Tests: the List detail empty icon uses theme ink; the badge asserts the 1px neutral border. Gate: `npm run test:all` green (108 files / 987 tests).
- Web 375: a `#0F172A` empty list on dark and a `#F8FAFC` empty list on light show the neutral empty icon and a visible badge ring.

Spec: spec/constitution/4-design-system.md.

## Post-1.2.0 audit fixes
Status: done.

- **Vault:** mutations now read a synchronous `itemsRef` and save through a promise queue, so overlapping toggles/adds keep every change, temp ids stay distinct and an older seal cannot land last; `changePassphrase`/`removeLock` flush the queue first. Failed encrypted saves are logged through `saveLockedList` instead of rejecting unhandled. `removeLock` gives negative vault-only ids fresh values (two vaults can both hold `-1`), and `reorder` keeps items missing from a partial order. Tests: overlapping toggles/adds, partial reorder, failed-save logging, two vaults with `-1`.
- **Collections:** deleting a collection with "move lists out" (single or bulk) now appends the members to the standalone container with fresh `0..n` positions instead of keeping their collection positions. Tests assert the resulting order.
- **Backup import:** validates item amount/quantity ranges, name/note max lengths, and hex list/collection colours before touching the database; legacy valid backups are unaffected.
- **Vocabulary/cleanup:** routes in resets/replace and the drawer route, entity kinds, sort keys/directions and the remaining Ionicons are constants; `list_collection_label` and `ALPHA_BADGE` removed; badge-hairline/track-border alphas are tokens; `copyItemsInto` no longer returns unused source ids; search parses terms once.
- Gate: `npm run test:all` green (108 files / 996 tests). No visual change (same glyphs and values).

Spec: spec/constitution/2-tech-stack.md, spec/constitution/4-design-system.md.

## Post-1.2.0 audit round 2
Status: done.

- **Locked targets:** the copy/merge pickers omit every locked list, and `copyItemsInto` rejects a source or target that has a vault row, so plaintext can never enter a locked list. Tests cover both pickers and the repository guard.
- **Vault failures:** saves publish only after a successful queued seal (guarded by a session token, so a late save cannot repopulate a relocked list); a failed save reverts the unsaved pending snapshot, and `add`/`update`/`remove` propagate so the add bar keeps its draft and the item modal stays open. Decrypted payloads are validated with Zod before use.
- **Data fixes:** `withAlpha` expands 3-digit hex; config saves are serialized with a per-key rollback; copy feedback only appears after success; the web export delays `revokeObjectURL` and native exports delete their temporary file; `AppContext` prunes cached items for deleted lists.
- **Tokens:** `BACKUP_MIME`, shared `isValidHexColor`, `EMPTY_ICON_SIZE`, `PILL_RADIUS`, `MIN_TAP_TARGET`, `DANGER_BUTTON_SIZE`, and named backup-picker timing constants.
- Tests: locked targets, failed-save publishing/retry, failure propagation, malformed vault payload, 3-digit alpha, config race, cache prune, modal photo finalization. Gate: `npm run test:all` green (108 files / 1006 tests).

Spec: spec/features/027-locked-lists/, spec/constitution/4-design-system.md.

## Post-1.2.0 audit round 3 (lock-session UX)
Status: done.

- **Vault unlock buttons:** `VaultUnlockView` disables *Unlock* and *Remove lock* (dimmed, `accessibilityState.disabled`) while the passphrase field is empty, so neither action can silently no-op; both enable as soon as a character is typed.
- **Background relock:** new `useRelockOnBackground` relocks an unlocked vault immediately when the app goes to `background`, ignores the transient `inactive` state, subscribes only while a session is unlocked (normal lists are unaffected) and removes its listener on unmount.
- Tests: disabled/enabled unlock+remove buttons and wrong-passphrase error; relock on background, ignore inactive, no listener while locked, cleanup on unmount. Gate: `npm run test:all` green (110 files / 1012 tests). Phone check: lock/unlock and background/return both re-lock while keeping the passphrase flow intact.

Spec: spec/features/027-locked-lists/.

## Post-1.2.0 audit round 4 (data hardening)
Status: done.

- **Cache invalidation:** `AppContext` exposes `clearListItemsCache()` (drops every cached item row and invalidates in-flight per-list reads); Settings → Data calls it after a successful import, delete-all and factory reset, so a reused list id cannot flash the previous install's items/photos.
- **Backup import:** config rows with an unknown key are rejected with `invalid_format` before anything is deleted (known keys come from `DB_KEY_OF`); app-generated backups and every stored setting still import.
- **Creates:** `listRepo.create`/`duplicate`, `itemRepo.create` and `collectionRepo.create` use `INSERT … RETURNING` and return the row SQLite wrote (validated with the Zod row schemas) instead of hand-built objects with JS timestamps, removing the `created_at`/`updated_at` drift.
- Tests: cache clear + stale in-flight read, import/reset cache calls, unknown config key, stored-row fidelity for the three creates, invalid sort value falls back to the default. Gate: `npm run test:all` green (110 files / 1018 tests).

Spec: spec/constitution/2-tech-stack.md.

## Post-1.2.0 audit round 5 (deprecation guard)
Status: done.

- **Deprecated aliases:** the 18 `toThrowError(...)` assertions in `tests/database/backup.test.ts` use `toThrow(...)`; the other Vitest aliases (`toBeCalled*`, `toReturn*`, `toMatchTypeOf`) were already unused.
- **Detection:** type-aware `@typescript-eslint/no-deprecated` now runs on `src/**` and `tests/**`, so any API marked `@deprecated` in its types fails `npm run lint` (verified with a probe: `toThrowError` is reported with "Use `toThrow` instead"). Lint stays fast with the cache (~6 s warm).
- **Runtime deprecation:** the `pointerEvents` JSX prop moved into `style` in `Toast` and `RemoveFromCollectionTarget` (RN warns about the prop); `no-restricted-syntax` bans it. No legacy `expo-file-system` imports remain (already `File`/`Paths`), and the image picker already uses the `mediaTypes: ['images']` form.
- One inline suppression in `FlagIcon.web.tsx`: react-native-svg merges the deprecated transform `x`/`y` into `Rect`'s shape props, so the rule reports SVG coordinates.
- Gate: `npm run test:all` green (110 files / 1018 tests; no test count change).

Spec: spec/constitution/2-tech-stack.md.

## Post-1.2.0 structural refactor (UI)
Status: done.

- **Progress:** `ProgressBar` extracted from `DetailHeader` (same track/fill testIDs, 8px geometry, contrast-adjusted fill, neutral bordered track).
- **List detail:** split into `useListDetailActions` (menu/lock/move/delete/notice), `useListDetailVault` (session + focus/background relock + error handling), `useListDetailProgress`, `ListDetailHeader`, `ListDetailLockGate` and `listDetailStyles`; `ListDetailScreen` drops from 579 to 451 lines with the same testIDs and behaviour.
- **Item modal:** `ItemFormFields` owns the scrollable name/numeric/note/photo area; `ItemFormModal` drops from 388 to 211 lines and keeps submit/delete/photo lifecycle.
- **Pickers:** one `EntityPickerModal` (badge rows, navigate vs select mode, source exclusion, standalone row, empty label) backs `ListPickerModal` and `CollectionPickerModal` with unchanged props.
- **Shared logic:** `otherUnlockedLists` used by the screen and the modal host; repo helpers `caseInsensitiveEquals` and `inCollection` replace the repeated `LOWER(…)` and `IS NULL` expressions.
- **Toast:** `ToastProvider` is error-driven only; the unused `useToast` context/hook is gone.
- **Tokens:** `BACKUP_APP`/`BACKUP_KIND`, `KEYBOARD_SETTLE_MS`/`PRESSED_MAX_MS`, `CollectionDeleteModal` height derived from row constants, shared flag geometry and an `ICON_SIZES` map (53 literals replaced, values unchanged).
- Tests: `ProgressBar` and `listFilters` suites added; existing screen/component/repo suites unchanged in behaviour. Gate: `npm run test:all` green (112 files / 1023 tests).

Spec: spec/constitution/4-design-system.md.

## Entity metadata (created / modified)
Status: done.

- **Schema:** `SCHEMA_VERSION` 10 → 11 with the idempotent `011_entity_updated_at` step adding a nullable `updated_at` to `lists` and `collections`; items keep their existing timestamps. Drizzle/Zod/types updated, backups carry the field and older backups import it as `NULL`.
- **Semantics:** a new list/collection starts with `updated_at = NULL` ("never edited"). Renaming, recolouring, changing icon/kind/currency/amount format, or moving the list into/out of a collection stamps it; pinning, reordering and item changes do not. The background content-address photo dedupe leaves item timestamps untouched, and the keep-lists mode of a collection delete stamps the moved lists.
- **UI:** read-only `EntityTimestamps` block (clock mark for `Created`, refresh mark for `Updated`) on the list Edit screen, collection Edit screen and item edit modal: `Created` always, `Updated` only when it differs from `created_at`. Format `HH:mm - d mmm yyyy` with localized short month names (`months_short` added to the 9 packs); lowercase dates preserve the pack casing only for proper-noun months such as German `Mär`; invalid/out-of-range timestamps render nothing; `parseDbDate`/`formatDateTimeShort` helpers.
- Tests: migration chain/upgrade/drift, backup round-trip + legacy import, repo stamping (edits/moves stamp; pin/reorder do not), formatter/component/modal/screen coverage. Gate: `npm run test:all` green (113 files / 1035 tests). Phone check on the local Gradle APK: created-only, edit → Updated, pin unchanged, move stamped, item modal Created/Updated.

Spec: spec/features/038-entity-metadata/, spec/features/002-db-design/.

## Drawer footer safe area
Status: done.

- The drawer version moved into `DrawerFooter` (`testID="drawer-version"`): same right alignment, top padding and right padding, but `paddingBottom = insets.bottom + 12` from `useSafeAreaInsets`, so the Android gesture/navigation bar no longer covers `v1.3.0`.
- `AppNavigator` renders `<DrawerFooter version={appConfig.expo.version} />` after `DrawerContentScrollView`; the inline footer and its style are gone. Web and 3-button navigation look unchanged.
- Tests: `tests/components/DrawerFooter.test.tsx` (zero inset keeps padding 12; a 24 dp inset becomes 36; text/alignment). Gate: `npm run test:all` green (114 files / 1037 tests). Phone check: the version sits above the system bar with the same right alignment.

Spec: spec/constitution/6-screens.md.

## Numeric calculator
Status: done.

- Numeric lists get a calculator button in the compact add row and in the item edit modal's Amount label row; the modal evaluates `+ − × ÷` with precedence (safe parser, no `eval`), accepts dot/comma decimals using the list separator, and accepts the result (including 0) into Importe. Invalid, negative, div-by-zero and over-max results show `calc_error` and keep Accept disabled.
- Opening prefills the current non-zero amount (trailing zeros trimmed); zero/blank opens empty. Digits append, `C` clears, backspace deletes, `=` collapses to the result.
- The edit Amount field drops its 6px override and uses the shared 12px field padding, matching Name/Note.
- Tests: calculator util, CalculatorModal, AddItemBar and ItemFormModal integration, i18n parity. Gate: `npm run test:all` green (116 files / 1051 tests). Phone check: add and edit flows with comma and dot lists.

Spec: spec/features/039-calculator/.

## Editable quantity input
Status: done.

- The quantity value is now a digits-only `TextInput` between the `-`/`+` steppers (number pad, `selectTextOnFocus`, 4-digit `maxLength`) in both the add bar and the item edit modal. Typing updates the line total live, clearing normalises to `0` on blur, and the steppers keep working and disable at the bounds.
- `MAX_QUANTITY` drops 99,999 -> 9,999 so four digits fit the compact numeric row at Large text with the calculator icon. Backups keep accepting the legacy 10,000..99,999 values through `LEGACY_MAX_QUANTITY`; new exports stay at 9,999 and no existing row is migrated.
- The value slot is font-scale aware (`fs(44) x OS fontScale`) and compact stepper buttons are 24 dp. At Large app text or a larger OS font scale the numeric row stacks into Amount + calculator and Quantity + Total, so the Amount input stays usable at 375 px.
- Tests: QuantityStepper typing/sanitization/truncation/clamp/bounds/blur, live totals in the add bar and edit modal, legacy backup import. Gate: `npm run test:all` green (117 files / 1063 tests). Phone check at Large text and the maximum OS font scale with 9999.

Spec: spec/features/040-quantity-input/.

## Portable photo backups
Status: done.

- New photos are re-encoded as JPEG (q0.7) and downscaled to 1600 px on the longest side through `expo-image-manipulator` (native and web); the cache copy is removed and duplicate photos are still byte-copied.
- `BACKUP_FORMAT_VERSION` 2 adds `data.photos` (app photo name -> base64 data URI). Format 1 still imports; export embeds every app photo file, including the ones referenced only by encrypted locked-list payloads.
- `MAX_BACKUP_BYTES` 50 -> 100 MB; export estimates the embedded size before reading bytes and refuses an over-cap backup with a clear alert. Stored photos whose data URI would exceed the per-photo import cap are skipped (and reported as missing on import), and the temporary export file is removed even without sharing.
- Import writes the embedded bytes back into the document directory, rewrites the item URIs (or data URIs on web), keeps restored photos during the orphan cleanup and reports how many photos an older backup could not restore.
- Import rejects non-string `pictures` entries cleanly, measures the backup cap in UTF-8 bytes, and restores a photo file it overwrote when the import fails.
- Tests: format 1/2 validation, export embedding/cap, import rewrite/missing count/locked-list keep, resize/JPEG/cache, Data screen alerts. Gate: `npm run test:all` green (117 files / 1076 tests). Phone check: exported 11 lists / 74 items, imported a format-2 backup containing one real photo file, uninstalled/reinstalled, imported it again and the photo rendered in the viewer; the 3 legacy missing photos were reported by the partial-import alert.

Spec: spec/features/041-photo-backup/.

## Photos library
Status: done.

- New drawer screen **Photos**: photos grouped by list and item with per-photo sizes, a summary card, the estimated embedded-backup size against the 100 MB cap, the unlinked (locked-list/orphan) size and a missing-photos filter/cleanup. The estimate includes the item/list JSON base (UTF-8) plus the embedded files; on web the base already holds the base64 data URIs. Library loads are sequenced so a stale response cannot replace a newer one, and the base estimate serializes only the metadata (photo payloads are measured separately).
- Collection and list section headers share `PhotoSectionHeader`; the card/section spacing and badge sizes live in `PHOTO_CARD_METRICS` (no visual change).
- Tap a thumbnail for the fullscreen viewer, an item for its list detail; search by list/item; empty/no-results states.
- Select mode with per-photo selection and **select all/deselect all** over the visible photos; deleting rewrites every referencing item's `pictures` in one transaction and removes app-owned files only after the commit. Missing references are dropped without touching files.
- Tests: photo library builder/filters/formatter, `itemRepo.removePhotos`, selection/library hooks, `SelectAllRow`, screen summary/filter/viewer/navigation/selection. Gate: `npm run test:all` green (124 files / 1110 tests). Web 375 px: summary/sections, select all + delete, empty state, Large text. Phone: the Photos drawer entry, real missing references (3) with the filter/confirm (cancelled to keep the data), item navigation, Medium and Large text.

Spec: spec/features/042-photos-library/.

## New item rows keep full size
Status: done.

- `ItemList` passes `itemEntering={null}` / `itemExiting={null}` to `Sortable.Grid`. `react-native-sortables` starts an entering row at `scale: 0.5`; expanding the compact add bar's note/photo details and closing the keyboard or picker interrupted that animation, leaving the new row half-size until a remount. Reordering, drag and layout transitions are unchanged.
- Tests: the grid-props assertion (entering/exiting disabled). Gate: `npm run test:all` green (124 files / 1111 tests). Phone: a note item added through the compact bar with the keyboard open rendered at full size immediately (the previous half-scale row was reproduced before the fix); the test item was removed afterwards. The photo picker did not launch on the test device, so that path relies on the shared grid fix and unit test.

Spec: spec/features/003-list-detail-screen/.

## Photo pickers recover after activity recreation
Status: done.

- Android drops Expo's activity-result launchers when it destroys and re-creates `MainActivity` (font/display-size change, locale, or "don't keep activities" + resume), so `launchImageLibraryAsync` / `launchCameraAsync` rejected with `Attempting to launch an unregistered ActivityResultLauncher` and the picker stayed dead until the process restarted.
- `patches/expo-modules-core+57.0.26.patch` backports Expo PR #49634 (issue #50386): `launch()` re-registers the key against the live Activity on the main thread, so the gallery and camera open again. `patch-package` applies it from the `postinstall` hook, EAS included; delete the patch when upgrading to `expo-modules-core` 58+ (`patches/README.md`).
- `src/utils/pickerErrors.ts` detects the rejection and `useItemPhotos` shows `item_photos_picker_unavailable` / `item_photos_picker_restart` (9 language packs) instead of failing silently; ordinary errors stay quiet.
- Tests: the detection plus the gallery/camera restart alert and the silent ordinary error. Gate: `npm run test:all` green (125 files / 1117 tests). Phone (local release build): after a font-scale 1.15 change and after "don't keep activities" + Home/resume (Activity re-created with the JS process alive) both the gallery and the camera opened; a real photo was picked into the compact add bar and then removed (file deleted), with no ReactNativeJS errors. Font scale and the developer option were restored.

Spec: spec/features/003-list-detail-screen/.

## Reveal the added item and anchor the keyboard
Status: done.

- The add flow now returns the created row (`useItemStore.add` / vault add returns it) and `useItemScroll.requestReveal(id)` brings that exact row into view with the minimum scroll and the 12px edge gap. It measures the row against the ScrollView content and waits for its position to settle: `Sortable.Grid` mounts the new cell at the content origin before laying it out, so an early measurement read the top of the list.
- The reveal works in every sort (not only Manual). When an active search would hide the new item, the search closes so the row can be shown.
- `useItemScroll` tracks offset/viewport/content from the list's events; `isListAtBottom` plus the keyboard effect keep a list that was at the bottom anchored when the keyboard opens, while a mid-list position is left alone.
- `AddItemBar` still calls `onAdded` only after a written row, so a failed insert keeps the draft and never scrolls. The compact top gap and select-mode padding are unchanged.
- Tests: the reveal/at-bottom math, the hook (settled reveal, already-visible row, missing row, keyboard anchor vs mid-list), store/bar return propagation, `searchHidesItem` and the screen wiring. Gate: `npm run test:all` green (127 files / 1138 tests). Web 375 px: Manual adds, Name ascending/descending and Created descending all scrolled from the bottom to the new row; adding Tea while searching Milk closed the search and revealed Tea. Phone: Manual and Name Ascending revealed the new row; opening the keyboard at the bottom kept the last rows above the bar, a mid-list position stayed put, and adding while searching closed the search and revealed the row. The three test items were deleted.

Spec: spec/features/003-list-detail-screen/.

## Compact list keeps a top gap
Status: done.

- With the keyboard open the batch toolbar is hidden, and the first item row sat directly on the header border. `ItemList` now takes `contentPaddingTop`, and the list passes `ITEM_LIST_EDGE_GAP` (12px, shared with the bottom edge above the composer) while the keyboard is open. Select mode keeps its own 8px and the normal (toolbar visible) view is unchanged.
- Tests: the keyboard-open screen test asserts the toolbar is gone and the list content is padded by 12px; with the keyboard closed the toolbar returns and the content has no extra top pad. Gate: `npm run test:all` green (127 files / 1128 tests). Native-only criterion (web has no keyboard height): phone check confirmed the gap above the first row in the compact view and the unchanged toolbar spacing once the keyboard closed.

Spec: spec/features/003-list-detail-screen/.

## Content-addressed photos
Status: done.

- New photos are re-encoded as before, then named by the SHA-256 of the stored bytes (`item_photo_<64hex>.jpg`); an identical photo reuses the existing file instead of writing a second copy. Legacy timestamp names stay valid.
- Copies, duplicate lists and merges now share the same URIs instead of copying files. Every row-deletion path (items, selected/completed items, lists, collections) scans the remaining `pictures` inside the transaction and deletes a file only when no item references it; the add/edit form does the same through `itemRepo.deletePhotosIfUnreferenced`. Wipe still removes every app photo.
- Backups keep one `data.photos` entry per file name and accept both name formats; no schema or format change. The UI is unchanged: the shared badge, per-reference deletion and the merge action are feature 044.
- Tests: hash/legacy names, hashed save/reuse, draft dedupe/created cleanup, shared deletion across item/list/collection/merge, backup import. Gate: `npm run test:all` green (127 files / 1142 tests). Web 375 px: the same image added to two items produced one shared data URI (the summary counts it once) and deleting one item kept it for the other. Phone: one 66 KB file shared by two items; deleting the first owner kept the photo and its viewer opened; deleting the last owner dropped the library from 5 photos / 556 KB to 4 / 489 KB with no unlinked size. The test items were deleted.

Spec: spec/features/043-photo-content-addressing/.

## Photo owners, automatic dedupe and missing UI
Status: done.

- Shared photos now show a count badge plus the **other item names** ("Also in ..."), and tapping the caption/badge opens a **Used in** sheet listing every list/item with navigation; the current item is highlighted. The caption wraps inside the 56 px photo cell (max 3 lines) so a long name never widens the cell or shifts the grid.
- Legacy duplicate files are collapsed automatically at startup and after a backup import: files are grouped by size, only same-size candidates are hashed, every item is repointed to the canonical `item_photo_<hash>.jpg` and the old copies are deleted after the commit. There is no merge button; failures are logged. Per-reference delete and reference-aware file cleanup stay.
- The missing-photo actions moved into a warning card under the summary with a one-line explanation and two centred, wrapping buttons (Show only missing / Show all, Remove missing), replacing the left-aligned chip and bare text.
- The list sections now sit inside their collection as one container card: the band is the card header (icon/colour, name, totals, chevron) over a hairline divider with a left accent in the collection colour, its lists keep their own tappable header and their item cards use the screen background fill so the collection > list > item nesting reads without extra borders. Lists with no collection go under a "Not in a collection" label above a neutral card (no label when the user has no collections), and search also matches the collection name.
- List, collection and card totals now count **distinct photo files** instead of references: a URI shared by two lists counts once there and matches the summary, while an item header keeps the references it shows.
- Tests: owners/refs, merge grouping/prepare and the size prefilter, `removePhotoRefs`/`replacePhotoUris`, the automatic cleanup service, the collection bands/standalone split, and the screen owners/missing/selection/collection flows. Gate: `npm run test:all` green (129 files / 1163 tests). Web 375 px: the shared photo showed "Also in Read Dune" (and the reverse), the Used in sheet listed both owners and navigated, and the missing card (crafted backup) showed the explanation and two centred buttons — the filter toggled to "Show all photos" with only the missing item, and Remove missing cleared the reference; with a crafted collection backup Home sat above Groceries/Budget, Work (no photos) was hidden, Someday fell under "Not in a collection", the band opened the collection and the Groceries header opened the list. Phone: Owner A/B showed "También en ..." with the 2 badge; the "Usada en" sheet listed both Deuda items; the 3 pre-existing missing photos showed the new card and the filter hid the non-missing items. The test items were removed, the shared file went with the last owner and the missing references were left untouched. No duplicate files existed for the automatic cleanup; it is covered by the service/repo tests.

Spec: spec/features/044-photo-sharing/.

## 045-selection-ux
Status: done.

Finly-style bulk selection across every list surface:
- Selection indicators: rows and the select-all row lead with a checkbox glyph (filled primary when selected); grid cards show a checkbox chip at their top-right plus the theme-primary border and a stronger tint (the entity-colour tint still identifies the list/collection); selected photos take a primary border plus a top-left checkbox chip (always visible in select mode), and the tile exposes a checkbox role/state.
- A select-all row sits above the list on Home, Lists, Collections, Collection detail and List detail (Photos already had one): one tap selects/clears every visible entity, the count shows the visible total, the row hides when nothing is visible, and the first section keeps a 12 px gap under its border.
- `useSelectMode` gained `allSelected`, `setSelection` and `toggleSelectAll`; Home's row selects its collections and standalone lists together.
- List and photo selection share one `useSelectionSet` core (`useSelectMode` / `usePhotoSelection` compose it), and `allInSet` / `everyInSet` / `toggleSelectionSet` centralize the "all selected" rules used by `ListsView` and `ListsScreenBase`. Tiles announce selection through the checkbox state instead of a fabricated "1 selected" label.
- Indicator and photo metrics are named (`TILE_CORNER_INSET`, `SCREEN_PADDING`, `LIST_ROW_GAP`, chip size/radius, photo cell/line caps/border widths); the tile badge wrapper is reused instead of duplicated, and no visual value changed.
- The collection pill stays visible in select mode so tiles keep their height, and List detail now uses the same 12 px gap under the select-all row as the other screens.
- Photos renders its select-all row outside the list header, so it stays pinned while the summary and photos scroll, matching the other screens.
- No schema change; bulk delete, pin, drag/reorder and locked-list rules are unchanged. `SelectionCheck` and its tokens were removed.
- Tests: indicators (checkbox, tile border/check, photo chip), the hook select-all API and the Home/Lists/Collections/Collection detail/List detail rows and flows. Gate: `npm run test:all` green (131 files / 1182 tests). Web 375 px: Home 4 items, Lists 5, Collections 2, Collection detail 2 and List detail 5, each selected and deselected in one tap with the count; no page errors. Phone: Home selected its 6 collections/lists and the Deuda list its 3 items in one tap, with the action bar counting them.

- Spec: spec/features/045-selection-ux/.

## Shared-photo removal confirmation
Status: done.

- Removing a photo from an item's form now shows accurate wording for shared files: it is removed from this item, and the file is permanently deleted only when no other item uses it. `item_photos_remove_message` was updated in all nine language packs through `scripts/i18n.mjs`.
- Tests: `PhotoSection` asserts the new confirmation message while keeping the cancel/confirm behavior covered. Gate: `npm run test:all` green (139 files / 1223 tests). Phone: editing a Deuda item showed the new Spanish message; cancelling kept the photo reference untouched.

Spec: spec/features/011-item-pictures/, spec/features/044-photo-sharing/.

## Shared repository write helpers
Status: done.

- `listRepo` now shares one list insert mapping for `create`/`duplicate` and one per-container reorder helper for `reorder`/`reorderFromDrag`; `collectionRepo` shares its move and cascade delete paths between `delete` and `deleteMany`. Behavior and SQL semantics are unchanged.
- Tests: repo suites cover create/duplicate/reorder/drag-reorder/move and cascade photo cleanup; added an empty-reorder no-op regression test for `listRepo.reorder` / `reorderFromDrag`. Gate: `npm run test:all` green (139 files / 1224 tests). Phone: duplicated a list, drag-reordered it above the original (persisted), and cascade-deleted a temporary collection with its list; the safety backup was restored and the app closed.

Spec: (refactor, no requirement changes).

## Shared item insert mapping
Status: done.

- `itemInsertValues` in `database/repositories/shared.ts` is the single Drizzle item insert mapping for `itemRepo.create`, `copyItemsInto` and `vaultRepo.removeLock`; optional id/timestamps are omitted unless provided and nullable/flag/count fields get their defaults.
- `backup.applyBackup` derives its raw item INSERT columns/placeholders from `itemSchema.shape` and maps snapshot values by column, so item column changes cannot silently drift from the backup SQL.
- Tests: the drift test asserts the helper and backup columns cover every item column and that minimal inserts omit optional id/timestamps; repo, vault and backup suites cover behavior. Gate: `npm run test:all` green (139 files / 1225 tests). Phone: created a temporary list and item, duplicated the list, locked it and removed the lock (items restored), then re-imported the safety backup (backup raw-SQL item insert) to restore the original data and closed the app.

Spec: (refactor, no requirement changes).

## Shared transient feedback hook
Status: done.

- `useTransientValue` now owns transient timers for clipboard copy feedback, list-detail move/passphrase notices, and the post-merge notice; showing again replaces the value and restarts the timer, while `clear`/unmount cancels it. `ListDetailScreen` reads the move notice string directly.
- Remaining raw Ionicon literals moved into `ICONS`: `SelectSearchHeader` uses `ICONS.search`/`ICONS.closeFilled`, `SelectToggleButton` uses `ICONS.close`/`ICONS.checkbox`, and `OptionPickerModal` uses new `ICONS.radioSelected`/`ICONS.radioUnselected`.
- `regionalOptions` gained `buildLanguageOptions` and `selectedOptionLabel`; `RegionalScreen` uses them for the language/currency/format rows.
- Tests: new `useTransientValue` hook tests cover show/clear, timer reset on replacement, explicit clear and unmount cleanup. Gate: `npm run test:all` green (140 files / 1229 tests). Phone: copy-list feedback appeared and cleared; the Regional language picker showed all nine languages with flags and the configured selection.

Spec: (refactor, no requirement changes).

## List-detail lock actions in the vault hook
Status: done.

- `useListDetailVault` now owns `lockList` and `changePassphrase` (repository calls, wrong-passphrase suppression and unexpected error logging); `ListDetailScreen` builds one `submitLock` handler preserving the close/refresh/notice order.
- `ListDetailModals` no longer imports `vaultRepo`, logging or vault session types; it receives `list`, `collections` and `unlockedLists` from the screen, which now derives `hasOtherLists` from the same memo.
- Tests: added screen coverage for locking with the entered passphrase (`readPlainItems` -> lock -> close/refresh) and unexpected lock failure logging/modal; existing change-passphrase and picker tests remain green. Gate: `npm run test:all` green (140 files / 1231 tests). Phone: a temporary empty list locked, unlocked, had its passphrase changed and its lock removed successfully; the safety backup restored the original data and the app was closed.

Spec: (refactor, no requirement changes).

## Shared list kind fields
Status: done.

- New `ListKindFields` component owns the kind selector plus conditional numeric currency/format fields for Create/Edit list (still omitted in duplicate mode).
- New `listKindOverrides` helper is shared by the create/update payloads: numeric sends kind + currency/amount_format (including nulls), standard sends only kind. `NumericListFormatFields` reuses `selectedOptionLabel` for its separator label.
- Tests: new unit test for the payload helper; existing Create/Edit list screen tests cover field visibility and save payloads. Gate: `npm run test:all` green (141 files / 1233 tests). Phone: temporary numeric list created with Libra esterlina/Punto overrides; the edit screen showed them, switching to standard hid the fields and switching back to numeric retained them; the safety backup restored the original data and the app was closed.

Spec: (refactor, no requirement changes).

## Shared item calculator and numeric fields
Status: done.

- New `useItemCalculator` hook owns calculator visibility, amount-format decimal separator and accept/cancel wiring for both `AddItemBar` and `ItemFormFields`.
- `AddItemBar` builds its amount/quantity/line-total elements once for both stacked and inline layouts; `lineTotalSlotWidth` is shared by `ItemLineTotal` and the modal Total field; `ItemFormModal` builds its draft seed once.
- Tests: new `useItemCalculator` hook tests plus an `AddItemBar` stacked large-text calculator check; existing item field/modal tests stay green. Gate: `npm run test:all` green (142 files / 1236 tests). Phone: added a numeric item via calculator (15,00 x 2 = 30,00 EUR), edited it to 24,00 x 2 = 48,00 EUR (calculator and non-zero focus retained), checked the stacked large-text layout, then restored the safety backup.

Spec: (refactor, no requirement changes).

## Data screen actions hook
Status: done.

- New `useDataActions` hook owns the export/import/delete-all/factory-reset workflows, busy state and the confirm/typed-confirm modal configs; the two typed-modal booleans collapse into one typed action and the nested confirm ternary becomes a switch.
- `DataScreen` now only renders the data rows and the two modal wrappers, with no database, backup, Alert or platform imports.
- Tests: existing 24 DataScreen tests cover all export/import/wipe/confirmation/error paths unchanged. Gate: `npm run test:all` green (142 files / 1236 tests). Phone: export saved to Downloads with failure-free feedback, the safety backup import restored the data, and the delete-all and factory-reset typed DELETE modals opened and were cancelled; the temp exported backup was removed, the safety backup stayed intact and the app was closed.

Spec: (refactor, no requirement changes).

## Sentinel string constants
Status: done.

- `ItemFormFields` uses `CURRENCY_NONE` for the code-in-total fallback; `currencies.ts` owns `CURRENCY_NONE_LABEL_KEY` and the none entry; `NumericListFormatFields` uses one `FORMAT_INHERIT` sentinel constant for both inherited currency/format options.
- Tests: existing Create/Edit list and ItemFormModal tests cover inherited options and 3-letter code totals. Gate: `npm run test:all` green (142 files / 1236 tests). Phone: the Create List numeric form showed `Usar global (...)` and the picker's `Usar global (Euro)` option (then cancelled); a Deuda item edit showed its Total row.

Spec: (refactor, no requirement changes).

## Named font weight and typography tokens
Status: done.

- Added `FONT_WEIGHT` roles, `TEXT_SIZE_SCALE` (all text-size multipliers), and `TYPE_SCALE.headerTitle`/`drawerTitle`; replaced all raw numeric `fontWeight` literals in `src` and named remaining loose line-height/preview size values without changing rendered values.
- Added a tooling guard rejecting raw numeric `fontWeight` literals and extended the type-scale guard to the new header/drawer roles; shared the full `TEXT_SIZE_SCALE` map between formatters and the stacked numeric row threshold.
- Tests: new `fontWeight` tooling test; existing CharCounter, formatter, stacked-row and type-scale tests green. Gate: `npm run test:all` green (143 files / 1237 tests). Phone: Home, list detail and Appearance rendered normally with unchanged weights/sizes; the app was closed.

Spec: (refactor, no requirement changes).

## Shared SQL pragma and table-clear helpers
Status: done.

- Added `FOREIGN_KEYS_SQL` in `database/constants.ts` and reused it in native init and the web engine (constructor and persistence reopen).
- Extracted `clearTables(database, { keepConfig })` in `database/wipe.ts`, shared by `wipeRows` and `backup.applyBackup` with unchanged delete order and transaction boundaries.
- Tests: existing wipe/backup/sqliteWeb suites cover the unchanged behavior. Gate: `npm run test:all` green (143 files / 1237 tests). Phone: re-imported the safety backup on the local release build and confirmed the import completion dialog/data restore; the app was closed.

Spec: (refactor, no requirement changes).

## Schema-derived backup insert columns
Status: done.

- `BACKUP_INSERT_COLUMNS` now derives column lists from the collection/list/item/vault/config row schemas; `applyBackup` builds one placeholder SQL per table and maps values by column (including legacy undefined -> null), replacing the remaining handwritten INSERT statements.
- Tests: `dbDrift` now verifies every backup column list matches both its schema keys and the real migrated table order, alongside existing backup/upgrade round-trip tests. Gate: `npm run test:all` green (143 files / 1238 tests). Phone: re-imported the safety backup on the local release build and confirmed the import completion dialog/data restore; the app was closed.

Spec: (refactor, no requirement changes).

## Shape, radius and shadow tokens
Status: done.

- Added `SMALL_BORDER_RADIUS`, flag corner/stripe tokens, and FAB/modal shadow/elevation tokens; replaced hardcoded radii, circle sizes and shadow values in the flag icons, pickers, chooser/delete modals, vault badge, item edit button, FAB and modal shell.
- Values are unchanged; no layout or visual differences.
- Tests: existing component/screen style tests cover the rendered values. Gate: `npm run test:all` green (143 files / 1238 tests). Phone: checked the Home FAB shadow, Add chooser modal shadow/icon circles and Regional language flags, then closed the app.

Spec: (refactor, no requirement changes).

## Chrome spacing and layout tokens
Status: done.

- Added shared surface padding, modal footer spacing, button padding and subtle pressed-opacity tokens in `componentStyles.ts`; reused them in settings/form chrome, modal footers, error boundary and the add chooser.
- Named remaining small layout literals in the drawer, photos empty state, color picker preview, note focus scroll offset, item note preview line count and text-confirm modal field.
- Values are unchanged; no layout or visual differences.
- Tests: existing component/screen style tests cover the rendered values. Gate: `npm run test:all` green (143 files / 1238 tests). Phone: checked Home, Settings, the Add chooser/modal footer and the color picker, then closed the app.

Spec: (refactor, no requirement changes).

## Remaining raw icon literals and guard
Status: done.

- Added `ICONS.move` and the three theme glyphs; replaced the last raw icon names in the collection-delete chooser, selection action bar default and Appearance theme options. Removed the now-unused `IconName` casts/import.
- Added `tests/tooling/icons.test.ts` to reject raw icon glyph literals in JSX and icon fields, allowing only `constants/icons.ts` and `constants/listIcons.ts`; updated the harness baseline.
- Tests: existing component/screen tests cover the same glyphs. Gate: `npm run test:all` green (144 files / 1240 tests). Phone: checked Appearance theme icons, Home select-mode pin/delete icons and the collection-delete chooser icons, then cancelled and closed the app.

Spec: (refactor, no requirement changes).

## Large-text add composer controls

Status: done.

- Added `scaledControlHeight` (scaled control text + OS font scale, never below `FIELD_HEIGHT`) and applied it to the add-bar name/amount inputs, details toggle, Add button and `QuantityStepper` row/value height, so placeholders and typed text no longer clip at maximum text scale.
- The stacked numeric add bar now wraps its fixed-slot Total onto its own right-aligned line inside the composer padding when Quantity + Total no longer fit (`flexWrap`, `maxWidth: '100%'`, auto left margin).
- Tests: `formatters` covers the height thresholds and invalid font scales; `AddItemBar` covers the default control heights, stacked total wrap styles and existing numeric behavior. Gate: `npm run test:all` green (144 files / 1245 tests). Phone: checked the numeric list add bar at Listly Large + Android font scale 2.0 and at Listly Large + OS 1.0, with details expanded; restored Medium text size and OS font scale 1.0.

Spec: spec/features/003-list-detail-screen/, spec/features/026-numeric-lists/, spec/features/040-quantity-input/.

## Large-text numeric item rows

Status: done.

- Added `effectiveTextScale` and extended `useStackedNumericRow` with `numericLayoutFor`/`useNumericLayout` (`inline` / `stacked` / `wide` at effective scale > 1.5).
- At wide scale the edit modal gives Total its own full-width right-aligned row (keeping Quantity separate), and numeric item rows stack the calculation detail above the right-aligned Total so neither clips or ellipsizes; Large + OS 1.0 layouts stay unchanged.
- Tests: formatter effective-scale cases, hook layout thresholds, edit-modal wide-row style, item-row wide-stack style. Gate: `npm run test:all` green (144 files / 1251 tests). Phone: checked the Spanish numeric list row and edit modal at Listly Large + OS 2.0 and Listly Large + OS 1.0; restored Medium + OS 1.0 and closed the app.

Spec: spec/features/026-numeric-lists/, spec/features/040-quantity-input/, spec/features/003-list-detail-screen/.

## Stacked selection action bar at large text scales

Status: done.

- Added `selectionBarUsesStackedActions` using `effectiveTextScale` (threshold 1.5); when the bar is compact above that scale, the action group switches to a vertical full-width stack so Delete / Pin / Cancel labels stay on one line. Natural and compact row layouts below the threshold are unchanged.
- Tests: helper threshold cases plus a component test for column layout, button order and stretched full-width buttons. Gate: `npm run test:all` green (144 files / 1253 tests). Phone: checked Home and List detail select mode at Listly Large + OS 2.0 and Home select mode at Listly Large + OS 1.0; restored Medium + OS 1.0 and closed the app.

Spec: spec/features/010-bulk-select-delete/, spec/features/021-pin-favorites/.

## Large-text labels, pickers, headers and modal footers

Status: done.

- Stack header titles shrink/ellipsize on one line with reserved horizontal padding so long titles keep a gap before right-side actions.
- Inline selectors (`SelectorInline`) stack options vertically full-width above effective scale 1.5; picker row labels wrap to 2 lines and descriptions to 4 lines; `ModalFooter` stacks buttons full-width above effective scale 1.5 so long localized labels never wrap mid-word.
- Tests: selector stacked layout in Appearance, picker row line limits, modal footer stacked pair and danger-action layouts. Gate: `npm run test:all` green (145 files / 1257 tests). Phone: checked Collection header, Appearance, Personalization, Sort picker, More actions and item modal footer at Large + OS 2.0, plus Appearance at Large + OS 1.0; restored Medium + OS 1.0 and closed the app.

Spec: spec/features/007-home-and-nav-polish/, spec/features/015-settings-sections/, spec/features/022-item-sorting/, spec/features/003-list-detail-screen/, spec/constitution/4-design-system.md.

## Shared large-text layout threshold and numeric layout hook

Status: done.

- Centralized the stacked-layout effective-scale 1.5 threshold in `STACKED_LAYOUT_FONT_SCALE` (`constants/typography.ts`) and `usesStackedLayout` (`utils/formatters.ts`); reused it in `SelectionActionBar`, `SelectorInline`, `ModalFooter` and `numericLayoutFor`, removing four duplicate constants.
- Renamed `hooks/useStackedNumericRow.ts` to `hooks/useNumericLayout.ts`, removed the compatibility alias and updated `AddItemBar`, `ItemFormFields`, `ItemRow` and tests; behavior unchanged.
- Tests: threshold moved to `formatters` and hook tests renamed/merged. Gate: `npm run test:all` green (145 files / 1256 tests). Phone: spot-checked Appearance, Sort picker footer and numeric edit Total at Large + OS 2.0 and restored Medium + OS 1.0.

Spec: (refactor, no requirement changes).

## Shared stacked-layout hook

Status: done.

- Added `hooks/useStackedLayout.ts` and reused it in `SelectorInline`, `ModalFooter` and `SelectionActionBar`; added `isStackedTextScale` so `numericLayoutFor` reuses its computed effective scale.
- Behavior unchanged. Tests: new hook tests plus the existing component/selector/footer/formatter suites. Gate: `npm run test:all` green (146 files / 1259 tests). Phone: spot-checked Appearance, Sort picker footer and numeric edit Total at Large + OS 2.0, then restored Medium + OS 1.0.

Spec: (refactor, no requirement changes).

## Large-text batch toolbar and select-all labels

Status: done.

- `BatchToolbar` wraps its bulk pills into two lines with a wider basis above effective text scale 1.5 so Todo/Nada/Limpiar stay on one line; normal scale keeps one non-wrapping row.
- `SelectAllRow` stacks the label above the count at high effective scale (label up to 2 lines), keeping the label and count readable; normal scale keeps the single-line row.
- Tests: new BatchToolbar component test and SelectAllRow high-scale layout test. Gate: `npm run test:all` green (147 files / 1262 tests). Phone: checked Spanish list batch toolbar, select/deselect-all row at Large + OS 2.0, and the normal single-row toolbar at Large + OS 1.0; restored Medium + OS 1.0 and closed the app.

Spec: spec/features/020-complete-all-and-clear-completed/, spec/features/045-selection-ux/.

## Typed backup error codes

Status: done.

- Added `BACKUP_ERROR` (`invalidJson`, `invalidFormat`, `newerVersion`, `tooLarge`) and derived `BackupValidationCode` from it; replaced the raw `BackupValidationError` codes and `useDataActions` comparisons, keeping the existing wire values.
- Tests: existing backup/backupService/DataScreen suites pin the same code strings. Gate: `npm run test:all` green (147 files / 1262 tests). Phone: launched the release build and opened Settings → Data; restored Medium + OS 1.0 and closed the app.

Spec: (refactor, no requirement changes).

## Shared form-field box tokens

Status: done.

- Added `FIELD_BOX` (border 1, `BUTTON_BORDER_RADIUS`, padding 12/10) in `componentStyles` and spread it into the inputs/triggers of confirm, lock and vault modals, Settings/Numeric picker rows and EntityForm; named `QuantityStepper`'s value vertical inset.
- Values are unchanged. Tests: existing form/component/screen suites cover the fields. Gate: `npm run test:all` green (147 files / 1262 tests). Phone: checked Regional picker triggers and the Create list name field on the release build, then closed the app.

Spec: (refactor, no requirement changes).

## Screen search hook

Status: done.

- Added `useScreenSearch` (query, active flag, open/close) and replaced the duplicated local state/callbacks in CollectionDetail, ListsScreenBase, ListDetail and Photos screens.
- Tests: new `tests/hooks/useScreenSearch.test.ts`; existing screen suites cover the search UI. Gate: `npm run test:all` green (148 files / 1266 tests). Phone: checked Home and List detail search filter/close on the release build; Photos shows 0 photos so its header search is hidden; closed the app with OS 1.0.

Spec: (refactor, no requirement changes).

## Shared modal message component

Status: done.

- Added `ModalMessage` (secondary/danger tone, body/label size) and replaced the duplicated message markup and style in ConfirmModal, InfoModal and LockListModal.
- Tests: new `tests/components/ModalMessage.test.tsx`; existing modal/screen suites cover the call sites. Gate: `npm run test:all` green (149 files / 1269 tests). Phone: checked the lock list modal and delete-confirm modal on the release build, then cancelled and closed the app with OS 1.0.

Spec: (refactor, no requirement changes).

## Photo byte formatter hook

Status: done.

- Added `useFormatBytes` and used it in PhotoItemCard, PhotoSummaryCard and PhotoSectionHeader; PhotoOwnersSheet rows reuse `FIELD_BOX`.
- Tests: new `tests/hooks/useFormatBytes.test.ts`; existing photo suites cover output. Gate: `npm run test:all` green (150 files / 1271 tests). Phone: checked Photos summary and section sizes on the release build (0 photos on device, so item cards/owners sheet are test-covered), then closed the app with OS 1.0.

Spec: (refactor, no requirement changes).

## Resolved amount format hook

Status: done.

- Added `useResolvedAmountFormat` and replaced the duplicated global fallback in AddItemBar, ItemFormModal and ItemRow.
- Tests: new `tests/hooks/useResolvedAmountFormat.test.ts`; existing add-bar/form/row suites cover formatting. Gate: `npm run test:all` green (151 files / 1273 tests). Phone: checked a row total and the edit modal amount on a numeric list on the release build, cancelled the modal and closed the app with OS 1.0.

Spec: (refactor, no requirement changes).

## Shared settings scroll container

Status: done.

- Added `SettingsScrollView` and replaced the duplicated padded ScrollView wrapper in SettingsScreen and the Appearance, Regional, Personalization and Data settings screens.
- Tests: new `tests/components/settings/SettingsScrollView.test.tsx`; existing settings screen suites cover navigation and content. Gate: `npm run test:all` green (152 files / 1274 tests). Phone: opened Settings and its four sub-screens on the release build, then closed the app with OS 1.0.

Spec: (refactor, no requirement changes).

## Pure drag session reducer

Status: done.

- Moved the drag session types, initial state and `dragSessionReducer` into `dragSessionReducer.ts`; `useDragSession` now owns only the reducer mirror, persistence/refresh side effects and handlers.
- Tests: existing `useDragSession` reducer and hook tests updated to import the pure module. Gate: `npm run test:all` green (152 files / 1274 tests). Phone: opened Lists and a list detail on the release build, then closed the app with OS 1.0.

Spec: (refactor, no requirement changes).

## Split photo library utility modules

Status: done.

- Moved backup base estimation (`estimateBackupBaseBytes`) into `byteSize.ts` and collection bands/cards (`photoCards`, `groupPhotoGroupsByCollection`, types) into `photoBands.ts`; `photoLibrary.ts` keeps photo types, library building, refs, filtering and backup percent.
- Tests: moved the base-estimate test to `byteSize.test.ts` and band/card tests to new `photoBands.test.ts`; existing photo suites cover UI. Gate: `npm run test:all` green (153 files / 1274 tests). Phone: opened Photos and verified summary, counts and section sizes on the release build, then closed the app with OS 1.0.

Spec: (refactor, no requirement changes).

## Add item submit hook

Status: done.

- Added `useAddItemSubmit` owning validation, photo serialization, repo/override insert, duplicate-press guard, finalize/reset and error logging; `AddItemBar` now delegates submission and keeps the composer UI.
- Tests: new `tests/hooks/useAddItemSubmit.test.ts`; existing `AddItemBar.test.tsx` covers UI. Gate: `npm run test:all` green (154 files / 1278 tests). Phone: opened a list detail on the release build and typed into the add composer without submitting, then closed the app with OS 1.0.

Spec: (refactor, no requirement changes).

## Split data action workflows

Status: done.

- Added `dataActionFeedback` pure alert/confirm builders, `useBackupExport` for export/share/Downloads and `useDataResetActions` for delete-all/factory-reset; slimmed `useDataActions` to import/confirmation state and the unchanged public API.
- Tests: new `tests/hooks/dataActionFeedback.test.ts`; existing DataScreen suite covers the full workflows. Gate: `npm run test:all` green (155 files / 1284 tests). Phone: opened Settings > Data and cancelled both delete-all and factory-reset confirmations on the release build, then closed the app with OS 1.0.

Spec: (refactor, no requirement changes).

## List detail items hook

Status: done.

- Added `useListDetailItems` for cached rows, readiness and the versioned fetch effect; `ListDetailScreen` now delegates item loading to it.
- Tests: new `tests/hooks/useListDetailItems.test.ts`; existing ListDetailScreen suite covers UI and modals. Gate: `npm run test:all` green (156 files / 1287 tests). Phone: opened a list detail and returned from it on the release build, then closed the app with OS 1.0.

Spec: (refactor, no requirement changes).

## Shared loading indicator

Status: done.

- Added `LoadingIndicator` for the centered large primary spinner and reused it in the ListsView, ListDetailScreen and PhotosScreen loading branches; removed the duplicate per-screen loading styles.
- Tests: new `tests/components/LoadingIndicator.test.tsx`; existing screen suites cover loading states. Gate: `npm run test:all` green (157 files / 1288 tests). Phone: opened Lists, a list detail and Photos on the release build, then closed the app with OS 1.0.

Spec: (refactor, no requirement changes).

## Shared stacked and option row style tokens

Status: done.

- Added `STACKED_COLUMN`, `STACKED_CONTROL` and `MODAL_OPTION_ROW` tokens in `componentStyles` and reused them in ModalFooter, SelectionActionBar, SelectAllRow, SelectorInline, AddChooserModal, CollectionDeleteModal and PhotoSection.
- Values are unchanged. Tests: existing component/screen suites cover the affected UI. Gate: `npm run test:all` green (157 files / 1288 tests). Phone: opened Appearance, the add chooser, select mode and the collection-delete modal on the release build, then closed the app with OS 1.0.

Spec: (refactor, no requirement changes).

## Shared opacity and text weight style fragments

Status: done.

- Added `PRESSED_STYLE`, `DISABLED_STYLE` and `SUBTLE_PRESSED_STYLE` in `componentStyles` and `textWeightStyles` in `textStyles`; replaced the duplicated single-property opacity and fontWeight styles across components and navigation.
- Values are unchanged. Tests: existing component/screen suites cover the affected UI. Gate: `npm run test:all` green (157 files / 1288 tests). Phone: checked Appearance, the Data delete confirmation and Lists select mode on the release build, then closed the app with OS 1.0.

Spec: (refactor, no requirement changes).

## Fixed tile metadata columns

Status: done.

- Grid cards and list rows now share the same corners: a fixed top-right badge cluster (`star` + numeric + type badge slots) and a bottom-right tabular progress count; titles fill the remaining width with max 2 lines, and selection mode keeps the slots reserved (chip in the card type slot, leading checkbox on rows).
- Tests: EntityTile tests cover fixed slots, alignment across entity types/select mode and progress scaling; feat 021 spec updated. Gate: `npm run test:all` green (157 files / 1295 tests). Phone: verified grid cards and Lists rows (stars, numeric/type slots, progress alignment) on the release build, then closed the app.

Spec: feat 021 star indicator and acceptance criteria updated.

## Tile badge cleanup

Status: done.

- Deduplicated badge-cluster props in EntityTile, reused `effectiveTextScale` for the progress-slot width, unexported `TilePin` and removed the unused name-row gap; added an app text-size scaling test.
- Tests: EntityTile suite; gate `npm run test:all` green (157 files / 1296 tests). Phone: opened Home grid and Lists rows on the release build, then closed the app.

Spec: (refactor, no requirement changes).

## Backup photo staging

Status: done.

- Moved backup photo embedding, import staging/rewriting, overwrite rollback and orphan cleanup from `backupService.ts` into `backupPhotos.ts`; the service keeps parse/version checks, size caps and export/import orchestration and passes its single stored-file scan to the embedder.
- Tests: existing `backupService` and `backup` suites cover embedding, URI cap, content-addressed names, failed-import rollback, missing references, locked-list photos and orphan cleanup. Gate: `npm run test:all` green (157 files / 1296 tests). Phone: exported a temp gallery-photo item and verified the embedded payload, deleted and re-imported it to restore the photo, restored the safety backup, removed temp files and closed the app with OS 1.0.

Spec: (refactor, no requirement changes).

## Photo screen view and delete hooks

Status: done.

- Extracted Photos screen derivation into `usePhotoLibraryView` (summary/counts, filtered cards and selectable refs plus library-wide missing URIs) and its confirmation/delete/cleanup workflow into `usePhotoDeleteFlow`; `PhotosScreen` now only wires hooks, selection, navigation, viewer and markup.
- Tests: new `usePhotoLibraryView` and `usePhotoDeleteFlow` hook suites; existing `PhotosScreen` suites remain the integration gate. Gate: `npm run test:all` green (159 files / 1304 tests), harness baseline updated. Phone: on the release build verified summary/cards and select/delete cancel with a temp gallery-photo item, then missing filter and Remove missing cancel from a backup with missing references; restored the safety backup, removed temp files and closed the app with OS 1.0.

Spec: (refactor, no requirement changes).

## Item photo repository

Status: done.

- Moved explicit photo-reference operations (`deletePhotosIfUnreferenced`, `removePhotoRefs`, `replacePhotoUris`, `removePhotos`) and the transactional picture-rewrite helper from `itemRepo` into `itemPhotoRepo`; item CRUD, copy/merge and deletion photo cleanup stay in `itemRepo`, with callers and mocks updated.
- Tests: 13 photo-reference tests moved to `itemPhotoRepo.test.ts`; existing backup, dedupe, hook and screen suites guard callers. Gate: `npm run test:all` green (160 files / 1304 tests), harness baseline updated. Phone: on the release build removed a temp item photo on Save (unreferenced-file cleanup), re-added a photo and deleted its reference from Photos confirmation, restored the safety backup, removed temp files and closed the app with OS 1.0.

Spec: (refactor, no requirement changes).

## Entity form state hook

Status: done.

- Extracted name/icon/color state, debounced duplicate validation, touched-error visibility and submit lifecycle into `useEntityForm`; `EntityForm` keeps layout/accessibility, and `ListForm`/`CollectionForm` APIs stay unchanged.
- Tests: new `useEntityForm.test.ts` with 6 hook cases; existing Create/Edit List and Collection suites stay the integration gate. Gate: `npm run test:all` green (161 files / 1310 tests), harness baseline updated. Phone: on the release build typed an existing list name and saw the debounced duplicate hint clear on edit, cleared/blurred to the required hint, selected an icon and color, opened/cancelled the custom color picker, then closed without saving and with data unchanged at OS 1.0.

Spec: (refactor, no requirement changes).

## Calculator input hook

Status: done.

- Moved calculator expression editing, visibility seeding, equals evaluation, error recovery and post-equals entry rules into `useCalculatorInput`; `CalculatorModal` keeps display formatting, keypad rendering, colours and modal chrome.
- Tests: new `useCalculatorInput.test.ts` with 5 hook cases; existing `CalculatorModal` and `useItemCalculator` suites stay the integration gates. Gate: `npm run test:all` green (162 files / 1315 tests), harness baseline updated. Phone: numeric-list add calculator entered decimals/operators, evaluated, backspaced/cleared and cancelled; edit calculator showed its seeded `4,5` amount and cancelled with data unchanged at OS 1.0.

Spec: (refactor, no requirement changes).

## Backup format module

Status: done.

- Moved backup snapshot schemas, limits, validation errors, reference checks and parse/serialize into `backupFormat.ts`; `backup.ts` keeps insert-column derivation plus build/apply persistence and re-exports the format API. Updated direct internal/test imports and kept `backupPhotos`/callers on the format module.
- Tests: split pure format coverage into `backupFormat.test.ts` with shared `tests/helpers/backupFixture.ts`; `backup.test.ts` keeps service, reset and import-guard coverage. Gate: `npm run test:all` green (163 files / 1315 tests), harness baseline updated. Phone: exported the current backup, re-imported it through the Data screen, verified Home counts and English settings unchanged, deleted the temp export and closed the app at OS 1.0.

Spec: (refactor, no requirement changes).

## Lists selection actions hook

Status: done.

- Extracted selected-collection state, select-all coordination, delete-path branching and collection/list deletion workflow into `useListsSelectionActions`; `ListsScreenBase` keeps data/search/select-mode hooks plus `ListsView` and modal wiring, with deletion order and error scopes preserved.
- Tests: new `useListsSelectionActions.test.ts` with 6 hook cases; existing HomeSelectionFlow, Collections, Lists and CollectionDetail suites stay integration gates. Gate: `npm run test:all` green (164 files / 1321 tests), harness baseline updated. Phone: on the release build selected a list and cancelled its delete confirm, then selected a collection and cancelled the collection/list chooser, exited select mode and closed the app with data unchanged at OS 1.0.

Spec: (refactor, no requirement changes).

## Crypto encoding utilities

Status: done.

- Moved base64, UTF-8, lowercase-hex and Web Crypto digest-name helpers from `vaultCryptoCore.ts` into `encoding.ts`; the core and web/native vault platform adapters import directly, while sealing, verification and key derivation stay in the core.
- Tests: encoding round-trips moved to `encoding.test.ts` with hex/digest-name cases; `vaultCrypto`, native-availability and photo-hashing suites guard callers. Gate: `npm run test:all` green (165 files / 1323 tests), harness baseline updated. Phone: locked and unlocked an empty list with a passphrase on the release build (native seal/unseal encoding path), then restored the safety backup, deleted the temp export, confirmed the list was normal/unlocked and closed the app at OS 1.0.

Spec: (refactor, no requirement changes).

## Photo reference helpers

Status: done.

- Moved item-photo reference and cleanup helpers (`referencedPhotoUris`, `deleteUnreferencedPhotos`, `writeDeletingPhotos`, `picturesOfLists`, `duplicateItemPictures`) from `shared.ts` into `photoReferences.ts`; `shared.ts` keeps generic repository helpers and all repo callers import the photo module directly, preserving transaction and post-commit file cleanup behavior.
- Tests: existing `itemRepo`, `itemPhotoRepo`, `listRepo`, `collectionRepo` and backup suites cover the moved helpers; gate `npm run test:all` green (165 files / 1323 tests), baseline unchanged. Phone: exported a safety backup, removed a temp gallery photo on Save, re-added a photo and deleted the temp list, restored the safety backup, removed temp files and closed the app with original data at OS 1.0.

Spec: (refactor, no requirement changes).

## Item form session hook

Status: done.

- Extracted edit-item modal draft seeding, visible reset, save/cancel lifecycle, photo finalize/discard and delete-confirm state into `useItemFormModal`; `ItemFormModal` keeps modal layout, fields, footer and props unchanged.
- Tests: new `useItemFormModal.test.ts` with 6 hook cases; existing ItemFormModal, useItemDraft, useItemPhotos and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (166 files / 1329 tests), harness baseline updated. Phone: opened a numeric-list item edit modal, changed name/note and cancelled, reopened with original values, opened/cancelled delete confirmation and closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Photo query helpers

Status: done.

- Moved photo reference and filter helpers (`PhotoRef`, `photoRefKey`, `visiblePhotoRefs`, `missingPhotoUris`, `filterPhotoLibrary`) from `photoLibrary.ts` into `photoQueries.ts`; `photoLibrary` keeps build/sizing/summary logic and hooks/screens/components import the query module directly.
- Tests: moved references/filter cases into `photoQueries.test.ts` with shared `tests/helpers/photoLibraryFixture.ts`; existing photoLibrary, bands, hook and screen suites guard callers. Gate: `npm run test:all` green (167 files / 1329 tests), harness baseline updated. Phone: imported a backup with missing references, opened Photos and toggled the missing-only filter (missing card stayed correct), restored the safety backup, deleted the temp export and confirmed original Home counts/English at OS 1.0.

Spec: (refactor, no requirement changes).

## Photo field wrapper cleanup

Status: done.

- Removed the thin `ItemPhotosField` adapter; `PhotoSection` now accepts sync or async pick/remove handlers directly, fires them without awaiting while closing its dialogs, and `AddItemBar`/`ItemFormFields` render `PhotoSection` directly with compact/regular sizing.
- Tests: added pending-async-handler coverage to `PhotoSection.test.tsx`; existing AddItemBar, ItemFormModal and ListDetailScreen suites remain integration gates. Gate: `npm run test:all` green (167 files / 1330 tests), harness baseline updated. Phone: opened Add photo in an item edit modal and cancelled the gallery picker, then expanded the add-bar details and cancelled the gallery picker there too; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Lock list form hook

Status: done.

- Extracted passphrase/current/confirm/acknowledgement/error/busy state, open reset, ordered validation, wrong-current/generic error mapping and submit lifecycle into `useLockListForm`; `LockListModal` keeps props, photo blocking, field styling and modal chrome unchanged.
- Tests: new `useLockListForm.test.ts` with 6 hook cases; existing LockListModal, VaultUnlockView and useVaultSession suites stay integration gates. Gate: `npm run test:all` green (168 files / 1336 tests), harness baseline updated. Phone: opened Lock list on an empty list, submitted empty to see "Passphrase is too short", filled mismatched confirm values to see "Passphrases do not match", cancelled without locking and closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Navigation module split

Status: done.

- Split navigation support out of `AppNavigator.tsx`: moved stack capture/drawer routing into `stackNavigation.ts`, drawer content and styles into `CustomDrawerContent.tsx`, and header components/styles into `StackHeader.tsx`; `AppNavigator` keeps navigator setup, route definitions and provider wiring.
- Tests: new `tests/navigation/stackNavigation.test.ts` with 3 route/capture cases; existing screen, header and drawer suites stay integration gates. Gate: `npm run test:all` green (169 files / 1339 tests), harness baseline updated. Phone: opened the drawer and navigated Collections, Lists, Photos and Settings, verified menu headers and opened/returned from Appearance; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Lists section tiles

Status: done.

- Extracted list and collection tile views into `ListsSectionTiles.tsx` and moved the shared up/down accessibility move-action bounds into `utils/listsSection.ts`; `ListsSections` keeps sortable grids, frozen keys, section titles, drag orchestration and empty state, preserving tile props and ordering behavior.
- Tests: new `tests/utils/listsSection.test.ts` with 5 move-action cases; existing ListsView, ListsViewReorder and HomeSelectionFlow suites stay integration gates. Gate: `npm run test:all` green (170 files / 1344 tests), harness baseline updated. Phone: verified Home rows (collections/lists pins and progress), Collections grid and Lists rows, toggled select mode and closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Add item composer hook

Status: done.

- Extracted display flags/format, draft/calculator wiring, note-expanded state and auto-collapse, max-length announcements and submit wiring into `useAddItemComposer`; `AddItemBar` keeps layout, field components, photo section and styles with props/render behavior unchanged.
- Tests: new `useAddItemComposer.test.ts` with 5 hook cases; existing AddItemBar, useItemDraft, useAddItemSubmit, useItemCalculator and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (171 files / 1349 tests), harness baseline updated. Phone: on a numeric list expanded/collapsed the add-bar details (note/photo shown, then hidden), opened the calculator, pressed a digit/clear and cancelled; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Vault item mutation helpers

Status: done.

- Extracted the unlocked-vault row operations into `utils/vaultItems.ts` (`addVaultItem`, `updateVaultItem`, `removeVaultItem`, `removeVaultItems`, `toggleVaultItem`, `setVaultAllChecked`, `removeCompletedVaultItems`, `reorderVaultItems`); `useVaultSession` keeps refs, persistence queue, session lifecycle and exposed API unchanged.
- Tests: new `tests/utils/vaultItems.test.ts` with 9 pure mutation cases; existing `useVaultSession`, `vaultRepo` and `ListDetailScreen` suites stay integration gates. Gate: `npm run test:all` green (172 files / 1358 tests), harness baseline updated. Phone: opened Home and the Mercadona list detail, verified items render and opened/cancelled the Lock list modal without locking; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Item form fields hook

Status: done.

- Extracted field layout (stacked/wide), currency total label/currency, calculator wiring, field heights and note-focus scrolling into `useItemFormFields`; `ItemFormFields` keeps field JSX, photos, calculator modal and styles unchanged.
- Tests: new `useItemFormFields.test.ts` with 5 hook cases; existing ItemFormModal, useItemDraft, useItemCalculator and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (173 files / 1363 tests), harness baseline updated. Phone: opened the Mercadona list detail and edit-item modal, verified name/amount/quantity/total/note fields, opened and cancelled the calculator, cancelled the modal without saving and left data unchanged at OS 1.0.

Spec: (refactor, no requirement changes).

## Item row hook

Status: done.

- Extracted item-row display flags, resolved amount format, wide numeric layout, parsed photos and photo/note viewer state into `useItemRow`; `ItemRow` keeps JSX, accessibility labels, select-mode rendering and styles unchanged.
- Tests: new `useItemRow.test.ts` with 5 hook cases; existing ItemRow, ItemRow.perKind, ListDetailScreen, HomeScreen and ListsScreen suites stay integration gates. Gate: `npm run test:all` green (174 files / 1368 tests), harness baseline updated. Phone: opened Home and the Mercadona list detail, verified item rows render, entered and cancelled select mode without changes; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Photo section state hook

Status: done.

- Extracted source picker modal and photo-delete confirmation state/handlers plus add-limit gating into `usePhotoSection`; `PhotoSection` keeps tile/modals layout, labels and styles unchanged.
- Tests: new `usePhotoSection.test.ts` with 5 hook cases; existing PhotoSection, ItemFormModal, AddItemBar and photo-screen suites stay integration gates. Gate: `npm run test:all` green (175 files / 1373 tests), harness baseline updated. Phone: opened the Mercadona list edit-item modal, opened the Add photo source picker and cancelled it, cancelled the modal without changes; closed the app at OS 1.0.

Spec: (refactor, no requirement changes).

## Selection action bar hook

Status: done.

- Moved selection bar fit helpers/constants into `utils/selectionBar.ts` and compact measurement state, reset effect and refs into `useSelectionActionBar`; `SelectionActionBar` keeps props, button order, styles and helper re-exports unchanged.
- Tests: new `useSelectionActionBar.test.ts` with 5 hook cases; existing SelectionActionBar helper/layout tests, SelectAllRow, ListDetailScreen and ListsView suites stay integration gates. Gate: `npm run test:all` green (176 files / 1378 tests), harness baseline updated. Phone: opened the Mercadona list detail, entered select mode, verified the count and Delete/Cancel action bar, pressed Cancel and closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Photo screen interactions hook

Status: done.

- Extracted the Photos screen missing filter, viewer/owners-sheet state, photo press/select-mode handling and list/collection navigation into `usePhotoScreenInteractions`; moved `PhotoOwnersTarget` to `utils/photoLibrary.ts` so the hook and sheet share the type. `PhotosScreen` keeps rendering, data/selection/delete hooks and modals unchanged.
- Tests: new `usePhotoScreenInteractions.test.ts` with 5 hook cases; existing PhotosScreen, PhotosScreen.selection, PhotoOwnersSheet and photo hook suites stay integration gates. Gate: `npm run test:all` green (177 files / 1383 tests), harness baseline updated. Phone: opened drawer → Photos and verified the summary/empty state render with no data changes; closed the app at OS 1.0.

Spec: (refactor, no requirement changes).

## Lists selectable hook

Status: done.

- Extracted ListsView visible selectable IDs, count and all-selected derivation into `useListsSelectable`; `ListsView` keeps data/drag/selection hooks, search, sections/actions and rendering unchanged.
- Tests: new `useListsSelectable.test.ts` with 5 hook cases; existing ListsView, ListsViewReorder, HomeSelectionFlow and screen suites stay integration gates. Gate: `npm run test:all` green (178 files / 1388 tests), harness baseline updated. Phone: opened Home, entered select mode, verified the Select all 5 items row and Delete/Pin/Cancel action bar, pressed Cancel and closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Lists section state helper

Status: done.

- Extended `utils/listsSection.ts` with `resolveListsSectionState` for Home/collections/collection-detail visibility, title, content, reorder and sort flags; `ListsSections` uses it for section titles/flags and keeps layout, drag and grid rendering unchanged.
- Tests: extended `listsSection.test.ts` with 5 state-resolver cases (10 total in file); existing ListsView, ListsViewReorder, HomeSelectionFlow and screen suites stay integration gates. Gate: `npm run test:all` green (178 files / 1393 tests), harness baseline updated. Phone: verified Home sections/titles, Collections grid and Lists rows, then closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail state helpers

Status: done.

- Added `utils/listDetailState.ts` with `resolveListDetailActions` (move/copy/merge availability) and `resolveListDetailFeedback` (move → merge → passphrase notice precedence); `ListDetailScreen` uses both and keeps hooks, header, item list and modals unchanged.
- Tests: new `listDetailState.test.ts` with 5 cases; existing ListDetailScreen and list/modal suites stay integration gates. Gate: `npm run test:all` green (179 files / 1398 tests), harness baseline updated. Phone: opened the Mercadona list detail → More actions and verified Move/Copy/Duplicate/Merge/Delete entries, cancelled without changes and closed the app at OS 1.0.

Spec: (refactor, no requirement changes).

## Batch toolbar actions helper

Status: done.

- Added `utils/batchActions.ts` `buildBatchActions` for complete/uncomplete/clear descriptors (icons, labels, accessibility labels, disabled rules, tones and callbacks); `BatchToolbar` uses it and keeps the sort chip, stacked layout, styles and rendering unchanged.
- Tests: new `batchActions.test.ts` with 5 cases; existing BatchToolbar and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (180 files / 1403 tests), harness baseline updated. Phone: opened the Mercadona list detail, verified Complete all disabled at 17/17 with Uncomplete all/Clear completed enabled, opened and cancelled Sort items, closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail modals split

Status: done.

- Split `ListDetailModals.tsx` into `ListDetailItemModals` (edit, selection/clear confirmations, sort) and `ListDetailListModals` (copy/move pickers, actions menu, merge/delete confirmations, lock/info); the parent keeps the same props/API and modal order.
- Tests: new `ListDetailModals.test.tsx` with 11 component cases covering both groups; existing ListDetailScreen and modal suites stay integration gates. Gate: `npm run test:all` green (181 files / 1414 tests), harness baseline updated. Phone: opened the Mercadona edit-item modal and cancelled, opened More actions and cancelled without changes, closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Tile module split

Status: done.

- Split `Tile.tsx` into `tileStyles.ts` (shared stylesheet + badge sizes), `TileShell.tsx`, `TileParts.tsx` (`TileName`, `TileBadgeCluster`, `TileCollection`, `TileBadge`, `TileProgress`) and a `Tile.tsx` barrel preserving exports; EntityTile/ListsSectionTiles imports stay unchanged. `TileProgress` now exposes `testID="tile-progress"`.
- Tests: new `Tile.test.tsx` with 6 direct component cases; existing EntityTile, ListsView and screen suites stay integration gates. Gate: `npm run test:all` green (182 files / 1420 tests), harness baseline updated. Phone: verified Home collection/list tiles with progress, Collections cards and Lists rows, then closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Modal footer state helper

Status: done.

- Added `utils/modalFooter.ts` `resolveModalFooterState` for secondary/confirm visibility, inactive state and confirm color roles; `ModalFooter` maps roles to theme colors and keeps buttons, danger action, layout and styles unchanged.
- Tests: new `modalFooter.test.ts` with 5 cases; existing ModalFooter, modal and screen suites stay integration gates. Gate: `npm run test:all` green (183 files / 1425 tests), harness baseline updated. Phone: opened the Mercadona edit-item modal, verified Cancel/Save footer and cancelled; opened More actions Cancel footer and cancelled without changes; closed the app at OS 1.0.

Spec: (refactor, no requirement changes).

## Add item bar layout hook

Status: done.

- Extracted add-bar stack state, control height, note line height and note input height into `useAddItemBarLayout`; `AddItemBar` keeps composer fields, details/photo section, calculator modal and styles unchanged.
- Tests: new `useAddItemBarLayout.test.ts` with 5 cases; existing AddItemBar, useAddItemComposer, useNumericLayout and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (184 files / 1430 tests), harness baseline updated. Phone: opened the Mercadona list detail, expanded add-bar details (Note and Add photo visible), collapsed and closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Photo item meta helpers

Status: done.

- Added `utils/photoItemMeta.ts` (`nonMissingPhotoCount`, `photoCellMeta`) for PhotoItemCard header counts, item-scoped selection keys and shared-owner captions; `PhotoItemCard` keeps rendering, testIDs, accessibility and styles unchanged.
- Tests: new `photoItemMeta.test.ts` with 5 cases; existing PhotosScreen, photo query and photo component/hook suites stay integration gates. Gate: `npm run test:all` green (185 files / 1435 tests), harness baseline updated. Phone: opened Photos from the drawer and verified the header, `0 photos` summary and empty state (device fixture has no photos); closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail item row

Status: done.

- Extracted `ListDetailItemRow` from `ListDetailScreen`'s `renderItem`, preserving measured row registration, select-mode press routing, edit forwarding, numeric/amount-format props and the `collapsable={false}` ref container.
- Tests: new `ListDetailItemRow.test.tsx` with 4 component cases; existing ListDetailScreen, ItemRow and ItemRow.perKind suites stay integration gates. Gate: `npm run test:all` green (186 files / 1439 tests), harness baseline updated. Phone: opened the Mercadona list detail, verified rows, entered and cancelled select mode (17 items) with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail modal props builder

Status: done.

- Exported `ListDetailModalsProps` and added `buildListDetailModalProps` (`hooks/listDetailModalProps.ts`) to assemble edit/selection/clear/sort/copy/move/actions/merge/delete/lock/info prop groups from the screen's hook results; `ListDetailScreen` keeps hook/render logic and passes spread modal props with identical callbacks.
- Tests: new `listDetailModalProps.test.ts` with 5 cases; existing ListDetailScreen and ListDetailModals suites stay integration gates. Gate: `npm run test:all` green (187 files / 1444 tests), harness baseline updated. Phone: cancelled the Mercadona edit-item modal and More actions without changes, then closed the app at OS 1.0.

Spec: (refactor, no requirement changes).

## Calculator key helpers

Status: done.

- Added `utils/calculatorKeys.ts` (`calcKeyPresentation`, `isCalcKeyDisabled`) for keypad labels, color roles and the equals disabled rule; `CalculatorModal` maps roles to theme colors and keeps keypad/modal layout, testIDs and accessibility labels unchanged.
- Tests: new `calculatorKeys.test.ts` with 5 cases; existing CalculatorModal, CalculatorTrigger, useCalculatorInput, calculator and form suites stay integration gates. Gate: `npm run test:all` green (188 files / 1449 tests), harness baseline updated. Phone: opened the Mercadona list detail add-bar calculator, verified keypad labels/backspace and cancelled without accepting; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Entity tile helpers

Status: done.

- Added `utils/entityTile.ts` (`buildTileMoveActions`, `tileProgressSlotWidth`) for accessibility reorder actions and scaled progress slot width; `EntityTile` uses the helpers and keeps tile layout, styles and accessibility mapping unchanged.
- Tests: new `entityTile.test.ts` with 5 cases; existing EntityTile, Tile, ListsView and screen suites stay integration gates. Gate: `npm run test:all` green (189 files / 1454 tests), harness baseline updated. Phone: verified Home tiles/pins/progress (Develop 0/2, Viajes 9/10) and Collections cards; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Drag end plan helper

Status: done.

- Added `utils/listDragEnd.ts` (`resolveListDragEnd`) for handled-zone refresh gating, hover detection and metadata-based reorder/pin planning; `useDragSession` uses it while keeping reducer dispatch, repository calls and refresh ordering unchanged.
- Tests: new `listDragEnd.test.ts` with 5 cases; existing useDragSession, dragParams, pinDrop, ListsViewReorder and screen suites stay integration gates. Gate: `npm run test:all` green (190 files / 1459 tests), harness baseline updated. Phone: verified Home tiles/progress, Collections cards and Lists rows; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Data action feedback split

Status: done.

- Split `dataActionFeedback.ts` into `dataActionAlerts.ts` (alert descriptor types, error mapping and export/import/reset alerts) and `dataActionConfirms.ts` (confirm and typed-confirm factory configs); `dataActionFeedback.ts` remains a barrel so existing imports stay unchanged.
- Tests: existing `dataActionFeedback.test.ts` covers every moved function through the barrel; DataScreen and data-action hook suites stay integration gates. Gate: `npm run test:all` green (190 files / 1459 tests), harness baseline unchanged. Phone: opened Settings → Data and verified Export data, Import data, Delete all lists and Factory reset rows without triggering actions; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Entity form actions component

Status: done.

- Extracted the delete, secondary-action and submit buttons with their styles from `EntityForm` into `EntityFormActions`, re-exporting `SecondaryAction`; `EntityForm` keeps fields, color picker, timestamps, slots and `useEntityForm` wiring unchanged.
- Tests: new `EntityFormActions.test.tsx` with 5 cases; existing CreateList, EditList, CreateCollection, EditCollection and form suites stay integration gates. Gate: `npm run test:all` green (191 files / 1464 tests), harness baseline updated. Phone: opened the Mercadona list detail → Edit list, verified the Save action rendered, backed out without saving and closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Item fields modules

Status: done.

- Split `ItemFields.tsx` into `itemFields/itemFieldStyles.ts`, `ItemNameField`, `ItemAmountField`, `ItemQuantityField`, `ItemNoteField` and `ItemLineTotal`; `ItemFields.tsx` remains a compatibility barrel preserving every export/import.
- Tests: existing `ItemFields.test.tsx` plus ItemFormModal, AddItemBar and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (191 files / 1464 tests), harness baseline unchanged. Phone: Mercadona add-bar Amount/calculator/Quantity fields and Edit item Name/Amount/Quantity/Total/Note fields rendered, cancelled without changes, and closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail lock submit hook

Status: done.

- Extracted the lock/change-passphrase submit flow into `useListDetailLockSubmit` preserving order: locked change → close → mark changed, unlocked lock → close → refresh, with failures keeping the modal open; `ListDetailScreen` passes the hook callback through modal props.
- Tests: new `useListDetailLockSubmit.test.ts` with 5 cases; existing LockListModal, useVaultSession, ListDetailScreen and vault suites stay integration gates. Gate: `npm run test:all` green (192 files / 1469 tests), harness baseline updated. Phone: opened the Mercadona Lock list dialog, verified Passphrase/Confirm fields and cancelled without locking; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Add item details component

Status: done.

- Extracted the expandable note/photo details area from `AddItemBar` into `AddItemDetails`, preserving collapsed/unavailable guard, note metrics/hint/typing wiring, compact photo section and independent note/photo visibility; `AddItemBar` keeps composer/numeric fields/calculator/styles.
- Tests: new `AddItemDetails.test.tsx` with 5 cases; existing AddItemBar, PhotoSection, useAddItemComposer and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (193 files / 1474 tests), harness baseline updated. Phone: opened the Mercadona list detail add bar, expanded details (Note + Add photo visible), collapsed and closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Item form numeric fields component

Status: done.

- Extracted the numeric Amount/Quantity/Total fields, wide/stacked/inline layout branches, styles and testID into `ItemFormNumericFields`; `ItemFormFields` keeps scroll/name/note/photos/timestamps/calculator modal and passes hook-derived values, draft and calculator open callback.
- Tests: new `ItemFormNumericFields.test.tsx` with 5 cases; existing ItemFormModal, ItemFields, AddItemBar, useItemFormFields and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (194 files / 1479 tests), harness baseline updated. Phone: Mercadona edit-item modal showed Name/Amount/calculator/Quantity/Total/Note fields and cancelled without changes; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Add item numeric fields component

Status: done.

- Extracted the numeric Amount/calculator/Quantity/Total fields, inline/stacked layout branches and numeric styles from `AddItemBar` into `AddItemNumericFields`; `AddItemBar` keeps composer row/add button/details/calculator modal and passes control height, format and calculator open callback.
- Tests: new `AddItemNumericFields.test.tsx` with 5 cases; existing AddItemBar, AddItemDetails, ItemFields, useAddItemComposer and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (195 files / 1484 tests), harness baseline updated. Phone: Mercadona list detail numeric add bar showed Amount, calculator, Quantity and Total fields, and the app closed with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Lists columns helper

Status: done.

- Moved responsive breakpoints (`MEDIUM_BREAKPOINT`/`WIDE_BREAKPOINT`) to `constants/layout.ts` (with compatibility re-exports from `componentStyles.ts`) and added `columnCount` to `utils/listsSection.ts`; `ListsSections` imports the helper and keeps grid columns/rendering unchanged.
- Tests: extended `listsSection.test.ts` with 5 column-count breakpoint cases; existing ListsView, ListsViewReorder, HomeSelectionFlow and screen suites stay integration gates. Gate: `npm run test:all` green (195 files / 1489 tests), harness baseline updated. Phone: verified Home tiles/progress, Collections cards and Lists rows; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Photo source modal component

Status: done.

- Extracted the add-photo source picker from `PhotoSection` into `PhotoSourceModal`, preserving title, native camera/gallery options, callbacks, cancel footer, styles and immediate async dispatch; `PhotoSection` keeps photo tiles/remove confirmation and passes close-then-source wrappers.
- Tests: new `PhotoSourceModal.test.tsx` with 5 cases; existing PhotoSection, ItemFormModal, AddItemBar and photo-screen suites stay integration gates. Gate: `npm run test:all` green (196 files / 1494 tests), harness baseline updated. Phone: Mercadona edit item → Add photo showed Take photo/Add from gallery/Cancel; cancelled picker and edit modal with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail progress helper

Status: done.

- Added `resolveListDetailProgress` in `utils/listDetailProgress.ts` for item-count and value-weighted progress math/formatting; `useListDetailProgress` is now a memoized wrapper returning the same shape.
- Tests: new `listDetailProgress.test.ts` with 5 cases; existing ListDetailScreen and list-detail header suites stay integration gates. Gate: `npm run test:all` green (197 files / 1499 tests), harness baseline updated. Phone: Mercadona list detail header showed `17/17`, `100,00 %` and value bar `95,85 € / 95,85 €` `100,00 %`; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Photo summary helper

Status: done.

- Added `resolvePhotoSummaryProgress` in `utils/photoSummary.ts` for backup percent, visible fill sliver and warning/danger/primary tone; `PhotoSummaryCard` maps tone to theme color and keeps summary/bar/caption/unlinked/styles unchanged.
- Tests: new `photoSummary.test.ts` with 5 cases; existing PhotoSummaryCard, PhotosScreen and photo utility suites stay integration gates. Gate: `npm run test:all` green (198 files / 1504 tests), harness baseline updated. Phone: Photos summary showed `0 photos`, `0 B`, `Backup estimate 16 KB of 100 MB` and empty state; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Photos header component

Status: done.

- Extracted the Photos screen header (summary card, conditional missing-reference card, conditional search bar) and header style into `PhotosHeader`; `PhotosScreen` passes summary/missing/search state and callbacks, keeping the FlatList, cards, modals and empty state unchanged.
- Tests: new `PhotosHeader.test.tsx` with 5 cases; existing PhotosScreen, PhotosScreen.selection, PhotoSummaryCard, MissingPhotosCard and photo hook suites stay integration gates. Gate: `npm run test:all` green (199 files / 1509 tests), harness baseline updated. Phone: opened Photos from the drawer and verified `0 photos`, `0 B`, the backup estimate caption and empty state (search/select header actions stay hidden for the empty library); closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Lists section grid component

Status: done.

- Extracted the shared sortable grid configuration (key, data, renderer, key extractor, columns, gaps, sort toggle, scroll ref, vertical auto-scroll settings, drag start/end and optional active-item-dropped callback) into `ListsSectionGrid`; `ListsSections` keeps the multi-zone provider, animated scroll view, section titles, empty state and remove target unchanged.
- Tests: new `ListsSectionGrid.test.tsx` with 5 cases; existing ListsView, ListsViewReorder and HomeSelectionFlow suites stay integration gates. Gate: `npm run test:all` green (200 files / 1514 tests), harness baseline updated. Phone: Home showed Develop/Viajes collection cards and Kfkkt/Mercadona/Ametller list rows; Collections showed Develop/Viajes cards and Lists showed Viaje Japon y Taiwan/Finly rows; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Modal shell layout helper

Status: done.

- Added `resolveModalShellLayout` in `utils/modalShell.ts` for keyboard lift (including Android edge-to-edge navigation inset), numeric/percentage max-height resolution, available-height clamping and overlay bottom padding; `ModalShell` now uses the resolved height/padding with rendering unchanged.
- Tests: new `modalShell.test.ts` with 5 cases; existing ModalShell and modal/screen suites stay integration gates. Gate: `npm run test:all` green (201 files / 1519 tests), harness baseline updated. Phone: opened Tomates edit-item modal and cancelled; list detail returned to `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Quantity input helper

Status: done.

- Added `utils/quantityInput.ts` (`QUANTITY_MAX_DIGITS`, `sanitizeQuantityDigits`, `quantityFromDigits`) for digit stripping, max-length truncation, empty-to-zero and clamped parsing; `QuantityStepper` keeps the same text state, clamping and stepper behavior.
- Tests: new `quantityInput.test.ts` with 5 cases; existing ItemFormModal, ItemFormNumericFields and AddItemBar suites stay integration gates. Gate: `npm run test:all` green (202 files / 1524 tests), harness baseline updated. Phone: Mercadona -> Tomates edit item showed Quantity `1` and Total `4,50 €`, cancelled back to list (`17/17`) with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Detail progress section component

Status: done.

- Extracted the list header count/value progress rows, localized value accessibility label, contrast-adjusted bar/track colors and moved styles into `DetailProgressSection`; `DetailHeader` keeps title/actions/feedback and renders the section with unchanged props.
- Tests: new `DetailProgressSection.test.tsx` with 5 cases; existing DetailHeader and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (203 files / 1529 tests), harness baseline updated. Phone: Mercadona list detail header showed `17/17`, `100,00 %`, `95,85 € / 95,85 €` and value `100,00 %`; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Item row numeric details component

Status: done.

- Extracted the numeric item row detail block (formatted amount x quantity, line total, wide stacked layout, done-dimmed total color) and moved styles into `ItemRowNumericDetails`; `ItemRow` keeps checkbox/name/edit/note/photos/viewers and renders the component for numeric non-select rows.
- Tests: new `ItemRowNumericDetails.test.tsx` with 5 cases; existing ItemRow, ItemRow.perKind and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (204 files / 1534 tests), harness baseline updated. Phone: Mercadona list detail showed numeric rows (`4,50 € × 1`, `8,03 € × 1`) and their line totals; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Lock form validation helper

Status: done.

- Added `validateLockListForm` in `utils/lockListForm.ts` for the ordered current-passphrase, minimum-length, confirmation-mismatch and acknowledgement checks; `useLockListForm` maps the returned key to the localized error and keeps reset/async/error behavior unchanged.
- Tests: new `lockListForm.test.ts` with 5 cases; existing useLockListForm, LockListModal and lock-submit suites stay integration gates. Gate: `npm run test:all` green (205 files / 1539 tests), harness baseline updated. Phone: Mercadona Lock list modal showed the `Passphrase is too short` validation error when confirmed empty, cancelled back to list (`17/17`) with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Add item input row component

Status: done.

- Extracted the add-item name field, optional note/details toggle (with rotated chevron), Add button (disabled while adding) and moved input-row styles into `AddItemInputRow`; `AddItemBar` keeps the error line, numeric fields, details and calculator assembly with identical submit/typing behavior.
- Tests: new `AddItemInputRow.test.tsx` with 5 cases; existing AddItemBar, useAddItemComposer and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (206 files / 1544 tests), harness baseline updated. Phone: Mercadona add-item bar showed `Add an item...`, `Toggle details` and `Add`; toggling revealed the `Note` field and collapsed again with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Item form footer component

Status: done.

- Extracted the item edit modal’s normal footer (cancel/save, optional delete danger trigger, save-disabled state) and inline delete-confirmation footer (prompt, destructive delete/cancel) plus moved confirm-block styles into `ItemFormFooter`; `ItemFormModal` keeps shell/header/fields/hook wiring unchanged.
- Tests: new `ItemFormFooter.test.tsx` with 5 cases; existing ItemFormModal and item editing suites stay integration gates. Gate: `npm run test:all` green (207 files / 1549 tests), harness baseline updated. Phone: Mercadona Tomates edit modal showed Delete -> inline confirmation -> Cancel restored the normal footer; cancelled modal back to list (`17/17`) with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Item form total display helper

Status: done.

- Added `resolveItemTotalDisplay` in `utils/itemFormDisplay.ts` for keeping 1-2 character symbol currencies inline on the Total field and moving 3-letter codes into the Total label; `useItemFormFields` keeps the same returned fields, layout, calculator and height behavior.
- Tests: new `itemFormDisplay.test.ts` with 5 cases; existing useItemFormFields, ItemFormModal and ItemFormNumericFields suites stay integration gates. Gate: `npm run test:all` green (208 files / 1554 tests), harness baseline updated. Phone: Mercadona Tomates edit modal showed `Total` and `4,50 €`, cancelled back to list (`17/17`) with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Lists selection decisions helper

Status: done.

- Added `resolveListsDeleteIntent` and `isSelectAllClear` in `utils/listsSelection.ts` for list/collection/combined delete intent and select-all clear decisions; `useListsSelectionActions` keeps selection state, reset/exit/toggle and delete flows unchanged.
- Tests: new `listsSelection.test.ts` with 5 cases; existing useListsSelectionActions, ListsView and HomeSelectionFlow suites stay integration gates. Gate: `npm run test:all` green (209 files / 1559 tests), harness baseline updated. Phone: Home select mode selected a collection, Delete opened `Delete 1 collection?` dialog, cancelled and exited select mode with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Item form name field component

Status: done.

- Extracted the edit-item name field block (label, character counter, validation error, formatted multiline input and moved padding style) into `ItemFormNameField`; `ItemFormFields` keeps numeric fields, note block, photo section, timestamps, calculator and scroll shell unchanged.
- Tests: new `ItemFormNameField.test.tsx` with 5 cases; existing ItemFormModal, ItemFormNumericFields and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (210 files / 1564 tests), harness baseline updated. Phone: Mercadona Tomates edit modal showed Name / `7/200` / `Tomates`, cancelled back to list (`17/17`) with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Item form note field component

Status: done.

- Extracted the edit-item note field block (label, character counter, layout-Y tracking, multiline input sizing and moved padding style) into `ItemFormNoteField`; `ItemFormFields` keeps name/numeric fields, photo section, timestamps, calculator and scroll shell unchanged.
- Tests: new `ItemFormNoteField.test.tsx` with 5 cases; existing ItemFormModal, ItemFormNameField and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (211 files / 1569 tests), harness baseline updated. Phone: Mercadona Tomates edit modal showed Note / `0/2000` / note input, cancelled back to list (`17/17`) with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Photos empty state component

Status: done.

- Extracted the Photos list empty-state block (no-results for query/missing-only, empty library with conditional hint and moved min-height style) into `PhotosEmptyState`; `PhotosScreen` keeps header, FlatList/cards, selection bar, modals and loading path unchanged.
- Tests: new `PhotosEmptyState.test.tsx` with 5 cases; existing PhotosScreen, PhotosScreen.selection and PhotosHeader suites stay integration gates. Gate: `npm run test:all` green (212 files / 1574 tests), harness baseline updated. Phone: Photos showed summary `0 photos`, `No photos yet` and `Add photos from an item.`; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Item draft payload helper

Status: done.

- Added `buildItemDraftPayload` in `utils/itemDraft.ts` for name/note trimming, blank-note-to-null, numeric-only amount/quantity handling and quantity clamping; `useItemDraft` keeps draft state, photo handlers, seeds and validation unchanged.
- Tests: new `itemDraft.test.ts` with 5 cases; existing useItemDraft, useItemFormModal and useAddItemSubmit suites stay integration gates. Gate: `npm run test:all` green (213 files / 1579 tests), harness baseline updated. Phone: Mercadona Tomates edit modal loaded `Tomates`, amount `4,50`, quantity `1`, empty note; cancelled back to list (`17/17`) with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Lists selection modals component

Status: done.

- Extracted the collection-delete and combined-delete modals into `ListsSelectionModals`; `ListsScreenBase` passes selected collections, standalone list count and confirm/close callbacks, keeping `ListsView`, selection/search hooks and layout wiring unchanged.
- Tests: new `ListsSelectionModals.test.tsx` with 5 cases; existing HomeSelectionFlow, CollectionsScreen, ListsView and useListsSelectionActions suites stay integration gates. Gate: `npm run test:all` green (214 files / 1584 tests), harness baseline updated. Phone: Home select-mode collection Delete opened `Delete 1 collection?` with Move/Delete lists too options, cancelled and exited select mode with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Numeric list format display helper

Status: done.

- Added `utils/numericListFormat.ts` (`currencyLabelFor`, `formatNameFor`, `resolveNumericListFormatDisplay`) for per-list/global currency and decimal-format labels; `NumericListFormatFields` keeps its pickers, selected values, null-mapping and styles unchanged.
- Tests: new `numericListFormat.test.ts` with 5 cases; existing edit-list/create-list screen and settings regional suites stay integration gates. Gate: `npm run test:all` green (215 files / 1589 tests), harness baseline updated. Phone: Mercadona Edit list showed `Currency: Use global (Euro)` and `Decimal separator: Use global (Comma)`; back to list (`17/17`) with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Entity name field component

Status: done.

- Extracted the shared entity form name field (label, character counter, error text, max length, fixed input metrics/error border and moved top margin) into `EntityNameField`; `EntityForm` keeps kind/icon/color/field slots, timestamps, actions, scroll container and hook wiring unchanged.
- Tests: new `EntityNameField.test.tsx` with 5 cases; existing CreateList, EditList, EditCollection and CreateCollection screen suites stay integration gates. Gate: `npm run test:all` green (216 files / 1594 tests), harness baseline updated. Phone: Mercadona Edit list showed Name / `21/100` / `Mercadona 26 Nov 2026`; back to list (`17/17`) with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Entity form state helper

Status: done.

- Added `resolveEntityFormState` in `utils/entityFormState.ts` for trimmed name, base-vs-duplicate error resolution, submit gating and touched error visibility; `useEntityForm` keeps debounced duplicate check, handlers, submit lifecycle and returned API unchanged.
- Tests: new `entityFormState.test.ts` with 5 cases; existing useEntityForm, EditList and CreateList suites stay integration gates. Gate: `npm run test:all` green (217 files / 1599 tests), harness baseline updated. Phone: Mercadona Edit list showed Name / `21/100` / `Mercadona 26 Nov 2026`; back to list (`17/17`) with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Entity appearance fields component

Status: done.

- Extracted the entity form icon/color fields, grids and custom color picker modal into `EntityAppearanceFields`; `EntityForm` passes icon/color state and callbacks, keeping name field, kind/field slots, timestamps, actions and scroll shell unchanged.
- Tests: new `EntityAppearanceFields.test.tsx` with 5 cases; existing CreateList, EditList, EditCollection and CreateCollection screen suites stay integration gates. Gate: `npm run test:all` green (218 files / 1604 tests), harness baseline updated. Phone: Mercadona Edit list showed Icon, Color and More colors sections; back to list (`17/17`) with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Pin selection state helper

Status: done.

- Added `resolvePinSelectionState` in `utils/pinSelection.ts` for selection presence, all-pinned detection, next pin target and pin/unpin error scope; `useListsSelection` keeps filtered selection memoization, repository writes, refresh finally behavior and returned API unchanged.
- Tests: new `pinSelection.test.ts` with 5 cases; existing useListsSelection, HomeSelectionFlow and ListsView suites stay integration gates. Gate: `npm run test:all` green (219 files / 1609 tests), harness baseline updated. Phone: Home select mode showed Delete and Pin actions in the selection bar; exited select mode with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Detail title row component

Status: done.

- Extracted the list detail title row (entity icon badge, two-line ellipsized name, edit action with hitSlop and moved styles) into `DetailTitleRow`; `DetailHeader` keeps the header block, progress section and actions/feedback slot unchanged.
- Tests: new `DetailTitleRow.test.tsx` with 5 cases; existing DetailHeader, DetailProgressSection and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (220 files / 1614 tests), harness baseline updated. Phone: Mercadona list detail showed title, Edit list button and progress rows (`17/17`, `100,00 %`) with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Collection search helper

Status: done.

- Added `filterCollectionsByQuery` in `utils/collectionSearch.ts` for trimmed case-insensitive collection name filtering; `useListsViewData` keeps list filtering, drag ordering, repository refresh and returned fields unchanged.
- Tests: new `collectionSearch.test.ts` with 5 cases; existing useListsViewData, ListsView and HomeSelectionFlow suites stay integration gates. Gate: `npm run test:all` green (221 files / 1619 tests), harness baseline updated. Phone: Home search for `Via` filtered to the `Viajes` collection; force-stopped with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Lists selectable helper

Status: done.

- Added `resolveListsSelectable` in `utils/listsSelectable.ts` for mode-filtered selectable list/collection IDs, selectable count and all-selected state; `useListsSelectable` is now a memoized wrapper returning the same shape.
- Tests: new `listsSelectable.test.ts` with 5 cases; existing useListsSelectable, ListsView and HomeSelectionFlow suites stay integration gates. Gate: `npm run test:all` green (222 files / 1624 tests), harness baseline updated. Phone: Home select mode showed `Select all, 5 items`; exited select mode with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Calculator keypad component

Status: done.

- Extracted the calculator keypad grid (5x4 button layout, blank cells, key presentation/colors, equals disabled rule, backspace icon/label and moved keypad styles) into `CalculatorKeypad`; `CalculatorModal` keeps modal shell, display expression/result, accept/cancel footer and hook wiring unchanged.
- Tests: new `CalculatorKeypad.test.tsx` with 5 cases; existing CalculatorModal, CalculatorTrigger and ItemFormModal suites stay integration gates. Gate: `npm run test:all` green (223 files / 1629 tests), harness baseline updated. Phone: opened Tomates edit-item calculator, verified keypad/display and cancelled calculator + modal back to list (`17/17`) with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Calculator key press helper

Status: done.

- Added `applyCalculatorKey` in `utils/calculatorInput.ts` for clear/backspace/equals transitions, operator replacement/leading-minus rules, decimal-once-per-operand and post-evaluation start-new behavior; `useCalculatorInput` keeps open reset, live result and returned API unchanged.
- Tests: new `calculatorInput.test.ts` with 5 cases; existing useCalculatorInput, CalculatorKeypad and CalculatorModal suites stay integration gates. Gate: `npm run test:all` green (224 files / 1634 tests), harness baseline updated. Phone: opened Tomates edit-item calculator, entered keys and observed updated expression/result; cancelled calculator and modal back to list (`17/17`) with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Calculator display component

Status: done.

- Extracted the calculator expression/result display, separator formatting, error label and moved display styles into `CalculatorDisplay`; `CalculatorModal` keeps shell, header, keypad, accept/cancel footer and hook wiring unchanged.
- Tests: new `CalculatorDisplay.test.tsx` with 5 cases; existing CalculatorModal, CalculatorKeypad and ItemFormModal suites stay integration gates. Gate: `npm run test:all` green (225 files / 1639 tests), harness baseline updated. Phone: Tomates edit-item calculator displayed seeded `4,5` / `= 4,5`; cancelled calculator and modal back to list (`17/17`) with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Detail actions slot component

Status: done.

- Extracted the list header trailing actions block and reserved feedback slot into `DetailActionsSlot`; `DetailHeader` keeps title/progress sections and passes trailing/feedback props unchanged.
- Tests: new `DetailActionsSlot.test.tsx` with 5 cases; existing DetailHeader, DetailTitleRow, DetailProgressSection and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (226 files / 1644 tests), harness baseline updated. Phone: Mercadona header still showed Edit list and Copy list/Copy list with notes/Lock list/More actions; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Optional fields card component

Status: done.

- Extracted the settings `OptionalFieldsCard` helper into its own component under `components/settings`; `PersonalizationScreen` keeps layout options, section headings, flag toggles and config updates unchanged.
- Tests: new `OptionalFieldsCard.test.tsx` with 5 cases; existing PersonalizationScreen and SettingsScrollView suites stay integration gates. Gate: `npm run test:all` green (227 files / 1649 tests), harness baseline updated. Phone: opened Settings → Personalization and saw the optional-fields card (`Item display`); closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Option picker filter helper

Status: done.

- Added `filterOptionsByQuery` in `utils/optionFilter.ts` for enabled/trimmed case-insensitive option label filtering; `OptionPickerModal` keeps reset, search field, radio selection, footer and visibility behavior unchanged.
- Tests: new `optionFilter.test.ts` with 5 cases; existing RegionalScreen and settings picker suites stay integration gates. Gate: `npm run test:all` green (228 files / 1654 tests), harness baseline updated. Phone: Settings Regional Currency picker search for `Euro` filtered to the `Euro` option; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Lists view header component

Status: done.

- Extracted the optional header, search bar and select-all row block (plus moved negative-margin wrapper style) into `ListsViewHeader`; `ListsView` keeps data hooks, loading state, `ListsSections`, `ListsActions` and props unchanged.
- Tests: new `ListsViewHeader.test.tsx` with 5 cases; existing ListsView, ListsViewReorder and HomeSelectionFlow suites stay integration gates. Gate: `npm run test:all` green (229 files / 1659 tests), harness baseline updated. Phone: Home search bar opened/closed and select mode showed `Select all, 5 items`; exited select mode with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Confirm text helper

Status: done.

- Added `matchesConfirmationText` in `utils/confirmText.ts` for trimmed exact case-sensitive confirmation matching; `ConfirmWithTextModal` keeps reset-on-open, busy handling, footer wiring and styles unchanged.
- Tests: new `confirmText.test.ts` with 5 cases; existing DataScreen and settings data-action suites stay integration gates. Gate: `npm run test:all` green (230 files / 1664 tests), harness baseline updated. Phone: Settings Data Delete all lists reached the typed `DELETE` confirmation modal and cancelled before typing; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Lists view scope helper

Status: done.

- Added `resolveListsViewScope` in `utils/listsViewScope.ts` for mode-based list scope (collection detail lookup/fallback, home base lists, collections empty, lists full); `useListsViewData` keeps filtering, drag ordering, repository refresh and returned fields unchanged.
- Tests: new `listsViewScope.test.ts` with 5 cases; existing useListsViewData, ListsView and HomeSelectionFlow suites stay integration gates. Gate: `npm run test:all` green (231 files / 1669 tests), harness baseline updated. Phone: Home/Collections showed Develop & Viajes cards and Lists showed Finly; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Item draft seed helper

Status: done.

- Added `resolveItemDraftSeed` in `utils/itemDraftSeed.ts` for seed name single-line normalization, note/photos/quantity passthrough and null/positive/zero minor amount text; `useItemDraft` keeps state, photo handlers, reset, validation and returned API unchanged.
- Tests: new `itemDraftSeed.test.ts` with 5 cases; existing useItemDraft, useItemFormModal and useAddItemSubmit suites stay integration gates. Gate: `npm run test:all` green (232 files / 1674 tests), harness baseline updated. Phone: Mercadona Tomates edit modal loaded `Tomates`, amount `4,50`, quantity `1`, empty note; cancelled back to list (`17/17`) with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail bottom bar component

Status: done.

- Extracted the list detail bottom bar switch between `AddItemBar` and `SelectionActionBar` into `ListDetailBottomBar`; `ListDetailScreen` passes grouped add/selection props and keeps header/search/list/modals/keyboard wiring unchanged.
- Tests: new `ListDetailBottomBar.test.tsx` with 5 cases; existing ListDetailScreen, AddItemBar and SelectionActionBar suites stay integration gates. Gate: `npm run test:all` green (233 files / 1679 tests), harness baseline updated. Phone: Mercadona showed add-item bar, select mode swapped in the `0 selected` selection action bar, and exiting select mode restored the add bar; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Item sort label helper

Status: done.

- Added `sortModeLabelFor`/`sortLabelFor` in `utils/itemSortLabel.ts` for manual/name/created mode labels and direction-aware accessible sort label; `useItemSort` keeps sort state, display sorting, options/icons and modal visibility unchanged.
- Tests: new `itemSortLabel.test.ts` with 5 cases; existing useItemSort and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (234 files / 1684 tests), harness baseline updated. Phone: Mercadona list detail showed `Sort items: Manual`; opened the sort picker (Manual/Name/Created options) and dismissed it with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail select all row component

Status: done.

- Extracted the list detail conditional select-all row and its labels into `ListDetailSelectAllRow`, computing all-selected with `allInSet` on selected/item IDs; `ListDetailScreen` keeps selection state, item list, header, bottom bar and modals unchanged.
- Tests: new `ListDetailSelectAllRow.test.tsx` with 5 cases; existing ListDetailScreen, SelectAllRow and useSelectionSet suites stay integration gates. Gate: `npm run test:all` green (235 files / 1689 tests), harness baseline updated. Phone: Mercadona select mode showed `Select all, 17 items`; exited back to `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail search bar component

Status: done.

- Extracted the list detail conditional search block (top-padding wrapper + localized `SearchBar`) into `ListDetailSearchBar`; `ListDetailScreen` keeps search state, filtering, header/list/bottom bar/modals unchanged.
- Tests: new `ListDetailSearchBar.test.tsx` with 5 cases; existing ListDetailScreen, SearchBar and search utility suites stay integration gates. Gate: `npm run test:all` green (236 files / 1694 tests), harness baseline updated. Phone: Mercadona search opened with `Search items...` placeholder and closed back to `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail sticky header component

Status: done.

- Extracted the list detail sticky header area (header surface card with theme colors + conditional `BatchToolbar`) into `ListDetailStickyHeader`; `ListDetailScreen` keeps header construction, search, select-all, item list, bottom bar, modals and hooks unchanged.
- Tests: new `ListDetailStickyHeader.test.tsx` with 5 cases; existing ListDetailScreen, BatchToolbar and detail header suites stay integration gates. Gate: `npm run test:all` green (237 files / 1699 tests), harness baseline updated. Phone: Mercadona showed header with `17/17` and batch toolbar (`Sort items: Manual`, Complete all, Uncomplete all, Clear completed); closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Photo delete targets helper

Status: done.

- Added `resolvePhotoDeleteTargets` in `utils/photoDeleteTargets.ts` for selected-ref/missing-URI target resolution and empty detection; `usePhotoDeleteFlow` keeps confirmation state, busy handling, repo calls, refresh/reload ordering and returned API unchanged.
- Tests: new `photoDeleteTargets.test.ts` with 5 cases; existing usePhotoDeleteFlow, PhotosScreen and photoQueries suites stay integration gates. Gate: `npm run test:all` green (238 files / 1704 tests), harness baseline updated. Phone: Photos screen opened showing the empty library (`0 photos`, `No photos yet`); closed the app with unchanged data at OS 1.0 (delete path not reachable on-device with no photos).

Spec: (refactor, no requirement changes).

## Item row previews component

Status: done.

- Extracted the item row note preview and photo thumbnail strips (with moved preview/thumb styles) into `ItemRowPreviews`; `ItemRow` keeps checkbox/name/edit row, numeric details, viewers, memo export and remaining styles unchanged.
- Tests: new `ItemRowPreviews.test.tsx` with 5 cases; existing ItemRow, ItemRow.perKind and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (239 files / 1709 tests), harness baseline updated. Phone: Mercadona list detail still rendered item rows (Tomates, Pasta medialuna parmesano); closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Copy feedback helper

Status: done.

- Added `resolveCopyFeedbackText` in `utils/copyFeedback.ts` for notice precedence over copy actions, to-list target label, all-notes/names labels and fallback; `ListHeaderActions` keeps visibility guard, live region, styles and copy action icon/color logic unchanged.
- Tests: new `copyFeedback.test.ts` with 5 cases; existing ListDetailScreen and useClipboardCopy suites stay integration gates. Gate: `npm run test:all` green (240 files / 1714 tests), harness baseline updated. Phone: Mercadona list detail showed Edit list and Copy list/Copy list with notes/Lock list/More actions; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Photo cell component

Status: done.

- Extracted the per-photo cell (tile with missing/shared/select overlays, size text, shared owner caption and moved cell styles) into `PhotoCell`; `PhotoItemCard` keeps the item header/meta, card layout, `memo` export and photo row unchanged.
- Tests: new `PhotoCell.test.tsx` with 5 cases; existing PhotosScreen, PhotosScreen.selection and photoItemMeta suites stay integration gates. Gate: `npm run test:all` green (241 files / 1719 tests), harness baseline updated. Phone: Photos screen opened cleanly showing `0 photos` / `No photos yet` (cell rendering not reachable on-device with the empty test library); closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Lock list fields component

Status: done.

- Extracted the lock/change-passphrase modal fields (current/passphrase/confirm inputs, matching error-border derivation, acknowledgement checkbox, FieldError and moved styles) into `LockListFields`; `LockListModal` keeps the shell/header/footer, blocked-by-photos message and `useLockListForm` wiring unchanged.
- Tests: new `LockListFields.test.tsx` with 5 cases; existing LockListModal, useLockListForm and list detail lock suites stay integration gates. Gate: `npm run test:all` green (242 files / 1724 tests), harness baseline updated. Phone: Mercadona Lock list modal showed Passphrase/Confirm passphrase/acknowledgement fields; cancelled back to list (`17/17`) with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Selection reconcile helper

Status: done.

- Added `reconcileSelectedIds` in `utils/selectionReconcile.ts` for dropping hidden selected keys while preserving the original set reference/order when unchanged; `useSelectionSet` keeps all select-mode/toggle/select-all helpers and returned API unchanged.
- Tests: new `selectionReconcile.test.ts` with 5 cases; existing useSelectionSet, useSelectMode and HomeSelectionFlow suites stay integration gates. Gate: `npm run test:all` green (243 files / 1729 tests), harness baseline updated. Phone: Home select mode toggled `Select all, 5 items` to `Deselect all` / `5 selected`, exited select mode with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Photo library view helper

Status: done.

- Added `buildPhotoLibraryView` in `utils/photoLibraryView.ts` for summary counts, filtered cards/bands, visible refs/keys, library-wide missing URIs and standalone label; `usePhotoLibraryView` is now a memoized wrapper with the same return shape.
- Tests: new `photoLibraryView.test.ts` with 5 cases; existing usePhotoLibraryView, photoQueries, photoBands and PhotosScreen suites stay integration gates. Gate: `npm run test:all` green (244 files / 1734 tests), harness baseline updated. Phone: Photos screen opened cleanly showing `0 photos` / `No photos yet`; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Photos screen modals component

Status: done.

- Extracted the Photos delete/missing confirmation, owners sheet and photo viewer modal block into `PhotosScreenModals`; `PhotosScreen` keeps hooks, loading/header/list/empty state, select-all and selection bar unchanged.
- Tests: new `PhotosScreenModals.test.tsx` with 5 cases; existing PhotosScreen, PhotosScreen.selection, PhotosHeader and PhotosEmptyState suites stay integration gates. Gate: `npm run test:all` green (245 files / 1739 tests), harness baseline updated. Phone: Photos screen opened cleanly showing `0 photos` / `No photos yet`; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Selection action button component

Status: done.

- Extracted the repeated selection bar delete/pin/cancel buttons into `SelectionActionButton` with shared button styles and disabled/color/callback handling; `SelectionActionBar` keeps layout/measurement, compact/stacked classes and exported helpers unchanged.
- Tests: new `SelectionActionButton.test.tsx` with 5 cases; existing SelectionActionBar, ListDetailBottomBar, HomeSelectionFlow and Photos selection suites stay integration gates. Gate: `npm run test:all` green (246 files / 1744 tests), harness baseline updated. Phone: Home select mode select-all showed `5 selected` and Delete/Pin/Cancel buttons; exited select mode with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail picker modals component

Status: done.

- Extracted the copy-to-list, move-to-collection and merge-target pickers plus their exported state types into `ListDetailPickerModals`; `ListDetailListModals` keeps actions menu, merge/delete confirmations, lock/info modals and re-exports the state types unchanged.
- Tests: new `ListDetailPickerModals.test.tsx` with 5 cases; existing ListDetailModals, ListDetailScreen, ListPickerModal and CollectionPickerModal suites stay integration gates. Gate: `npm run test:all` green (247 files / 1749 tests), harness baseline updated. Phone: Mercadona More actions → Move to collection picker showed Standalone/Develop/Viajes options; cancelled/returned with unchanged data (`17/17`) at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail item edit modal component

Status: done.

- Extracted the item edit form bridge into `ListDetailItemEditModal` with the exact `ItemFormModal` prop mapping and re-exported `EditState`; `ListDetailItemModals` keeps selection/clear confirmations, sort picker and existing public types unchanged.
- Tests: new `ListDetailItemEditModal.test.tsx` with 5 cases; existing ListDetailModals, ListDetailScreen and ItemFormModal suites stay integration gates. Gate: `npm run test:all` green (248 files / 1754 tests), harness baseline updated. Phone: Mercadona Tomates edit modal opened with saved name/amount/total; cancelled without saving and list stayed `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Quantity stepper button component

Status: done.

- Extracted the repeated quantity stepper decrement/increment buttons into `QuantityStepperButton` with shared 32/24px geometry, hit slop, disabled state and icon colors; `QuantityStepper` keeps the row/value input, typed-digit sanitization, focus/blur, clamping and labels unchanged.
- Tests: new `QuantityStepperButton.test.tsx` with 5 cases; existing ItemFields, ItemFormNumericFields, AddItemNumericFields and ItemFormModal suites stay integration gates. Gate: `npm run test:all` green (249 files / 1759 tests), harness baseline updated. Phone: Mercadona Tomates edit modal showed the compact quantity stepper, increment updated the draft value and cancel discarded it leaving `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Batch action button component

Status: done.

- Extracted the repeated bulk-action pill rendering into `BatchActionButton` with shared pill/bulk geometry, stacked layout, tone/disabled colors and accessibility wiring; `BatchToolbar` keeps the area wrapper, sort chip, `buildBatchActions` and labels unchanged.
- Tests: new `BatchActionButton.test.tsx` with 5 cases; existing BatchToolbar, ListDetailStickyHeader, ListDetailScreen and batchActions utility suites stay integration gates. Gate: `npm run test:all` green (250 files / 1764 tests), harness baseline updated. Phone: Mercadona list detail showed the sort chip and All/None/Clear pills; sort picker opened and cancelled leaving `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List header action button component

Status: done.

- Extracted the repeated header copy/lock/more icon buttons into `ListHeaderActionButton` with shared 20px icon size, 4px padding, hit slop, color prop and accessibility wiring; `ListHeaderActions` keeps copy/lock/more logic, active copied state, feedback line and labels unchanged.
- Tests: new `ListHeaderActionButton.test.tsx` with 5 cases; existing DetailHeader, ListDetailStickyHeader, ListDetailBottomBar, ListDetailScreen and copyFeedback suites stay integration gates. Gate: `npm run test:all` green (251 files / 1769 tests), harness baseline updated. Phone: Mercadona list detail showed Copy list/Copy list with notes/Lock list/More actions buttons; More actions menu opened and dismissed leaving `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Entity form outline button component

Status: done.

- Extracted the outlined delete/secondary form buttons into `EntityFormOutlineButton` with shared outlined geometry, tone colors, margin spacing, pressed state, semibold typography and accessibility wiring; `EntityFormActions` keeps the conditional delete/secondary mapping and filled submit button unchanged.
- Tests: new `EntityFormOutlineButton.test.tsx` with 5 cases; existing EntityFormActions and Create/Edit list/collection screen suites stay integration gates. Gate: `npm run test:all` green (252 files / 1774 tests), harness baseline updated. Phone: Collections -> Develop -> Edit collection showed the outlined Delete collection button and filled Save button; navigated back without saving leaving Develop intact with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Modal footer button component

Status: done.

- Extracted the shared close/cancel/confirm footer buttons into `ModalFooterButton` with neutral surface and filled confirm variants, disabled opacity, busy spinner, accessibility state and stacked full-width layout; `ModalFooter` keeps the footer state mapping, outer row, danger icon action and actions-group wrapper unchanged.
- Tests: new `ModalFooterButton.test.tsx` with 5 cases; existing ModalFooter, ItemFormFooter, LockListModal, ListDetailModals and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (253 files / 1779 tests), harness baseline updated. Phone: Mercadona Tomates edit modal showed neutral Cancel and filled Save footer buttons; Cancel returned to the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Collection delete option component

Status: done.

- Extracted the collection delete modal option rows into `CollectionDeleteOption` with shared neutral surface, option row geometry, circular icon badge, tone colors, press styling and accessibility wiring; `CollectionDeleteModal` keeps the modal header/message, collection list rows, option stack and footer unchanged.
- Tests: new `CollectionDeleteOption.test.tsx` with 5 cases; existing CollectionDeleteModal, ListsSelectionModals, EditCollectionScreen and CollectionsScreen suites stay integration gates. Gate: `npm run test:all` green (254 files / 1784 tests), harness baseline updated. Phone: Collections -> Develop -> Edit collection -> Delete collection showed both option rows (Move lists to Lists / Delete lists too) and Cancel; cancelling and navigating back left Develop intact with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Add chooser option row component

Status: done.

- Extracted the add chooser option row renderer into `AddChooserOptionRow` with shared option row geometry, primary icon circle, label/chevron styling, pressed state and accessibility wiring; `AddChooserModal` keeps the modal shell, header, stack, footer and add callbacks unchanged.
- Tests: new `AddChooserOptionRow.test.tsx` with 5 cases; existing HomeScreen, ListsView and HomeSelectionFlow suites stay integration gates. Gate: `npm run test:all` green (255 files / 1789 tests), harness baseline updated. Phone: Home add FAB opened the chooser showing both Add collection/Add list rows with icons and chevrons; Close returned to Home with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Calculator key button component

Status: done.

- Extracted the calculator keypad button rendering into `CalculatorKeyButton` with the existing key presentation/color mapping, disabled equals rules, pressed opacity, geometry, backspace icon and accessibility labels; `CalculatorKeypad` keeps the grid, row styles, blank-cell placeholders and props unchanged.
- Tests: new `CalculatorKeyButton.test.tsx` with 5 cases; existing CalculatorKeypad, CalculatorModal, CalculatorDisplay and calculatorKeys suites stay integration gates. Gate: `npm run test:all` green (256 files / 1794 tests), harness baseline updated. Phone: Mercadona Tomates edit modal opened the calculator modal showing digits/operators/backspace/equals; cancelling calculator and item modal returned to the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Calculator keypad footer spacing

Status: done.

- Added `MODAL_FOOTER_TOP_MARGIN` (16 px) bottom clearance around the calculator keypad so the backspace and equals keys stay off the footer divider line; modal header, display, keypad keys and footer unchanged.
- Tests: CalculatorModal regression case for the keypad wrapper margin; gate `npm run test:all` green (256 files / 1795 tests), harness baseline updated. Phone: Tomates edit calculator modal showed a clear gap between the last keypad row and the footer divider; cancelling calculator and item modal returned to Mercadona at `17/17` with unchanged data at OS 1.0.

Spec: spec/features/039-calculator/.

## Entity picker option row component

Status: done.

- Extracted the entity badge + name row rendering into `EntityPickerOptionRow` with navigating chevron and selecting checkmark/tint modes, 36px entity icon badge, contrast ink and accessibility wiring; `EntityPickerModal` keeps pick/close, exclusion filtering, empty state, standalone row and footer unchanged and re-exports `EntityOption`.
- Tests: new `EntityPickerOptionRow.test.tsx` with 5 cases; existing ListPickerModal, CollectionPickerModal, ListDetailPickerModals, ListDetailModals and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (257 files / 1800 tests), harness baseline updated. Phone: Mercadona More actions -> Move to collection showed Standalone / No collection, Develop and Viajes rows; Cancel returned to the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Selector inline option component

Status: done.

- Extracted the inline selector option button rendering into `SelectorInlineOption` with shared option geometry, selected/unselected border/text/background colors, optional 20px icon wrapper, stacked full-width layout and accessibility wiring; `SelectorInline` keeps the generic `Option` type, row layout and selection callback unchanged.
- Tests: new `SelectorInlineOption.test.tsx` with 5 cases; existing AppearanceScreen, PersonalizationScreen, CreateListScreen and EditListScreen suites stay integration gates. Gate: `npm run test:all` green (258 files / 1805 tests), harness baseline updated. Phone: Mercadona Edit list showed the Standard/Numeric selector options; navigating back left the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Lock passphrase field component

Status: done.

- Extracted the secure passphrase input into `LockPassphraseField` with shared FormField wrapper, invalid border mapping, optional placeholder and secure input props; `LockListFields` keeps its mode conditional, invalid error mapping, acknowledgement checkbox, error message and callbacks unchanged.
- Tests: new `LockPassphraseField.test.tsx` with 5 cases; existing LockListFields, LockListModal and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (259 files / 1810 tests), harness baseline updated. Phone: Mercadona Lock list modal showed the Passphrase/Confirm passphrase fields and acknowledgement checkbox; Cancel returned to the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Numeric format trigger component

Status: done.

- Extracted the numeric list format picker trigger into `NumericFormatTrigger` with shared field box geometry, surface colors, pressed state, single-line label, trailing chevron and accessibility label; `NumericListFormatFields` keeps its FormFields, option builders, pickers and callbacks unchanged.
- Tests: new `NumericFormatTrigger.test.tsx` with 5 cases; existing EditListScreen, CreateListScreen and option picker suites stay integration gates. Gate: `npm run test:all` green (260 files / 1815 tests), harness baseline updated. Phone: Mercadona Edit list showed the Currency and Decimal separator triggers; opening the currency picker and cancelling plus navigating back left the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Add item submit button component

Status: done.

- Extracted the inline add-item submit button into `AddItemSubmitButton` with shared filled-button geometry, primary fill, passed height, plus icon/label styles, pressed/disabled feedback and accessibility wiring; `AddItemInputRow` keeps the name input, details toggle, row layout and callbacks unchanged.
- Tests: new `AddItemSubmitButton.test.tsx` with 5 cases; existing AddItemInputRow, AddItemBar, AddItemNumericFields and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (261 files / 1820 tests), harness baseline updated. Phone: Mercadona list detail add bar showed the Add button plus icon/label and Toggle details control; dismissing left the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Add item details toggle component

Status: done.

- Extracted the inline add-item details toggle into `AddItemDetailsToggle` with shared surface/border geometry, passed height, rotating chevron, secondary icon color and accessibility label; `AddItemInputRow` keeps the name field, Add submit button, conditional visibility, layout and callbacks unchanged.
- Tests: new `AddItemDetailsToggle.test.tsx` with 5 cases; existing AddItemInputRow, AddItemBar, AddItemSubmitButton and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (262 files / 1825 tests), harness baseline updated. Phone: Mercadona list detail details toggle expanded Note/Add photo and collapsed back; leaving left the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Item row edit button component

Status: done.

- Extracted the circular item-row edit button into `ItemRowEditButton` with shared 30px geometry, selected primary tint, primary edit icon, hit slop, pressed opacity and accessibility label; `ItemRow` keeps checkbox/status icon, name, numeric details, previews, viewers, row styles and select-mode behavior unchanged.
- Tests: new `ItemRowEditButton.test.tsx` with 5 cases; existing ItemRow, ItemRow.perKind, ListDetailItemRow and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (263 files / 1830 tests), harness baseline updated. Phone: Mercadona Tomates edit icon opened the edit item modal; cancel returned to the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Item row check slot component

Status: done.

- Extracted the leading item-row selection/completion slot into `ItemRowCheckSlot` with shared select-mode checkbox choice, checked/unchecked completion icon, colors, xl icon size and right margin; `ItemRow` keeps the row press/selection styling, name, edit button, details, previews, viewers and select-mode behavior unchanged.
- Tests: new `ItemRowCheckSlot.test.tsx` with 5 cases; existing ItemRow, ItemRow.perKind, ListDetailItemRow and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (264 files / 1835 tests), harness baseline updated. Phone: Mercadona list detail rows rendered normally; entering and exiting select mode showed the selection row/action bar and returned to the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Modal footer danger action component

Status: done.

- Extracted the icon-only destructive footer trigger into `ModalFooterDangerAction` with shared 46px/min-tap geometry, red border/icon, medium icon, stacked full width, disabled opacity and accessibility state; `ModalFooter` keeps the close/cancel/confirm buttons, footer state mapping, row/actions group and border-top behavior unchanged.
- Tests: new `ModalFooterDangerAction.test.tsx` with 5 cases; existing ModalFooter, ModalFooterButton, ItemFormFooter, LockListModal and modal screen suites stay integration gates. Gate: `npm run test:all` green (265 files / 1840 tests), harness baseline updated. Phone: Mercadona Tomates edit modal showed the Delete danger action left of Cancel/Save; cancel returned to the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail list confirm modals component

Status: done.

- Extracted the merge-target and delete-list confirmations into `ListDetailListConfirmModals` with exact merge message/icon/warning tone/busy disabled mapping and delete labels/callbacks; `ListDetailListModals` keeps pickers, actions menu, lock/info modals and re-exports `MergeConfirmState`.
- Tests: new `ListDetailListConfirmModals.test.tsx` with 5 cases; existing ListDetailModals, ListDetailPickerModals and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (266 files / 1845 tests), harness baseline updated. Phone: Mercadona More actions -> Delete list showed the delete confirmation title/message and Cancel/Delete list; Cancel returned to the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail lock modals component

Status: done.

- Extracted the lock/change-passphrase modal and vault-unsupported info modal into `ListDetailLockModals` with exact visible/hasPhotos/mode mapping and localized info labels/icon; `ListDetailListModals` keeps pickers, actions menu, confirmations and re-exports `LockState`.
- Tests: new `ListDetailLockModals.test.tsx` with 5 cases; existing ListDetailModals, ListDetailScreen, LockListModal and info suites stay integration gates. Gate: `npm run test:all` green (267 files / 1850 tests), harness baseline updated. Phone: Mercadona Lock list modal showed passphrase/confirm fields and acknowledgement checkbox; Cancel returned to the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Option picker option row component

Status: done.

- Extracted the shared option picker row rendering into `OptionPickerOptionRow` with selected/unselected radio icons and colors, optional leading icon wrapper, label, accessibility wiring and press callback; `OptionPickerModal` keeps search, filtering, temp selection, footer and confirm/cancel behavior unchanged.
- Tests: new `OptionPickerOptionRow.test.tsx` with 5 cases; existing calculator/format/option picker and list/collection screen suites stay integration gates. Gate: `npm run test:all` green (268 files / 1855 tests), harness baseline updated. Phone: Mercadona Edit list Currency picker showed radio option rows (Use global (Euro), Euro, US Dollar, etc.); cancelling and navigating back left the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Photo section add tile component

Status: done.

- Extracted the dashed add-photo tile into `PhotoSectionAddTile` with shared rounded tile geometry, passed dimensions/colors, dashed border, pressed feedback, secondary icon and accessibility label; `PhotoSection` keeps photo thumbnails, remove badges, source/confirm modals and metrics unchanged.
- Tests: new `PhotoSectionAddTile.test.tsx` with 5 cases; existing PhotoSection, AddItemDetails, AddItemBar and ItemFormModal suites stay integration gates. Gate: `npm run test:all` green (269 files / 1860 tests), harness baseline updated. Phone: Mercadona Tomates edit modal scrolled to Photos showing the dashed Add photo tile; tapping opened the photo source modal (Take photo / Add from gallery), then cancelling both returned to the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Picker row component

Status: done.

- Extracted `PickerRow` and `pickerStyles` into their own module with selected primary label/tint, destructive red label, optional description/leading/trailing slots, themed bottom border and pressed opacity; `PickerModal` retains the modal shell/header/scroll body and re-exports `PickerRow`/`pickerStyles` so existing imports stay unchanged.
- Tests: new `PickerRow.test.tsx` with 5 cases; existing PickerModal, EntityPickerOptionRow, OptionPickerOptionRow, ListPickerModal and CollectionPickerModal suites stay integration gates. Gate: `npm run test:all` green (270 files / 1865 tests), harness baseline updated. Phone: Mercadona Move to collection picker showed Standalone / No collection, Develop and Viajes rows; Cancel returned to the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Settings picker trigger component

Status: done.

- Extracted the settings picker value/chevron trigger into `SettingsPickerTrigger` with shared FIELD_BOX geometry, space-between alignment, medium value text, small secondary chevron-down, pressed opacity and accessibility label; `SettingsPickerRow` keeps the wrapper/label and props unchanged.
- Tests: new `SettingsPickerTrigger.test.tsx` with 5 cases; existing RegionalScreen, SettingsScreen and option picker suites stay integration gates. Gate: `npm run test:all` green (271 files / 1870 tests), harness baseline updated. Phone: Settings -> Regional showed Language/Currency/Decimal separator triggers with values; opening Currency picker and cancelling left English/Euro/Comma values unchanged at OS 1.0.

Spec: (refactor, no requirement changes).

## Color swatch button component

Status: done.

- Extracted the repeated quick/custom color circles into `ColorSwatchButton` with shared 36px circle geometry, transparent base border, selected theme border/checkmark with contrast ink, accessibility selected state and press callback; `ColorGrid` keeps label lookup, row layout and More colors trigger unchanged.
- Tests: new `ColorSwatchButton.test.tsx` with 5 cases; existing ColorGrid, EntityAppearanceFields, ColorPickerModal and list/collection form suites stay integration gates. Gate: `npm run test:all` green (272 files / 1875 tests), harness baseline updated. Phone: Mercadona Edit list showed color swatches (Cyan, Red, Green, Pink, More colors); navigating back left the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Entity timestamp row component

Status: done.

- Extracted the repeated timestamp icon/text row into `EntityTimestampRow` with centered row layout, decorative meta icon accessibility/size/color, flexible medium timestamp text and testID forwarding; `EntityTimestamps` keeps timestamp formatting, month-case handling, Updated visibility and wrap/compact spacing unchanged.
- Tests: new `EntityTimestampRow.test.tsx` with 5 cases; existing EntityTimestamps, EditListScreen, EditCollectionScreen and ItemFormModal suites stay integration gates. Gate: `npm run test:all` green (273 files / 1880 tests), harness baseline updated. Phone: Mercadona Tomates edit modal showed Created and Updated timestamp rows with icons; cancel returned to the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Entity form submit button component

Status: done.

- Extracted the filled form submit button into `EntityFormSubmitButton` with shared submit geometry, primary background/background label, pressed/disabled feedback, async submit wiring and disabled accessibility state; `EntityFormActions` now composes only the outline buttons and submit button.
- Tests: new `EntityFormSubmitButton.test.tsx` with 5 cases; existing EntityFormActions and Create/Edit list/collection screen suites stay integration gates. Gate: `npm run test:all` green (274 files / 1885 tests), harness baseline updated. Phone: Mercadona Edit list showed the filled Save button; navigating back left the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Detail edit button component

Status: done.

- Extracted the header edit button into `DetailEditButton` with shared 6px padding, hit slop, medium theme-colored edit icon, accessibility label and press callback; `DetailTitleRow` keeps the entity badge, two-line title and row styles unchanged.
- Tests: new `DetailEditButton.test.tsx` with 5 cases; existing DetailTitleRow, DetailHeader, EditListScreen, EditCollectionScreen and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (275 files / 1890 tests), harness baseline updated. Phone: Mercadona header Edit list icon opened the Edit list screen; navigating back left the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Photo source option component

Status: done.

- Extracted the photo source option rows into `PhotoSourceOption` with shared modal option geometry, surface background, primary xl icon, medium themed label, pressed feedback and accessibility label; `PhotoSourceModal` keeps modal shell/header/footer and native camera gating unchanged.
- Tests: new `PhotoSourceOption.test.tsx` with 5 cases; existing PhotoSourceModal, PhotoSection, PhotoSectionAddTile, ItemFormModal and AddItemBar suites stay integration gates. Gate: `npm run test:all` green (276 files / 1895 tests), harness baseline updated. Phone: Mercadona Tomates edit modal Add photo tile opened the source modal with Take photo/Add from gallery and Cancel; cancelling both returned to the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List action row component

Status: done.

- Extracted the list actions menu rows into `ListActionRow` with shared picker row layout, tinted circular icon badge, description, destructive label color, accessibility label and press callback; `ListActionsModal` keeps action ordering, visibility gates and choose/close wiring unchanged.
- Tests: new `ListActionRow.test.tsx` with 5 cases; existing ListDetailModals and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (277 files / 1900 tests), harness baseline updated. Phone: Mercadona More actions menu showed Move/Copy/Duplicate/Merge/Delete rows with icons and descriptions; dismissing with Back left the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail item confirm modals component

Status: done.

- Extracted the selection-delete and clear-completed confirmations into `ListDetailItemConfirmModals` with exact count/done titles, messages, destructive styling and callbacks; `ListDetailItemModals` keeps the edit modal, sort picker and re-exports `ConfirmState`.
- Tests: new `ListDetailItemConfirmModals.test.tsx` with 5 cases; existing ListDetailModals, ListDetailScreen, ListDetailItemEditModal and picker suites stay integration gates. Gate: `npm run test:all` green (278 files / 1905 tests), harness baseline updated. Phone: Mercadona list detail select mode selected one item and Delete opened the selection confirmation (Delete 1 item?); cancelling and exiting select mode left the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Item form total field component

Status: done.

- Extracted the line-total field into `ItemFormTotalField` with shared FormField wrapper, fixed-width vs wide stretch layout, line-total slot width calculation, currency/format forwarding and bold total styling; `ItemFormNumericFields` keeps amount/quantity fields, three layout branches and callbacks unchanged.
- Tests: new `ItemFormTotalField.test.tsx` with 5 cases; existing ItemFormNumericFields, ItemFields, ItemFormModal, AddItemNumericFields and AddItemBar suites stay integration gates. Gate: `npm run test:all` green (279 files / 1910 tests), harness baseline updated. Phone: Mercadona Tomates edit modal showed the Total field `4,50 €`; closing left the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Item form amount field component

Status: done.

- Extracted the amount field into `ItemFormAmountField` with shared FormField label/inline calculator trigger, amount input surface/geometry/callbacks and inline vs stacked field wrapper styling; `ItemFormNumericFields` keeps quantity and total fields, layout branches and props unchanged.
- Tests: new `ItemFormAmountField.test.tsx` with 5 cases; existing ItemFormNumericFields, ItemFormTotalField, ItemFormModal, ItemFields and AddItemBar suites stay integration gates. Gate: `npm run test:all` green (280 files / 1915 tests), harness baseline updated. Phone: Mercadona Tomates edit modal showed Amount `4,50` and the Open calculator trigger; cancelling left the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Item form quantity field component

Status: done.

- Extracted the quantity field into `ItemFormQuantityField` with shared FormField label and compact quantity stepper/change forwarding; `ItemFormNumericFields` is now a thin layout composing the Amount, Quantity and Total field components.
- Tests: new `ItemFormQuantityField.test.tsx` with 5 cases; existing ItemFormNumericFields, ItemFormAmountField, ItemFormTotalField, ItemFields and ItemFormModal suites stay integration gates. Gate: `npm run test:all` green (281 files / 1920 tests), harness baseline updated. Phone: Mercadona Tomates edit modal showed Quantity 1 and tapping Quantity + changed the draft to 2; cancelling left the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Add item amount field component

Status: done.

- Extracted the add-bar amount input plus calculator trigger into `AddItemAmountField` with shared field surface, passed height, flex/min-width geometry, centered text alignment and callback forwarding; `AddItemNumericFields` keeps quantity, line total and inline/stacked row layouts unchanged.
- Tests: new `AddItemAmountField.test.tsx` with 5 cases; existing AddItemNumericFields, AddItemBar, CalculatorTrigger, ItemFormModal and ItemFormAmountField suites stay integration gates. Gate: `npm run test:all` green (282 files / 1925 tests), harness baseline updated. Phone: Mercadona list detail add bar showed Amount + Open calculator; opening the calculator and cancelling left the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Add item line total component

Status: done.

- Extracted the add-bar line total into `AddItemLineTotal` with shared bold/max-width styling, stacked auto margin, control font size and currency/format forwarding; `AddItemNumericFields` keeps amount, quantity and inline/stacked rows unchanged.
- Tests: new `AddItemLineTotal.test.tsx` with 5 cases; existing AddItemNumericFields, AddItemBar, ItemFields, AddItemAmountField and ItemFormTotalField suites stay integration gates. Gate: `npm run test:all` green (283 files / 1930 tests), harness baseline updated. Phone: Mercadona list detail add bar showed Amount/calculator/Quantity and the bold `0,00 €` Total; leaving left the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Entity tile card content component

Status: done.

- Extracted the card-layout tile body into `EntityTileCardContent` with shared badge cluster, entity badge, name typography, optional collection pill, progress node and `TileEntity` type re-export; `EntityTile` keeps shell/styles, accent stripe, row layout, progress/accessibility actions and props unchanged.
- Tests: new `EntityTileCardContent.test.tsx` with 5 cases; existing EntityTile, Tile, HomeScreen, ListsView and CollectionsScreen suites stay integration gates. Gate: `npm run test:all` green (284 files / 1935 tests), harness baseline updated. Phone: Home rendered Develop 0/2, Viajes 9/10, Kfkkt and Mercadona tiles correctly; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Entity tile row content component

Status: done.

- Extracted the row-layout tile body into `EntityTileRowContent` with shared selection checkbox, badge wrap, name/collection column, badge cluster, progress slot width and row styles; `EntityTile` keeps shell/styles, accent stripes, card content, progress/accessibility actions and props unchanged.
- Tests: new `EntityTileRowContent.test.tsx` with 5 cases; existing EntityTileCardContent, EntityTile, Tile, HomeScreen, ListsView, CollectionsScreen and ListsScreen suites stay integration gates. Gate: `npm run test:all` green (285 files / 1940 tests), harness baseline updated. Phone: Home rendered Develop 0/2, Viajes 9/10, Kfkkt and Mercadona tiles correctly; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Confirm text field component

Status: done.

- Extracted the typed confirmation hint/input block into `ConfirmTextField` with shared field spacing, centered medium hint, field-surface input geometry, uppercase confirmation formatting, editable state and change forwarding; `ConfirmWithTextModal` keeps typed reset-on-visible, text matching, ConfirmModal state/callbacks unchanged.
- Tests: new `ConfirmTextField.test.tsx` with 5 cases; existing DataScreen, SettingsScreen and confirm-modal suites stay integration gates. Gate: `npm run test:all` green (286 files / 1945 tests), harness baseline updated. Phone: Settings -> Data -> Factory reset -> two-step confirmation showed the `Type DELETE to confirm` hint and DELETE field; cancelling returned to Data with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Item row title component

Status: done.

- Extracted the item-row top line into `ItemRowTitle` with shared two-line title typography, done-state secondary color, select-mode edit-button hiding and edit callback; `ItemRow` keeps the row shell, check slot, numeric details, previews, viewers and toggle/select behavior unchanged.
- Tests: new `ItemRowTitle.test.tsx` with 5 cases; existing ItemRow, ItemRow.perKind, ItemRowCheckSlot, ItemRowEditButton, ListDetailItemRow and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (287 files / 1950 tests), harness baseline updated. Phone: Mercadona list detail showed item titles including Tomates; tapping its edit icon opened the edit modal and back returned to the list at `17/17` with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Tile progress component

Status: done.

- Extracted `TileProgress` into its own module with shared localized progress label, secondary medium typography, right/stretch alignment/tabular numerals and hidden NBSP/opacity/accessibility behavior; `TileParts` and `Tile` re-export the component so existing tile imports stay unchanged.
- Tests: new `TileProgress.test.tsx` with 5 cases; existing Tile, EntityTile, EntityTileCardContent, EntityTileRowContent, HomeScreen and ListsView suites stay integration gates. Gate: `npm run test:all` green (288 files / 1955 tests), harness baseline updated. Phone: Home showed collection/list tiles with progress counts (Compras 76/79, Viajes 9/10, Develop/Hogar 0/2, etc.); closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Tile collection component

Status: done.

- Extracted `TileCollection` into its own module with shared collection pill, icon/name contrast ink, hidden reserved line with NBSP and `TileCollectionProps`; `TileParts` re-exports the component so existing tile imports stay unchanged.
- Tests: new `TileCollection.test.tsx` with 5 cases; existing Tile, EntityTile, EntityTileCardContent, EntityTileRowContent, TileProgress, HomeScreen and ListsView suites stay integration gates. Gate: `npm run test:all` green (289 files / 1960 tests), harness baseline updated. Phone: Home showed collection/list tiles with names, icons and progress counts intact; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Tile badge component

Status: done.

- Extracted `TileBadge` into its own module with shared entity icon badge size/contrast ink and locked overlay surface/border/icon/accessibility; `TileParts` re-exports the component so existing tile imports stay unchanged.
- Tests: new `TileBadge.test.tsx` with 5 cases; existing Tile, EntityTile, EntityTileCardContent, EntityTileRowContent, TileCollection, TileProgress, HomeScreen and ListsView suites stay integration gates. Gate: `npm run test:all` green (290 files / 1965 tests), harness baseline updated. Phone: Home showed collection/list tiles with entity badges and progress counts intact; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Tile badge cluster component

Status: done.

- Extracted `TileBadgeCluster` and its private pin slot into their own module with shared pin/numeric/type slots, selection chip behavior and `TileBadgeClusterProps`; `TileParts` re-exports the component so existing tile imports stay unchanged.
- Tests: new `TileBadgeCluster.test.tsx` with 5 cases; existing Tile, TileBadge, TileCollection, TileProgress, EntityTile, EntityTileCardContent, EntityTileRowContent, HomeScreen and ListsView suites stay integration gates. Gate: `npm run test:all` green (291 files / 1970 tests), harness baseline updated. Phone: Home showed collection/list tiles with badges/type slots and progress counts (Compras 76/79, Viajes 9/10, Develop/Hogar 0/2, Deuda 7/8) intact; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Tile name component

Status: done.

- Extracted `TileName` and its two-line reserved-height constants into their own module with shared `TileNameProps`, line-height rounding and name/row styles; `TileParts` re-exports the component so existing tile imports stay unchanged.
- Tests: new `TileName.test.tsx` with 5 cases; existing Tile, EntityTile, EntityTileCardContent, EntityTileRowContent, TileBadge, TileCollection, TileProgress, TileBadgeCluster, HomeScreen and ListsView suites stay integration gates. Gate: `npm run test:all` green (292 files / 1975 tests), harness baseline updated. Phone: Home showed collection/list tile names with two-line spacing and progress counts (Compras 76/79, Viajes 9/10, Develop/Hogar 0/2, Deuda 7/8) intact; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Remove tile parts barrel

Status: done.

- Removed the empty `TileParts` re-export barrel after the per-component extractions; `Tile.tsx` now re-exports each tile component and prop type directly from its own module while keeping the `./Tile` API unchanged, and `Tile.test.tsx` imports from `./Tile`.
- Existing Tile, TileName, TileBadge, TileBadgeCluster, TileCollection, TileProgress, EntityTile, EntityTileCardContent, EntityTileRowContent, HomeScreen and ListsView suites stay green. Gate: `npm run test:all` green (292 files / 1975 tests). Phone: Home showed collection/list tile names, badges and progress counts (Compras 76/79, Viajes 9/10, Develop/Hogar 0/2, Deuda 7/8) intact; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List section tile component

Status: done.

- Extracted `ListSectionTile` into its own module with shared entity mapping for list tiles, card/row layout switch, collection-line reservation, select/lock/pin-hint forwarding and move actions; `ListsSectionTiles` re-exports the component so existing imports stay unchanged while `CollectionSectionTile` remains there.
- Tests: new `ListSectionTile.test.tsx` with 5 cases; existing EntityTile, EntityTileCardContent, EntityTileRowContent, ListsSectionGrid, ListsView, HomeScreen and Tile suites stay integration gates. Gate: `npm run test:all` green (293 files / 1980 tests), harness baseline updated. Phone: Home showed collection/list tiles with names, badges and progress counts intact; opening Deuda displayed its detail rows; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Collection section tile component

Status: done.

- Extracted `CollectionSectionTile` into its own module with shared collection entity mapping, card/row layout switch, `Sortable.BaseZone` activation distance, zone callback forwarding, selection/drop-target states and move actions; `ListsSectionTiles` re-exports both section tile components so existing imports stay unchanged.
- Tests: new `CollectionSectionTile.test.tsx` with 5 cases; existing ListSectionTile, EntityTile, EntityTileCardContent, EntityTileRowContent, ListsSectionGrid, ListsView, HomeScreen and Tile suites stay integration gates. Gate: `npm run test:all` green (294 files / 1985 tests), harness baseline updated. Phone: Home showed collection/list tiles with names, badges and progress counts intact; tapping Compras opened its collection detail; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Remove lists section tiles barrel

Status: done.

- Removed the empty `ListsSectionTiles` re-export barrel after the section tile extractions; `ListsSections.tsx` imports `ListSectionTile` and `CollectionSectionTile` directly from their own modules with behavior unchanged.
- Existing CollectionSectionTile, ListSectionTile, EntityTile, EntityTileCardContent, EntityTileRowContent, ListsSectionGrid, ListsView, HomeScreen and Tile suites stay green. Gate: `npm run test:all` green (294 files / 1985 tests). Phone: Home showed collection/list tiles with names, badges and progress counts intact; opening Deuda displayed its detail rows; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Copy feedback component

Status: done.

- Extracted `CopyFeedback` and `CopyFeedbackProps` into its own module with shared empty-state guard, copy-feedback text resolution, green semibold single-line live-region styling and scaled caption/line-height; `ListHeaderActions` re-exports the component so existing imports stay unchanged while `CopyActions` remains there.
- Tests: new `CopyFeedback.test.tsx` with 5 cases; existing ListHeaderActionButton, ListDetailScreen, ListsView and HomeScreen suites stay integration gates. Gate: `npm run test:all` green (295 files / 1990 tests), harness baseline updated. Phone: opening the Deuda list detail showed the header copy/lock controls (Copiar lista, Copiar lista con notas, Bloquear lista, Más acciones) intact; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Copy actions component

Status: done.

- Extracted `CopyActions` and `CopyActionsProps` into their own module with shared copy/lock/more button specs, locked/empty visibility rules, copied-state icon/color feedback and right-aligned group layout; `ListHeaderActions` re-exports both header action components so existing imports stay unchanged.
- Tests: new `CopyActions.test.tsx` with 5 cases; existing CopyFeedback, ListHeaderActionButton, ListDetailScreen, ListsView and HomeScreen suites stay integration gates. Gate: `npm run test:all` green (296 files / 1995 tests), harness baseline updated. Phone: opening the Deuda list detail showed the header copy/lock controls intact; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Remove list header actions barrel

Status: done.

- Removed the empty `ListHeaderActions` re-export barrel after the copy action/feedback extractions; `ListDetailHeader.tsx` imports `CopyActions` and `CopyFeedback` directly from their own modules with behavior unchanged.
- Existing CopyActions, CopyFeedback, ListHeaderActionButton, ListDetailScreen, ListsView and HomeScreen suites stay green. Gate: `npm run test:all` green (296 files / 1995 tests). Phone: opening the Deuda list detail showed the header copy/lock/more controls (Copiar lista, Copiar lista con notas, Bloquear lista, Más acciones) intact; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Photo section tile component

Status: done.

- Extracted the inline photo preview/remove tile from `PhotoSection` into `PhotoSectionTile` with shared image uri, tile size/background, remove-badge geometry/icon and remove callback; `PhotoSection` keeps the title, photo row, add tile, source picker and delete confirmation unchanged.
- Tests: new `PhotoSectionTile.test.tsx` with 5 cases; existing PhotoSection, PhotoSectionAddTile, AddItemDetails, ItemFormFields, ItemFormModal and PhotosScreenModals suites stay integration gates. Gate: `npm run test:all` green (297 files / 2000 tests), harness baseline updated. Phone: opening the first Deuda item edit showed the Fotos section and Añadir foto tile; cancelled without saving and closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Collection delete row component

Status: done.

- Extracted the inline collection row from `CollectionDeleteModal` into `CollectionDeleteRow` with shared tinted surface, 28px entity icon badge/xs contrast glyph, semibold single-line name and row layout; `CollectionDeleteModal` keeps the scroll sizing, message, options and footer unchanged.
- Tests: new `CollectionDeleteRow.test.tsx` with 5 cases; existing CollectionDeleteModal, CollectionDeleteOption, ListsView and HomeScreen suites stay integration gates. Gate: `npm run test:all` green (298 files / 2005 tests), harness baseline updated. Phone: Home select mode selected Compras and Viajes, the delete-many modal listed both tinted collection rows, then cancelled back to Home with unchanged counts and closed the app at OS 1.0.

Spec: (refactor, no requirement changes).

## Entity picker standalone row component

Status: done.

- Extracted the optional standalone collection row from `EntityPickerModal` into `EntityPickerStandaloneRow` with shared selected tint/checkmark, collection icon badge, theme colors and press callback; `EntityPickerModal` keeps the picker shell, option filtering, empty state and close-on-pick unchanged.
- Tests: new `EntityPickerStandaloneRow.test.tsx` with 5 cases; existing ListPickerModal, CollectionPickerModal, ListDetailPickerModals, ListDetailModals, PickerRow and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (299 files / 2010 tests), harness baseline updated. Phone: Deuda More actions opened the move-to-collection picker listing Compras/Viajes/Develop/Hogar; dismissed without selecting and closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Quantity stepper value component

Status: done.

- Extracted the quantity value `TextInput` into `QuantityStepperValue` with shared input configuration, ref forwarding, centered semibold tabular styling, theme color, scaled font/geometry and callback wiring; `QuantityStepper` keeps stepper state, clamping, typing sanitization, blur normalization and increment/decrement buttons unchanged.
- Tests: new `QuantityStepperValue.test.tsx` with 5 cases; existing ItemFormQuantityField, AddItemBar, ItemFormModal, QuantityStepperButton and ItemFields suites stay integration gates. Gate: `npm run test:all` green (300 files / 2015 tests), harness baseline updated. Phone: opening the first Deuda item edit showed Quantity 0; tapping Cantidad + updated the value to 1; cancelled without saving and closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Vault action button component

Status: done.

- Extracted the unlock primary button and remove-lock link from `VaultUnlockView` into `VaultActionButton` with shared primary/link variants, icon/text sizes and weights, theme colors, disabled style/state guard, press callbacks and layout geometry; `VaultUnlockView` keeps passphrase state, validation, wrong-passphrase error and async run semantics unchanged.
- Tests: new `VaultActionButton.test.tsx` with 5 cases; existing VaultUnlockView, LockListFields, LockListModal, ListDetailLockGate, ListDetailLockModals and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (301 files / 2020 tests), harness baseline updated. Phone: Home and the Deuda list detail opened normally with the lock action visible; no locked list was present on the device, closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Detail progress counter row component

Status: done.

- Extracted the repeated caption counter row from `DetailProgressSection` into `DetailProgressCounterRow` with shared left/right text, optional percentage, row layout, medium secondary caption typography, optional testID/accessibility label and scaled font size; `DetailProgressSection` keeps bars, contrast/track colors, value slot and conditionals unchanged.
- Tests: new `DetailProgressCounterRow.test.tsx` with 5 cases; existing DetailProgressSection, DetailHeader, ProgressBar, ListDetailScreen and CollectionDetailScreen suites stay integration gates. Gate: `npm run test:all` green (302 files / 2025 tests), harness baseline updated. Phone: Deuda detail header showed 8/9, 88,89 % and 380,26 € / 380,26 € progress rows intact; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Numeric format field component

Status: done.

- Extracted the repeated labeled `FormField` + `NumericFormatTrigger` composition from `NumericListFormatFields` into `NumericFormatField` with shared label/valueLabel/accessibilityLabel/onPress forwarding; `NumericListFormatFields` keeps option builders, picker state, OptionPickerModal instances and field spacing unchanged.
- Tests: new `NumericFormatField.test.tsx` with 5 cases; existing NumericFormatTrigger, FormField, ListKindFields, ListDetailLockModals, CreateListScreen, EditListScreen, SettingsScreen and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (303 files / 2030 tests), harness baseline updated. Phone: Home add chooser -> Crear lista -> Numérica showed the currency (`Usar global (Euro)`) and decimal separator (`Usar global (Coma)`) triggers; backed out without saving and closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Lists fab component

Status: done.

- Extracted the mode-aware floating add button from `ListsActions` into `ListsFab` with shared Home chooser callback, Collections create-collection navigation, Collection-detail create-list navigation with collectionId, default create-list navigation and label selection; `ListsActions` keeps selection bar, add chooser and delete confirmation unchanged.
- Tests: new `ListsFab.test.tsx` with 5 cases; existing ListsView, ListsViewHeader, ListsSectionGrid, HomeScreen, ListsScreen, CollectionsScreen and CollectionDetailScreen suites stay integration gates. Gate: `npm run test:all` green (304 files / 2035 tests), harness baseline updated. Phone: Home add FAB opened the Añadir chooser; closing it and opening Compras then its Añadir lista FAB reached Crear lista, backed out without saving and closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Lists selection bar component

Status: done.

- Extracted the selection-mode bar wiring from `ListsActions` into `ListsSelectionBar` with shared count/Delete/Cancel labels, delete/exit accessibility labels, pin/unpin labels and icons, callbacks and `SelectionActionBar` props; `ListsActions` keeps the FAB branch, add chooser and delete confirmation unchanged.
- Tests: new `ListsSelectionBar.test.tsx` with 5 cases; existing SelectionActionBar, ListsView, ListsViewHeader, ListsFab, HomeScreen, ListsScreen, CollectionsScreen and ListsSelectionModals suites stay integration gates. Gate: `npm run test:all` green (305 files / 2040 tests), harness baseline updated. Phone: Home select mode selected one collection and showed `1 seleccionado` with Eliminar, Fijar, Cancelar; tapping Cancelar restored the grid with Compras 76/79 unchanged and closed the app at OS 1.0.

Spec: (refactor, no requirement changes).

## Lists actions dialogs component

Status: done.

- Extracted the add chooser and list delete confirmation wiring from `ListsActions` into `ListsActionsDialogs` with controlled chooser/delete visibility, close/add callbacks, selected count and confirm/cancel callbacks; `ListsActions` keeps the FAB/selection bar branch, chooser state and navigation callbacks unchanged.
- Tests: new `ListsActionsDialogs.test.tsx` with 5 cases; existing ListsSelectionModals, ListsView, ListsFab, ListsSelectionBar, HomeScreen, ListsScreen and CollectionsScreen suites stay integration gates. Gate: `npm run test:all` green (306 files / 2045 tests), harness baseline updated. Phone: Home add chooser closed with Cerrar; select mode selected Deuda, Eliminar opened the Delete 1 list confirmation, cancelled back to the grid with Compras 76/79 and closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Lists grid section component

Status: done.

- Extracted the repeated section-title + sortable-grid block from `ListsSections` into generic `ListsGridSection` with shared optional title, optional grid, gridKey/data/renderItem/columns/gaps/sortEnabled forwarding, scrollRef and drag callbacks including optional active-item-dropped.
- Tests: new `ListsGridSection.test.tsx` with 5 cases; existing ListsSectionGrid, ListsView, HomeScreen, ListsScreen, CollectionsScreen and CollectionDetailScreen suites stay integration gates. Gate: `npm run test:all` green (307 files / 2050 tests), harness baseline updated. Phone: Home still showed collections/lists (Compras 76/79, Viajes 9/10, Deuda) and opening Compras listed Mercadona/Eink/Ametller rows; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Numeric format picker component

Status: done.

- Extracted the shared currency/decimal-separator `OptionPickerModal` wrapper from `NumericListFormatFields` into generic `NumericFormatPicker` owning the localized cancel/select labels and optional searchable forwarding; `NumericListFormatFields` keeps option builders, picker state and format mapping unchanged.
- Tests: new `NumericFormatPicker.test.tsx` with 5 cases; existing NumericFormatField, OptionPickerModal consumers, CreateListScreen, EditListScreen, SettingsScreen and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (308 files / 2055 tests), harness baseline updated. Phone: Home -> Crear lista -> Numérica -> Divisa trigger opened the currency picker with Buscar and options (Usar global (Euro), Euro, Dólar estadounidense, etc.); backed out without selecting and closed the app with Compras 76/79 unchanged at OS 1.0.

Spec: (refactor, no requirement changes).

## Photo section row component

Status: done.

- Extracted the photo tile row (mapped `PhotoSectionTile` previews plus optional `PhotoSectionAddTile`) from `PhotoSection` into `PhotoSectionRow` with shared row gap, regular/compact metrics, background/border colors, labels, add/remove callbacks and add-at-limit guard; `PhotoSection` keeps the title, hook state, source picker and delete confirmation unchanged.
- Tests: new `PhotoSectionRow.test.tsx` with 5 cases; existing PhotoSection, PhotoSectionTile, PhotoSectionAddTile, AddItemDetails, ItemFormFields, ItemFormModal and PhotosScreenModals suites stay integration gates. Gate: `npm run test:all` green (309 files / 2060 tests), harness baseline updated. Phone: Deuda first item edit still showed Fotos with the Añadir foto tile; cancelled without saving and closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Entity picker option list component

Status: done.

- Extracted the filtered option rows and empty-message branch from `EntityPickerModal` into `EntityPickerOptionList` with shared excluded-id filtering, selecting-mode selection/checkmark logic, default/overridden empty label, hide-empty behavior for standalone rows and pick callback; `EntityPickerModal` keeps the modal shell, standalone row, close-on-pick and exported `EntityOption` type unchanged.
- Tests: new `EntityPickerOptionList.test.tsx` with 5 cases; existing EntityPickerStandaloneRow, EntityPickerOptionRow, ListPickerModal, CollectionPickerModal, ListDetailPickerModals, ListDetailModals and PickerRow suites stay integration gates. Gate: `npm run test:all` green (310 files / 2065 tests), harness baseline updated. Phone: Deuda More actions -> Mover a una colección showed Compras/Viajes/Develop/Hogar option rows in the picker; backed out without selecting and closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Photos selection bar component

Status: done.

- Extracted the Photos selection bar wiring from `PhotosScreen` into `PhotosSelectionBar` with shared count label, Delete/Cancel labels, delete accessibility label and callbacks; `PhotosScreen` keeps the select-all row, photo list, header/modals and selection hooks unchanged.
- Tests: new `PhotosSelectionBar.test.tsx` with 5 cases; existing SelectionActionBar, ListsSelectionBar, SelectAllRow, PhotosHeader, PhotosScreenModals and PhotosScreen suites stay integration gates. Gate: `npm run test:all` green (311 files / 2070 tests), harness baseline updated. Phone: drawer -> Fotos showed 1 photo/3 missing; select mode then showed `0 seleccionados` with Eliminar and Cancelar; closed the app without selecting or changing data at OS 1.0.

Spec: (refactor, no requirement changes).

## Vault unlock fields component

Status: done.

- Extracted the lock badge, unlock title/hint, passphrase input and wrong-passphrase error from `VaultUnlockView` into `VaultUnlockFields` with shared theme colors, text scaling, secure input props, field box/error border and error display; `VaultUnlockView` keeps passphrase/busy state, async run flow, wrapper layout and both action buttons unchanged.
- Tests: new `VaultUnlockFields.test.tsx` with 5 cases; existing VaultUnlockView, VaultActionButton, FieldError, LockListFields, LockListModal, ListDetailLockGate and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (312 files / 2075 tests), harness baseline updated. Phone: Home and the Deuda list detail opened normally showing 8/9 and the Bloquear lista action; no locked list present on device, closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Photos select all row component

Status: done.

- Extracted the Photos select-all row wiring from `PhotosScreen` into `PhotosSelectAllRow` with shared localized photo count, select-all/deselect-all labels, `allSelected` state and toggle callback; `PhotosScreen` keeps the visible-keys guard, FlatList, header/empty state, selection bar, modals and selection hooks unchanged.
- Tests: new `PhotosSelectAllRow.test.tsx` with 5 cases; existing SelectAllRow, PhotosScreen, PhotosHeader, PhotosScreenModals, PhotosSelectionBar, PhotosEmptyState and PhotoCell suites stay integration gates. Gate: `npm run test:all` green (313 files / 2080 tests), harness baseline updated. Phone: drawer -> Fotos -> select mode showed `Seleccionar todas las fotos` with `1 foto`, then Cancelar exited without selecting or changing data; closed the app at OS 1.0.

Spec: (refactor, no requirement changes).

## Item list empty component

Status: done.

- Extracted the empty/no-results `EmptyState` selection from `ItemList` into `ItemListEmpty` with shared search-icon no-results message, passed empty icon with item-empty message/hint and labels hook; `ItemList` keeps the scroll container, sortable grid, auto-scroll/drag/enter-exit settings and content padding unchanged.
- Tests: new `ItemListEmpty.test.tsx` with 5 cases; existing ListDetailScreen, ListDetailModals, ListsView/ListsGridSection and EmptyState consumer suites stay integration gates. Gate: `npm run test:all` green (314 files / 2085 tests), harness baseline updated. Phone: Deuda list detail showed items 8/9; searching `zzzz` displayed `Sin resultados`; closing search returned the list with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Item list grid component

Status: done.

- Extracted the single-column `Sortable.Grid` configuration from `ItemList` into `ItemListGrid` with shared id string keys, renderer/columns/sort state/row gap, disabled enter/exit animations, scroll ref, vertical auto-scroll tuning and drag-end callback; `ItemList` keeps the scroll container, empty state, padding/select-mode styles and layout/scroll handlers unchanged.
- Tests: new `ItemListGrid.test.tsx` with 5 cases; existing ItemListEmpty, ListDetailScreen, ListDetailModals, ListDetailItemRow, ListDetailBottomBar, ListsGridSection and ListsSectionGrid suites stay integration gates. Gate: `npm run test:all` green (315 files / 2090 tests), harness baseline updated. Phone: Deuda list detail opened with 8/9, 380,26 € progress and item rows plus edit controls intact; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Quantity stepper component tests

Status: done.

- Added direct `QuantityStepper` coverage for the stateful wrapper around the extracted value input/buttons: bounds-disabled controls, clamped increment/decrement callbacks, typed digit sanitization/truncation and display updates, external value sync with focus retention and blur/submit normalization, and compact layout/field surface styling with callback swapping.
- Existing QuantityStepperValue, QuantityStepperButton, ItemFormQuantityField, AddItemBar, ItemFormModal and ItemFields suites stay integration gates. Gate: `npm run test:all` green (316 files / 2095 tests), harness baseline updated. Phone: Deuda first item edit showed Quantity 0; tapping Cantidad + changed the draft to 1; cancelled without saving and closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail header component tests

Status: done.

- Added direct `ListDetailHeader` coverage for title/badge/progress + edit action, copy/lock/more controls and callbacks, keyboard-open hiding of actions/feedback, value-progress numbers and notice precedence over copy feedback, and rerender updates of list/progress/locked/empty-items state/callbacks.
- Existing DetailHeader, DetailProgressSection, CopyActions, CopyFeedback, ListHeaderActionButton, ListDetailScreen, ListsView and HomeScreen suites stay integration gates. Gate: `npm run test:all` green (317 files / 2100 tests), harness baseline updated. Phone: Deuda list detail showed 8/9, 88,89 %, 380,26 € / 380,26 € with edit/copy/lock controls intact; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Shared display component tests

Status: done.

- Added batched direct coverage for six shared display primitives: `EntityIconBadge` (default/custom geometry, contrast ink, hairline/theme, style merge, rerender), `NumericBadge` (surface colors/icon, accessibility label, style merge, theme/rerender), `SectionTitle` (icon/label, row layout, uppercase caption typography, theme/text-size, rerender), `EmptyState` (message-only/icon/hint rendering, centered layout, scaled typography, rerender), `ListsEmptyState` (search override, per-mode copy/icons, rerender) and `SearchBar` (input props/callback, icons/close, layout, input styles, theme/rerender).
- Existing consumer suites (EntityPickerOptionRow, TileBadge, CollectionDeleteRow, ListsSections, ListsView, PhotosScreen, ListDetailSearchBar, AddItemBar, etc.) stay integration gates. Gate: `npm run test:all` green (323 files / 2130 tests), harness baseline and inventory updated. Phone: Home rendered Compras 76/79, Viajes 9/10 and Deuda tiles; Deuda detail opened with 8/9, 380,26 € progress, Bloquear lista and item edit controls; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail body component

Status: done.

- Extracted the list-detail body JSX (search bar, sticky header/batch toolbar, select-all row, item list, bottom bar and body keyboard padding) from `ListDetailScreen` into `ListDetailBody` with grouped component props and local body/top-pad/header-surface styles; removed the now-unused `screens/listDetailStyles.ts`. `ListDetailScreen` keeps its hooks, early lock/loading/not-found states, header/modal builders and callbacks unchanged.
- Tests: new `ListDetailBody.test.tsx` with 5 cases; existing ListDetailScreen, ListDetailHeader, ListDetailStickyHeader, ListDetailSelectAllRow, ListDetailBottomBar, ListDetailSearchBar, ItemListGrid and ItemListEmpty suites stay integration gates. Gate: `npm run test:all` green (324 files / 2135 tests), harness baseline updated. Phone: Deuda list detail showed 8/9, 380,26 € progress, header controls, todo/none/clear toolbar, item rows and the add-item bar; back to Home with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail body prop builder

Status: done.

- Added pure `buildListDetailBodyProps` hook helper to build `ListDetailBody` groups (search bar visibility/query callbacks, sticky header/batch toolbar visibility and sort/bulk callbacks, select-all/item-list sort/padding conditionals, bottom bar add-item and selection labels/callbacks) from raw list-detail screen state; `ListDetailScreen` now calls the builder and spreads the result into `ListDetailBody`, removing its inline prop-group construction.
- Tests: new `listDetailBodyProps.test.ts` with 5 cases; existing ListDetailBody, ListDetailScreen, ListDetailBottomBar, ListDetailSearchBar, ListDetailStickyHeader, ListDetailSelectAllRow, ListDetailModals and ItemList suites stay integration gates. Gate: `npm run test:all` green (325 files / 2140 tests), harness baseline and hooks inventory updated. Phone: Deuda list detail showed 8/9, 380,26 € progress, header controls, Todo/Nada/Limpiar toolbar, item rows and the Añade un elemento add bar; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail item controls hook

Status: done.

- Extracted the item-facing hook orchestration from `ListDetailScreen` into `useListDetailItemControls`: search state, select mode/header wiring, normalized names/filtering, drag/sort ordering, selectable ids, item scroll ref/handlers, clipboard copy/feedback, merge notice, editing, batch actions, numeric detection/progress, `handleAdded`, `renderItem` and `noResults`; the screen keeps vault/actions/items/store/merge setup, early states, header/body/modal composition and `submitLock`.
- Tests: new `useListDetailItemControls.test.tsx` with 5 cases; existing ListDetailScreen, ListDetailBody, listDetailBodyProps, ListDetailModals and list-detail component/hook suites stay integration gates. Gate: `npm run test:all` green (326 files / 2145 tests), harness baseline and hooks inventory updated. Phone: Deuda list detail showed 8/9, 380,26 € progress, header controls, Todo/Nada/Limpiar toolbar, item rows and Añade un elemento add bar; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Lists section tile renderers hook

Status: done.

- Extracted `ListsSections` tile press routing, index maps, move-action builders and both sortable tile renderer callbacks into `useListsSectionTiles`, preserving list/collection navigation and selection routing, collection lookup only in lists mode, pin-zone hints, index-based up/down actions and collection zone callbacks; `ListsSections` keeps layout/state resolution, frozen grid keys and grid/empty/remove-target composition unchanged.
- Tests: new `useListsSectionTiles.test.tsx` with 5 cases; existing ListsView, ListsViewReorder, ListsSectionGrid, ListsGridSection, ListSectionTile, CollectionSectionTile and Lists screen suites stay integration gates. Gate: `npm run test:all` green (327 files / 2150 tests), harness baseline updated. Phone: Home rendered Compras 76/79, Viajes 9/10 and Deuda tiles; opening Compras showed the Mercadona/Eink/Ametller list rows; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Lists sections content component

Status: done.

- Extracted `ListsSections` scroll container, section grids, empty state and remove-from-collection target into presentational `ListsSectionsContent`, which owns localized section/remove labels, section icons, the shared scroll ref and scroll styles; `ListsSections` keeps layout/state resolution, frozen grid keys and builds grouped collection/list section and remove-target props unchanged.
- Tests: new `ListsSectionsContent.test.tsx` with 5 cases; existing ListsGridSection, ListsView, ListsViewReorder, ListsEmptyState, Lists screen and useListsSectionTiles suites stay integration gates. Gate: `npm run test:all` green (328 files / 2155 tests), harness baseline updated. Phone: Home rendered COLECCIONES/LISTAS titles with Compras 76/79, Viajes 9/10 and Deuda; opening Compras showed the Mercadona/Eink/Ametller list rows; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Modal footer actions component

Status: done.

- Extracted `ModalFooter` secondary/confirm button rendering and confirm color mapping into `ModalFooterActions`; `ModalFooter` keeps state resolution, stacked layout, danger trigger and action-group composition unchanged.
- Tests: new `ModalFooterActions.test.tsx` with 5 cases; existing ModalFooter, ModalFooterButton, ModalFooterDangerAction, modal and screen suites stay integration gates. Gate: `npm run test:all` green (329 files / 2160 tests), harness baseline updated. Phone: opened the Home add chooser modal showing its footer close button, closed it and verified Home tiles unchanged; closed the app at OS 1.0.

Spec: (refactor, no requirement changes).

## Photo card components

Status: done.

- Extracted `PhotoCell` tile and shared-owner caption into `PhotoCellThumbnail` and `PhotoSharedCaption`, and `PhotoCollectionCard` card shell and list groups into `PhotoCardShell` and `PhotoListGroup`, preserving testIDs, styles, accessibility labels/roles/state, press routing and memoization.
- Tests: 4 new suites with 5 cases each; existing PhotoCell, PhotosScreen, PhotosScreen.selection, PhotoSectionHeader and photoItemMeta suites stay integration gates. Gate: `npm run test:all` green (333 files / 2180 tests), harness baseline updated. Phone: Photos screen rendered the Compras collection card, its list groups and photo cells including missing-photo labels; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Sort chip component

Status: done.

- Extracted the `BatchToolbar` sort chip into `SortChip`, which owns the active fill/border, sort and direction icons, chevron and pill geometry; `BatchToolbar` keeps bulk-action mapping and row/stacked layout unchanged.
- Tests: new `SortChip.test.tsx` with 5 cases; existing BatchToolbar, BatchActionButton, ListDetailBody, ListDetailScreen and batchActions suites stay integration gates. Gate: `npm run test:all` green (334 files / 2185 tests), harness baseline updated. Phone: opened Deuda and verified the sort chip and bulk actions rendered, opened the sort picker and cancelled it, and confirmed the list remained at Manual with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Row reveal hook

Status: done.

- Split `useItemScroll` into `useRowReveal` (row registration, pending reveal id, frame/timer lifecycle, stable-row measurement loop and `scrollTo`) and `useItemScroll` (live scroll metrics, bottom tracking, keyboard anchoring and event handlers); `ItemListScrollRef` stays re-exported from `useItemScroll` and reveal timing/behavior is unchanged.
- Tests: new `useRowReveal.test.ts` with 5 cases; existing useItemScroll, itemScroll, ListDetailBody, ListDetailItemRow and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (335 files / 2190 tests), harness baseline updated. Phone: opened Deuda, verified item rows, sort/bulk toolbar and scrolling; closed the app with unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Personalization settings components

Status: done.

- Extracted the repeated personalization pieces into `OptionalFieldsGroup` (display/edit `OptionalFieldsCard` pair for one list kind, owning flag toggles and labels) and `SettingsLayoutRow` (localized Grid/List selector wired to a layout config key); `PersonalizationScreen` keeps its section structure, custom lists card and group headings unchanged.
- Tests: 2 new suites with 5 cases each; existing PersonalizationScreen, OptionalFieldsCard and selector suites stay integration gates. Gate: `npm run test:all` green (337 files / 2200 tests), harness baseline updated. Phone: opened Ajustes -> Personalización, verified all layout sections and standard/numeric optional-field cards and scrolled; closed the app with unchanged config at OS 1.0.

Spec: (refactor, no requirement changes).

## Selection bar actions component

Status: done.

- Extracted the `SelectionActionBar` delete/pin/cancel button row into `SelectionBarActions`, which owns the action colors, disabled styling, button style rules, measure handlers and `selection-actions` container; `SelectionActionBar` keeps the bar/count layout, measurement hook and public props/export unchanged.
- Tests: new `SelectionBarActions.test.tsx` with 5 cases; existing SelectionActionBar, SelectionActionButton, ListsSelectionBar, PhotosSelectionBar, ListDetailBottomBar and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (338 files / 2205 tests), harness baseline updated. Phone: entered Home select mode, selected Compras to show the Eliminar/Fijar/Cancelar bar, cancelled back to Home and confirmed unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Item cache hook

Status: done.

- Extracted the per-list item cache from `AppContext` into `useItemCache`, owning `itemsByListId`, the per-list fetch sequence guard, `ensureListItems`, `clearListItemsCache` and `pruneLists`; `AppContext` calls `pruneLists` from `applyData` and keeps data loading, refresh, dedupe effect and context value unchanged.
- Tests: new `useItemCache.test.ts` with 5 cases; existing AppContext, ConfigContext, ListDetailScreen and HomeScreen suites stay integration gates. Gate: `npm run test:all` green (339 files / 2210 tests), harness baseline updated. Phone: opened Deuda and Compras collection detail to load item/list rows, backed out and confirmed unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Drag session handlers hook

Status: done.

- Split `useDragSession` into reducer/state wiring plus `useDragSessionHandlers` (drag start/end/move/zone/remove handlers and their persistence side effects); `stateRef` and `dispatchSync` stay in `useDragSession`, with pin-aware drag-end, zone/remove moves, accessible moves and failure logging unchanged.
- Tests: new `useDragSessionHandlers.test.ts` with 5 cases; existing useDragSession, useListsDrag, useDragOrder, ListsView, ListsViewReorder and screen suites stay integration gates. Gate: `npm run test:all` green (340 files / 2215 tests), harness baseline updated. Phone: verified Home tiles and the Compras collection list rows, backed out and confirmed unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Vault persistence hook

Status: done.

- Split `useVaultSession` into `useVaultPersistence` (unlocked/items/wrong-passphrase state, passphrase/items/published/session refs, serialized write queue, publish, persist, unlock, relock, removeLock, changePassphrase, mutate, readItems) and `useVaultSession` (item mutation wrappers and unchanged public return shape); queue/session/rollback behavior is preserved.
- Tests: new `useVaultPersistence.test.ts` with 5 cases; existing useVaultSession, useItemStore, ListDetailScreen, lock modal and vault unlock suites stay integration gates. Gate: `npm run test:all` green (341 files / 2220 tests), harness baseline updated. Phone: opened Deuda and Compras collection detail, backed out and confirmed unchanged data at OS 1.0 (device data has no locked list, so unlock/relock remains unit-tested).

Spec: (refactor, no requirement changes).

## Amount input hook

Status: done.

- Extracted amount state, sanitization, display formatting and focus/blur restoration from `useItemDraft` into `useAmountInput`, which also exposes `applyAmount` to reset interaction state when a seed is applied; `useItemDraft` keeps name/note/photos/quantity/validation/seed/payload wiring and public return shape unchanged.
- Tests: new `useAmountInput.test.ts` with 5 cases; existing useItemDraft, useItemFormModal, ItemFormModal, item field and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (342 files / 2225 tests), harness baseline updated. Phone: opened Deuda list detail and verified rows/toolbar render, backed out and confirmed unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Photo picker hook

Status: done.

- Extracted camera/gallery permission, launch, save and error-recovery flow from `useItemPhotos` into `usePhotoPicker`; `useItemPhotos` keeps photo state, baseline/created/removed refs, remove/finalize/discard/syncBaseline bookkeeping and public return shape unchanged.
- Tests: new `usePhotoPicker.test.ts` with 5 cases; existing useItemPhotos, useItemDraft, useItemFormModal, ItemFormModal, PhotoSection, PhotoSourceModal and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (343 files / 2230 tests), harness baseline updated. Phone: opened Deuda list detail and verified rows/toolbar render, backed out and confirmed unchanged data at OS 1.0 (picker flow remains unit-tested, not exercised in the non-destructive smoke).

Spec: (refactor, no requirement changes).

## Collection delete flow hook

Status: done.

- Extracted collection/combined delete modal state and persistence flow from `useListsSelectionActions` into `useCollectionDeleteFlow` (open/close/reset modals, delete ordering, failure cleanup, cascade combined delete); `useListsSelectionActions` keeps collection selection/toggle/select-all state and public return shape unchanged.
- Tests: new `useCollectionDeleteFlow.test.ts` with 5 cases; existing useListsSelectionActions, ListsSelectionModals, screen and selection-flow suites stay integration gates. Gate: `npm run test:all` green (344 files / 2235 tests), harness baseline updated. Phone: entered Home select mode, selected Compras, opened the collection delete modal, cancelled it and exited select mode, confirming Home data unchanged at OS 1.0.

Spec: (refactor, no requirement changes).

## Backup import hook

Status: done.

- Extracted the backup import flow from `useDataActions` into `useBackupImport` (pending file state, picker/confirm handoff, import execution, cache clearing before refresh, success/failure alerts and busy/finally cleanup); `useDataActions` keeps export, reset actions and confirm/typed-confirm modal wiring unchanged.
- Tests: new `useBackupImport.test.ts` with 5 cases; existing DataScreen, dataActionFeedback, ConfigContext and AppContext suites stay integration gates. Gate: `npm run test:all` green (345 files / 2240 tests), harness baseline updated. Phone: opened Ajustes -> Datos and verified the export/import/delete-all/factory-reset rows, backed out without opening a picker or changing data at OS 1.0.

Spec: (refactor, no requirement changes).

## Lists sections layout hook

Status: done.

- Extracted `ListsSections` layout/state/prop assembly into `useListsSectionsLayout` (window columns and grid/list flags, `resolveListsSectionState`, frozen grid keys, `useListsSectionTiles` wiring, grouped collection/list section and remove-target props); `ListsSections` is now a thin wrapper around `ListsSectionsContent` with the same public props.
- Tests: new `useListsSectionsLayout.test.tsx` with 5 cases; existing useListsSectionTiles, ListsSectionsContent, ListsView, ListsViewReorder, ListsGridSection, ListsSectionGrid and screen suites stay integration gates. Gate: `npm run test:all` green (346 files / 2245 tests), harness baseline updated. Phone: verified Home tiles and Compras collection list rows, backed out and confirmed unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Backup schemas module

Status: done.

- Split `backupFormat` into `backupSchemas` (format constants, snapshot/list/collection/item/photo Zod schemas and `BackupSnapshot`/`ConfigRow` types) and `backupFormat` (error codes/type, limits, importability assertions, `parseBackup`, `serializeBackup`), with compatibility re-exports keeping existing imports unchanged.
- Tests: new `backupSchemas.test.ts` with 5 cases; existing backupFormat, backup, backupService, upgrade, dataActionFeedback and DataScreen suites stay integration gates. Gate: `npm run test:all` green (347 files / 2250 tests), harness baseline updated. Phone: opened Ajustes -> Datos and verified the data action rows render, backed out without changing data at OS 1.0.

Spec: (refactor, no requirement changes).

## Lists view hook

Status: done.

- Extracted `ListsView` app data, drag, selection and selectable hook wiring plus focus refresh/blur drag-reset effects into `useListsView`; `ListsView` keeps its public props/exports and presentational header/sections/actions composition unchanged.
- Tests: new `useListsView.test.tsx` with 5 cases; existing useListsViewData, useListsDrag, useListsSelection, useListsSelectable, ListsView, ListsViewReorder and screen/selection-flow suites stay integration gates. Gate: `npm run test:all` green (348 files / 2255 tests), harness baseline updated. Phone: verified Home tiles and Compras collection list rows, backed out and confirmed unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Photos screen hook

Status: done.

- Extracted `PhotosScreen` navigation/app/library/selection/search/interactions/view/delete-flow wiring, selection reconcile effect, `useSelectSearchHeader` call and card-render callback into `usePhotosScreen`; `PhotosScreen` keeps the loading guard, header, select-all row, FlatList, selection bar and modals render unchanged.
- Tests: new `usePhotosScreen.test.tsx` with 5 cases; existing PhotosScreen, PhotosScreen.selection, photo hook and photo component suites stay integration gates. Gate: `npm run test:all` green (349 files / 2260 tests), harness baseline updated. Phone: opened Fotos and verified the Compras collection card, list groups and missing-photo labels, backed out and confirmed unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail screen hook

Status: done.

- Extracted `ListDetailScreen` route/app/vault/actions/items/store/merge/item-controls/lock-submit wiring, header JSX and body/modal prop assembly into `useListDetailScreen`, returning notFound/locked/loading/ready states; `ListDetailScreen` keeps the exact not-found, lock-gate, loading and body/modals render branches unchanged.
- Tests: new `useListDetailScreen.test.tsx` with 5 cases; existing ListDetailScreen, ListDetailBody, ListDetailHeader, ListDetailModals, prop-builder, item-control and lock-modal suites stay integration gates. Gate: `npm run test:all` green (350 files / 2265 tests), harness baseline updated. Phone: opened Deuda list detail and verified header/progress/toolbar render, backed out and confirmed unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail search selection hook

Status: done.

- Extracted search/selection wiring (`useScreenSearch`, `useSelectMode`, `useSelectSearchHeader`, existing-name normalization and query filtering) from `useListDetailItemControls` into `useListDetailSearchSelection`; controls keeps drag/sort/scroll/clipboard/edit/batch/progress/render wiring and public return shape unchanged.
- Tests: new `useListDetailSearchSelection.test.tsx` with 5 cases; existing useListDetailItemControls, useListDetailScreen, ListDetailScreen, ListDetailBody, ListDetailItemRow and ListDetailModals suites stay integration gates. Gate: `npm run test:all` green (351 files / 2270 tests), harness baseline updated. Phone: opened Deuda list detail and verified header/progress/toolbar render, backed out and confirmed unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Photo library build module

Status: done.

- Split the photo-library construction pipeline (`dataUriBytes`, `itemTotals`, `photoEntry`, owner collection, grouping, summary and `buildPhotoLibrary`) from `utils/photoLibrary.ts` into `utils/photoLibraryBuild.ts`; `photoLibrary.ts` keeps public types and `backupPercent` and re-exports the moved functions for existing imports.
- Tests: new `photoLibraryBuild.test.ts` with 5 cases; existing photoLibrary, photoLibraryView, usePhotoLibrary and PhotosScreen suites stay integration gates. Gate: `npm run test:all` green (352 files / 2275 tests), harness baseline updated. Phone: opened Fotos and verified the Compras collection card, list groups and missing-photo labels, backed out and confirmed unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Amount format module

Status: done.

- Split amount parsing/formatting helpers (`AmountFormatOptions`, list format resolution, separators, `clampAmountMinor`, `sanitizeAmountText`, `parseAmountInput`, `formatMinor`/`formatAmount`/`formatAmountCode`, `toDisplayAmount`, `formatAmountInput`, `formatPercent2`) from `utils/numeric.ts` into `utils/amountFormat.ts`; `numeric.ts` keeps clamps/line totals/sums/progress helpers and re-exports the moved API.
- Tests: new `amountFormat.test.ts` with 5 cases; existing numeric, quantityInput, useAmountInput, useItemDraft, amount-field, line-total and ListDetailScreen suites stay integration gates. Gate: `npm run test:all` green (353 files / 2280 tests), harness baseline updated. Phone: opened Deuda list detail and verified the formatted `380,26 €` values and `100,00 %` progress, backed out and confirmed unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail item ordering hook

Status: done.

- Extracted drag/sort ordering, scroll ref/reveal handlers and progress wiring from `useListDetailItemControls` into `useListDetailItemOrdering`; controls keeps search/selection, clipboard, merge, editing, batch, `handleAdded`, `renderItem` and `noResults` with the same public return keys.
- Tests: new `useListDetailItemOrdering.test.tsx` with 5 cases; existing useListDetailItemControls, useListDetailSearchSelection, useListDetailScreen, ListDetailScreen, ListDetailBody, ListDetailItemRow and ListDetailModals suites stay integration gates. Gate: `npm run test:all` green (354 files / 2285 tests), harness baseline updated. Phone: opened Deuda list detail and verified header/progress/toolbar render, backed out and confirmed unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Photo storage module

Status: done.

- Split stored-file helpers (`itemPhotoFileName`, `appPhotoUri`, `StoredPhotoFile`, stored listing/read/write/exists, `isAppPhotoUri`, `deleteItemPhotos`) from `utils/itemPhotos.ts` into `utils/photoStorage.ts`; `itemPhotos.ts` keeps parse/serialize and `savePickedPhoto` with compatibility re-exports for existing imports.
- Tests: new `photoStorage.test.ts` with 5 cases; existing itemPhotos, useItemPhotos, usePhotoPicker, photoLibraryBuild, backup, usePhotoLibrary and PhotosScreen suites stay integration gates. Gate: `npm run test:all` green (355 files / 2290 tests), harness baseline updated. Phone: opened Fotos and verified the Compras collection card, list groups and missing-photo labels, backed out and confirmed unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Calculator expression module

Status: done.

- Split the expression engine (`CALC_OPERATOR_CHARS`, `isCalcOperator`, `currentOperand`, tokenizer/precedence/evaluator, `roundTo2`, `evaluate`, `CalcResult`) from `utils/calculator.ts` into `utils/calcExpression.ts`; `calculator.ts` keeps amount/display helpers and re-exports the expression API so existing imports stay unchanged.
- Tests: new `calcExpression.test.ts` with 5 cases; existing calculator, calculatorInput, calculatorKeys, useCalculatorInput and CalculatorModal suites stay integration gates. Gate: `npm run test:all` green (356 files / 2295 tests), harness baseline updated. Phone: opened Deuda item form calculator, evaluated 2+3×4 = 14, cancelled without saving and confirmed unchanged data at OS 1.0.

Spec: (refactor, no requirement changes).

## Text scale module

Status: done.

- Split text scaling helpers (`scaleFontSize`, `effectiveTextScale`, `isStackedTextScale`, `usesStackedLayout`, `scaledControlHeight` and typography constants) from `utils/formatters.ts` into `utils/textScale.ts`; `formatters.ts` keeps date/backup formatting and re-exports the text-scale API so existing imports stay unchanged.
- Tests: new `textScale.test.ts` with 5 cases; existing formatters, useFontSize, useStackedLayout, useNumericLayout and entityTile suites stay integration gates. Gate: `npm run test:all` green (357 files / 2300 tests), harness baseline updated. Phone: opened Ajustes → Personalización, confirmed layout controls render unchanged, backed out without changes and verified data unchanged at OS 1.0.

Spec: (refactor, no requirement changes).

## Repository position and item-copy helpers

Status: done.

- Split repository helpers from `database/repositories/shared.ts` into `positions.ts` (`nextPositionSql`, `nextPosition`, `reorderPositions`, `positionsPerContainer`, `reorderWithPin`, `RepoTable`) and `itemCopy.ts` (`ItemInsertInput`, `itemInsertValues`, `copyItemsInto`); `shared.ts` keeps query/row helpers and re-exports both modules so existing repository imports stay unchanged.
- Tests: new `positions.test.ts` and `itemCopy.test.ts` with 5 cases each; existing list/item/collection/vault repo, dbDrift, backup and upgrade suites stay integration gates. Gate: `npm run test:all` green (359 files / 2310 tests), harness baseline updated. Phone: opened Home and Deuda detail, confirmed tiles/counts/amounts/items render unchanged, backed out without writes at OS 1.0.

Spec: (refactor, no requirement changes).

## Drag zone handlers

Status: done.

- Split collection drag start and drop-zone/remove-zone handlers (`handleCollectionsDragStart`, `handleZoneEnter/Leave/Drop`, `handleRemoveZoneEnter/Leave/Drop`) from `hooks/useDragSessionHandlers.ts` into `hooks/useDragZoneHandlers.ts`; `useDragSessionHandlers` keeps list reorder/pin handlers, `runPendingMove` and the same returned handler surface for `useDragSession`.
- Tests: new `useDragZoneHandlers.test.ts` with 5 cases; existing useDragSessionHandlers, useDragSession, useListsSectionsLayout and useListsView suites stay integration gates. Gate: `npm run test:all` green (360 files / 2315 tests), harness baseline updated. Phone: opened Home and Deuda detail, confirmed tiles/counts/amounts/items render unchanged, backed out without drag mutation at OS 1.0.

Spec: (refactor, no requirement changes).

## Web persistence controller

Status: done.

- Split the web SQLite persistence lifecycle (`DatabaseStorage`, `PersistenceDb`, `onPersistenceError`, `SqlJsPersistence` with dirty flag, burst coalescing, flush sharing, single retry and one-warning-per-session error reporting) from `database/sqliteWeb.ts` into `database/sqliteWebPersistence.ts`; `SqlJsDatabase` keeps statement/transaction handling, delegates `requestPersist`/`flush`, and re-exports `onPersistenceError` and `DatabaseStorage` for existing imports.
- Tests: new `sqliteWebPersistence.test.ts` with 5 cases; existing sqliteWeb, transaction, access, sqliteMock-backed repo and backup suites stay integration gates. Gate: `npm run test:all` green (361 files / 2320 tests), harness baseline updated. Phone: opened Home and Deuda detail, confirmed tiles/counts/amounts/items render unchanged, backed out without writes at OS 1.0.

Spec: (refactor, no requirement changes).

## Collection tile renderer

Status: done.

- Split collection press routing, collection index map, accessible move actions and `renderCollection` from `hooks/useListsSectionTiles.tsx` into `hooks/useCollectionTileRenderer.tsx`; `useListsSectionTiles` keeps list tile routing/pin-zone hint/renderer, same options and `{ renderItem, renderCollection }` return, composing the collection renderer hook.
- Tests: new `useCollectionTileRenderer.test.tsx` with 5 cases; existing useListsSectionTiles, useListsSectionsLayout and useListsView suites stay integration gates. Gate: `npm run test:all` green (362 files / 2325 tests), harness baseline updated. Phone: opened Home and Deuda detail, confirmed tiles/counts/amounts/items render unchanged, backed out without writes at OS 1.0.

Spec: (refactor, no requirement changes).

## Quantity stepper input hook

Status: done.

- Extract the quantity input state machine (text state, focus retention, external value sync, digit sanitization, clamped apply and blur/submit normalization) from `components/QuantityStepper.tsx` into `hooks/useQuantityStepperInput.ts`; the component keeps layout, metrics, bounds-disabled buttons and styling as a thin render shell.
- Tests: new `useQuantityStepperInput.test.ts` with 5 cases; existing QuantityStepper, QuantityStepperValue, QuantityStepperButton and ItemFormQuantityField suites stay integration gates. Gate: `npm run test:all` green (363 files / 2330 tests), harness baseline updated. Phone: opened Deuda add bar, confirmed Cantidad -/1/Cantidad +, tapped + then - back to 1 without saving and verified data unchanged at OS 1.0.

Spec: (refactor, no requirement changes).

## Option picker state and search field

Status: done.

- Split the option picker draft/search state (`temp`, `query`, reset-on-open, filtered options, `selectOption`, `confirm`) into `hooks/useOptionPickerState.ts` and the search input UI into `components/settings/OptionPickerSearchField.tsx`; `components/settings/OptionPickerModal.tsx` is now a thin composition shell keeping the same props, defaults and modal behavior.
- Tests: new `useOptionPickerState.test.ts` and `OptionPickerSearchField.test.tsx` with 5 cases each; existing NumericFormatPicker, RegionalScreen and ListDetailModals suites stay integration gates. Gate: `npm run test:all` green (365 files / 2340 tests), harness baseline updated. Phone: opened Ajustes > Regional > Divisa picker, verified search field + options and typed `eur` to filter to Euro, cancelled without selecting and confirmed data unchanged at OS 1.0.

Spec: (refactor, no requirement changes).

## Missing photos actions and color picker state

Status: done.

- Split the missing-photos filter/remove buttons and their styles from `components/photos/MissingPhotosCard.tsx` into `components/photos/MissingPhotosActions.tsx`; the card keeps its header/message and renders the actions component.
- Split the color picker draft/reset/confirm state from `components/ColorPickerModal.tsx` into `hooks/useColorPickerState.ts`; the modal keeps the shell, header, picker and footer wiring.
- Tests: new `MissingPhotosActions.test.tsx` and `useColorPickerState.test.ts` with 5 cases each; existing PhotosHeader, PhotosScreen, ColorPickerModal and EntityAppearanceFields suites stay integration gates. Gate: `npm run test:all` green (367 files / 2350 tests), harness baseline updated. Phone: opened Fotos, toggled the missing-photos filter on/off and restored it; opened Deuda > Editar lista > Más colores, verified the color picker modal and cancelled without selecting; data unchanged at OS 1.0.

Spec: (refactor, no requirement changes).

## Lists section props and photo rewrite helper

Status: done.

- Extract pure section/remove-target prop builders (`buildCollectionsSectionProps`, `buildListsSectionProps`, `buildRemoveTargetProps`) from `hooks/useListsSectionsLayout.ts` into `hooks/listsSectionProps.ts`, preserving grid/list keys, columns, gaps and callback forwarding.
- Extract the transactional picture rewrite helper (`rewriteItemPictures`, `ItemPicturesRow`, `PictureRewrite`) from `database/repositories/itemPhotoRepo.ts` into `database/repositories/photoRewrite.ts`; the repository keeps its four public photo operations unchanged.
- Tests: new `listsSectionProps.test.ts` and `photoRewrite.test.ts` with 5 cases each; existing useListsSectionsLayout, useListsView, itemPhotoRepo, itemRepo and backup/photo suites stay integration gates. Gate: `npm run test:all` green (369 files / 2360 tests), harness baseline updated. Phone: opened Home and Fotos, confirmed collection/list sections, counts, photo summary, missing card and buttons render unchanged, backed out at OS 1.0.

Spec: (refactor, no requirement changes).

## Item action hooks and vault acknowledge row

Status: done.

- Split `hooks/useItemStore.ts` action paths into `hooks/useRepoItemActions.ts` (repo-backed add/update/remove/removeMany/toggle/setAllChecked/deleteCompleted/reorder with strict vs safe error handling) and `hooks/useVaultItemActions.ts` (vault-backed mutations); `useItemStore` keeps `ItemDraft`/`ItemUpdate` exports, item selection memo and returns the same API by composing the matching action set.
- Extract the unrecoverable-warning checkbox row and its styles from `components/LockListFields.tsx` into `components/VaultAcknowledgeRow.tsx`; `LockListFields` keeps the passphrase fields and error rendering.
- Tests: new `useRepoItemActions.test.ts`, `useVaultItemActions.test.ts` and `VaultAcknowledgeRow.test.tsx` with 5 cases each; existing useItemStore, useListDetailScreen, LockListFields and LockListModal suites stay integration gates. Gate: `npm run test:all` green (372 files / 2375 tests), harness baseline updated. Phone: opened Deuda detail and confirmed items/counts/amounts render; the lock action shows the photos-block modal on this photo-bearing list and was cancelled without locking; data unchanged at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail body sections and vault payload helpers

Status: done.

- Extract the five pure body prop-group builders (`buildSearchBarProps`, `buildStickyHeaderProps`, `buildSelectAllProps`, `buildItemListProps`, `buildBottomBarProps`) from `hooks/listDetailBodyProps.ts` into `hooks/listDetailBodySections.ts`; `buildListDetailBodyProps` composes them with the same visibility, sort, padding and mapping rules.
- Extract vault payload helpers (`VaultItemRecord`, `UnlockedItems`, `serializeVaultItems`, `deserializeVaultItems`, `sealedVaultOf`) from `database/repositories/vaultRepo.ts` into `database/repositories/vaultPayload.ts`; `vaultRepo` re-exports the types and keeps all repository methods unchanged.
- Tests: new `listDetailBodySections.test.ts` and `vaultPayload.test.ts` with 5 cases each; existing listDetailBodyProps, useListDetailScreen, vaultRepo, vaultItems and backup/upgrade suites stay integration gates. Gate: `npm run test:all` green (374 files / 2385 tests), harness baseline updated. Phone: opened Deuda detail, confirmed header/counts/amounts/items/batch controls render unchanged, opened and closed the header search bar without typing, backed out at OS 1.0.

Spec: (refactor, no requirement changes).

## Four presentational component splits

Status: done.

- Split web flag renderers from `components/settings/FlagIcon.web.tsx` into `components/settings/flagRenderers.tsx` (`renderFlag`), leaving `FlagIcon.web.tsx` as a thin wrapper.
- Split the modal footer row/danger/actions layout and styles from `components/ModalFooter.tsx` into `components/ModalFooterLayout.tsx`; `ModalFooter` keeps state resolution and actions wiring.
- Split the exported `pickerStyles` block from `components/PickerRow.tsx` into `components/pickerRowStyles.ts` with a compatibility re-export from `PickerRow`.
- Split the variant-configured selection button from `components/SelectionBarActions.tsx` into `components/SelectionBarActionButton.tsx`; `SelectionBarActions` keeps row layout and button ordering.
- Tests: new `flagRenderers.test.tsx`, `ModalFooterLayout.test.tsx`, `pickerRowStyles.test.ts` and `SelectionBarActionButton.test.tsx` with 5 cases each; existing ModalFooter, PickerRow, SelectionBarActions and picker/regional suites stay integration gates. Gate: `npm run test:all` green (378 files / 2405 tests), harness baseline updated. Phone: opened Ajustes > Regional > Divisa picker and cancelled without selecting; entered Deuda select mode, confirmed selection actions and exited without deleting; data unchanged at OS 1.0. `FlagIcon.web` is web-only (not checkable on phone; covered by renderer tests).

Spec: (refactor, no requirement changes).

## Component test ID constants

Status: done.

- Add `constants/testIds.ts` with grouped `APP_TEST_IDS`, `MODAL_TEST_IDS`, `CALCULATOR_TEST_IDS`, `DETAIL_TEST_IDS`, `ITEM_FORM_TEST_IDS`, `SELECTION_TEST_IDS` and `TILE_TEST_IDS`; replace the raw component `testID` literals across the ~36 components that used them (keeping `components/photos/testIds.ts` and test literals unchanged).
- Tests: new `testIds.test.ts` with 5 cases pinning every group, checking uniqueness/kebab-case and disjointness from photo IDs; all component and screen suites stay integration gates. Gate: `npm run test:all` green (379 files / 2410 tests), harness baseline updated. Phone: opened Deuda detail, entered and exited select mode without deleting; data unchanged at OS 1.0.

Spec: (refactor, no requirement changes).

## Settings config key constants

Status: done.

- Add `LAYOUT_CONFIG_KEYS`, `OPTIONAL_FIELD_FLAG_KEYS`, `OPTIONAL_FIELD_GROUPS` and derived key types (`LayoutConfigKey`, `ListsScreenLayoutKey`, `OptionalFieldFlagKey`, `OptionalFieldFlagKeys`) to `database/configDefaults.ts` with `satisfies` guards against `Config`.
- Use the constants in `SettingsLayoutRow`, `OptionalFieldsGroup`, `PersonalizationScreen`, `HomeScreen`, `CollectionsScreen`, `ListsScreen`, `ListsScreenBase` and `CollectionDetailScreen`; compatibility type re-exports keep existing imports working.
- Tests: new `configKeys.test.ts` with 5 cases; existing SettingsLayoutRow, OptionalFieldsGroup, PersonalizationScreen, Home/Collections/Lists/CollectionDetail and config/backup suites stay integration gates. Gate: `npm run test:all` green (380 files / 2415 tests), harness baseline updated. Phone: verified Home tiles and Ajustes > Personalizacion layout rows/cards render unchanged, backed out without toggling at OS 1.0.

Spec: (refactor, no requirement changes).

## Shared numeric fields layout

Status: done.

- Export `ItemNumericDraft` from `hooks/useItemDraft.ts` and add `components/NumericFieldsLayout.tsx` to share the inline/stacked/wide arrangement and metrics between the add composer and edit modal numeric field groups.
- Slim `AddItemNumericFields.tsx` and `ItemFormNumericFields.tsx` to build their own field slots and delegate layout to `NumericFieldsLayout`, keeping the same testIDs, gaps, margins, alignment and callbacks.
- Tests: new `NumericFieldsLayout.test.tsx` with 5 cases; existing AddItemNumericFields, ItemFormNumericFields, AddItemBar and ItemFormFields suites stay exact-layout integration gates. Gate: `npm run test:all` green (381 files / 2420 tests), harness baseline updated. Phone: opened Deuda add bar and an item edit modal, confirmed numeric fields render and cancelled without saving; data unchanged at OS 1.0.

Spec: (refactor, no requirement changes).

## Photo owner row and owners metrics

Status: done.

- Extract the owner list/item row from `components/photos/PhotoOwnersSheet.tsx` into `components/photos/PhotoOwnerRow.tsx`; the sheet keeps the modal shell, scroll list and close button.
- Add `PHOTO_CARD_METRICS.owners` (list margin, row/text gaps, close spacing) and use it in both the row and sheet styles instead of hardcoded numbers.
- Tests: new `PhotoOwnerRow.test.tsx` with 5 cases; existing PhotoOwnersSheet and PhotosScreenModals suites stay integration gates. Gate: `npm run test:all` green (382 files / 2425 tests), harness baseline updated. Phone: opened Fotos, confirmed summary, missing card and list groups render unchanged; the owners-sheet trigger is not reachable on current single-owner data, so that path is covered by tests; data unchanged at OS 1.0.

Spec: (refactor, no requirement changes).

## Stepper metrics, error fallback and domain literals

Status: done.

- Share `QUANTITY_STEPPER_METRICS` between `QuantityStepper` and `QuantityStepperButton`, add `SELECTION_BAR_TOP_MARGIN`, and use `MODAL_PADDING.default` in `CollectionDeleteModal`.
- Extract `ErrorFallback.tsx` from `ErrorBoundary.tsx`; move `EntityTile` shell/accent geometry into `tileStyles.ts`.
- Add `constants/domainErrors.ts` for domain error messages; add `MODAL_TONES`, `MODAL_FOOTER_VARIANTS` and `SELECTION_ACTION_VARIANTS` constants and use them in modal/selection components; use `ENTITY_KINDS` in photo section headers and reuse `ICONS` in `LIST_ICONS`.
- Tests: new `ErrorFallback.test.tsx` and `domainErrors.test.ts` with 5 cases each; existing stepper, selection, modal, error boundary, entity tile, photo, repo, vault and backup suites stay integration gates. Gate: `npm run test:all` green (384 files / 2435 tests), harness baseline updated. Phone: verified Home tiles, Deuda add-bar stepper + select-mode actions (cancelled) and Fotos headers/cards; data unchanged at OS 1.0.

Spec: (refactor, no requirement changes).

## List detail header builder and final UI tokens

Status: done.

- Export the five `listDetailBodySections` option types and compose `buildListDetailBodyProps` options from their intersection plus `keyboardHeight`, removing the duplicated option declarations.
- Add `hooks/listDetailHeaderProps.ts` (`buildListDetailHeaderProps`) and `ListDetailHeaderProps`; `useListDetailScreen` renders the header through the builder, wrapping copy names/notes callbacks.
- Add `SPACING` tokens (re-exported from `componentStyles`) and adopt them in `ModalMessage`/`BatchActionButton`; add `MODAL_MESSAGE_TONES`, `ACTION_TONES`, modal footer role constants and `PHOTO_CARD_KEYS`, using them in the modal/action/photo components and utils.
- Tests: new `listDetailHeaderProps.test.ts` and `uiLiterals.test.ts` with 5 cases each; existing listDetailBodyProps, useListDetailScreen, modal/footer, action, photoBands and photo screen suites stay integration gates. Gate: `npm run test:all` green (386 files / 2445 tests), harness baseline updated. Phone: verified Home tiles, Deuda header/search/select actions (cancelled), Regional Divisa picker footer (cancelled) and Fotos headers/cards; data unchanged at OS 1.0.

Spec: (refactor, no requirement changes).

## Reveal new item after stale scroll metrics

Status: done.

- Fix `revealScrollTarget` so the scrollable range is at least the new row's bottom edge + gap; a lagging cached `contentHeight` can no longer clamp the reveal target back to the top.
- Clamp the cached offset in `useItemScroll` on layout/content-size changes so a native offset clamp after the keyboard closes cannot make the new row look already visible.
- Tests: `itemScroll.test.ts` updated for stale-content clamping plus a new below-viewport stale-content case; `useItemScroll.test.ts` adds a viewport-growth/stale-offset reveal regression (+2 tests, 386 files / 2447 tests). Spec: clarified feature 003 new-item reveal requirement for the first-time scrollable/keyboard-close case. Phone: recreated the 8-item threshold flow; adding Item 09 via keyboard Enter now reveals it at the bottom (previously hidden) and Item 10 via Añadir also reveals; temporary `TestScroll`/`RevealFix` lists deleted, original data unchanged at OS 1.0.

Spec: 003-list-detail-screen — new-item reveal also covers stale cached metrics when the row first makes the list scrollable or the keyboard closes during submit.

## Literal cleanup, keyboard event hook and anchor fix

Status: done.

- Replace raw copy-action strings in `useClipboardCopy` with `COPY_ACTIONS` and raw lock modes in `ListDetailLockModals` with `VAULT_MODES`.
- Add `MODAL_MESSAGE_SIZES`/`ModalMessageSize` in `constants/types.ts`, use them in `ModalMessage`/`LockListModal` and pin them in `uiLiterals.test.ts`.
- Extract `useKeyboardEventHeight(showEvent, hideEvent, enabled)` so `useKeyboardHeight` and `useKeyboardInset` share the listener/reset logic with unchanged public APIs; add `useKeyboardEventHeight.test.ts` (5 cases).
- Refresh `useItemScroll`'s bottom flag when the viewport grows (keyboard close/layout expansion), so a list that now fits or sits at the end re-anchors on the next keyboard open; add a close/grow/reopen regression in `useItemScroll.test.ts`.
- Guard the startup duplicate-photo dedupe in `AppContext` with an active flag so an unmount during the merge skips the follow-up refresh.
- Tests: 387 files / 2453 tests. Spec: feature 003 keyboard-anchor requirement now covers closing/reopening after viewport growth.
- Phone: release APK smoke on Deuda detail verified header/counts/items, keyboard open/close/reopen keeps the bottom row above the add bar, and both copy actions show feedback; no list data changed and OS font scale stayed 1.0.

Spec: 003-list-detail-screen - keyboard anchor also survives closing and reopening the keyboard after the viewport grows.

## Repository helpers and constants split

Status: done.

- Add `nameExists` in `database/repositories/shared.ts` and `deleteItemsWithPhotos`/`deleteListsWithPhotos` in `database/repositories/photoReferences.ts`; use them across the list, item and collection repositories without changing public APIs.
- Split `constants/types.ts` into `domainTokens.ts`, `uiTokens.ts`, `limits.ts` and `routes.ts` behind a compatibility barrel so existing imports stay unchanged.
- Tests: `repoHelpers.test.ts` (5 cases: nameExists case-insensitive/missing, edit exclusion + extra conditions, deleteItemsWithPhotos picture return, composite condition/empty, deleteListsWithPhotos nested pictures/empty ids); baseline 388 files / 2458 tests.
- Phone: release APK smoke verified Home counts, Deuda detail header/items/add bar and Fotos summary unchanged; no data written and OS font scale stayed 1.0.

Spec: (refactor, no requirement changes).

## Cache, drag, import and submit edge-case fixes

Status: done.

- Give `useItemCache` a monotonic fetch sequence so a fetch started after `clearListItemsCache` cannot be overwritten by an older in-flight read; add a post-clear refetch race regression.
- Keep `useDragOrder`'s optimistic order until the reorder callback settles, then drop it so a failed reorder/refresh restores the stored order instead of sticking; thread the promise through list detail, lists drag and collection reorder; add failed-refresh regressions.
- Cancel the web backup picker's focus timer on file change and remove its listener so a slow `FileReader` is not treated as a cancel; add a slow-read regression.
- Make `useItemPhotos.finalizePhotos` log cleanup failures instead of rejecting after a successful insert/update; add a regression.
- Add same-tick ref guards to `useEntityForm`, `useItemFormModal`, `useLockListForm` and `useMergeFlow`; add direct 5-case `useMergeFlow.test.ts` plus same-tick regressions.
- Tests: 389 files / 2470 tests. Phone: release APK smoke verified Home counts and Deuda detail/edit-modal open+cancel unchanged; no data written at OS font scale 1.0.

Spec: (bugfixes, no requirement changes).

## Literal tokens and shared flag shapes

Status: done.

- Add `CALC_KEY_BG_TONES`/`CALC_KEY_FG_TONES`, `VAULT_ACTION_VARIANTS` and `PHOTO_BACKUP_TONES` to `constants/uiTokens.ts` and `LISTS_DELETE_INTENTS` to `utils/listsSelection.ts`; adopt them across calculator, vault, photo summary, list selection and modal components (plus `MODAL_TONES` in the remaining `iconTone` defaults and `DATA_URI_PREFIX` in `photoLibraryBuild`).
- Extract shared `SenyeraFlag`/`GalicianFlag`/`BasqueFlag` into `components/settings/flagShapes.tsx` used by native `FlagIcon` and web `flagRenderers`, removing duplicated SVG drawings.
- Tests: `flagShapes.test.tsx` (5 cases) and `uiLiterals.test.ts` token pinning; baseline 390 files / 2476 tests.
- Phone: release APK smoke verified Regional language flags/picker and Deuda More actions modal unchanged; no data written at OS font scale 1.0.

Spec: (refactor, no requirement changes).

## Final robustness cleanup

Status: done.

- Guard `useVaultPersistence` unlock/changePassphrase against relock races, serialize passphrase rotation on the write queue and resolve the sealing passphrase when queued saves run; add relock/rotation regressions.
- Refresh `useCollectionDeleteFlow` after a partial delete failure once collections were removed; add regression.
- Add same-tick busy guards to `useBackupImport`, `useDataActions` (shared busy ref) and `usePhotoDeleteFlow`; add `useDataActions.test.ts` (5 cases) and regressions.
- Reschedule `SqlJsPersistence` flushes when a write lands in the drain/finally window and make `flush()` await it; add regression.
- Add a reveal token to `useRowReveal` so newer reveals supersede in-flight measurement; add regression; refresh the `useItemScroll` resize comment.
- Add `updateWithTimestamp` repo helper for list/item/collection updates and move `resetToMergedList` into `utils/listDetailState.ts`; extend `repoHelpers.test.ts` and `listDetailState.test.ts`.
- Tests: 391 files / 2492 tests. Phone: release APK smoke verified Home counts, Deuda detail and Settings Data delete-all confirm open+cancel unchanged; no data written at OS font scale 1.0.

Spec: (bugfixes and refactors, no requirement changes).

## Load sequencing, vault rotation and delete guards

Status: done.

- Sequence `AppContext` initial/refresh loads so only the newest result applies data (unmount bumps the sequence); add stale initial/refresh race regressions.
- Track vault passphrase version so a queued save after rotation+relock is skipped instead of sealing with the stale passphrase; ignore wrong-passphrase rejections after relock; add regressions.
- Add busy state to list deletion and pass it to the delete-list `ConfirmModal`; guard `deleteList`/`moveListTo`; add direct 5-case `useListDetailActions.test.ts`.
- Add same-tick ref guards to `useSelectMode`, `useCollectionDeleteFlow`, `useBatchItemActions`, `useItemEditing`, `useListsSelection` and `useBackupExport`; add direct 5-case `useBatchItemActions.test.ts`/`useBackupExport.test.ts` and regressions.
- Invalidate `usePhotoLibrary` loads on unmount; add late-load regression.
- Tests: 394 files / 2516 tests. Phone: release APK smoke verified Home counts, Deuda delete-list confirm open+cancel and Settings Data delete-all confirm open+cancel unchanged; no data written at OS font scale 1.0.

Spec: (bugfixes, no requirement changes).

## Vault unlock same-tick guard

Status: done.

- Guard `VaultUnlockView.run` with a running ref so same-tick Unlock/Remove lock taps cannot start two PBKDF2/unseal operations before the busy state disables the buttons; add a component regression.
- Tests: 394 files / 2517 tests. Phone: release APK smoke verified Home counts and Deuda detail unchanged; no data written at OS font scale 1.0.

Spec: (bugfix, no requirement changes).

## Phone battery fixture and tooling test

Status: done.

- Add deterministic `ListlyApp/scripts/generate-phone-fixture.mjs` and committed `ListlyApp/scripts/fixtures/phone-battery.json` (format 2, schema 11): 4 collections (pinned/empty/long), 8 lists (standard/numeric, pinned, per-list override and inherit-global, lock-ready, empty/full/partial/0% states), 29 items (notes, long name/multiline note, max amount/quantity) and 4 photo files (3 canonical hashes + legacy duplicate) plus 1 missing reference. Canonical names hash the stored base64 string like the app (`platformCrypto.sha256Hex`, spec 043).
- Add `tests/tooling/phoneBatteryFixture.test.ts` (5 cases): `parseBackup` validity, ids/FKs/container positions, canonical photo hashes + shared/legacy/missing references, generator byte-for-byte drift guard and progress/formatting/long-content coverage.
- Add `docs/phone-testing.md` battery checklist and run log, harness baseline (395 files / 2523 tests) and run-table entry.
- Fix searchable picker rows needing a second tap while the keyboard is open: `PickerModal` now uses `keyboardShouldPersistTaps="handled"`; add a `PickerModal.test.tsx` regression.
- Phone battery (release APK on `R5CX303MYNH`): full pass over upgrade/fresh reset, fixture import, every screen and flow (Home/Lists/Collections/Collection detail, standard/numeric lists, search/sort/select-all/batch/drag/pin/copy/duplicate/merge, Photos library/shared owners/missing/viewer/selection, lock/unlock/wrong passphrase/change/remove/background relock, create/edit forms + custom color picker, gallery + camera, all Settings screens, Large text + OS 2.0 layouts, export/factory-reset/import round-trip with vault + photos, Delete all lists, restart persistence); original backup restored, test files removed, OS font scale `1.0`.

Spec: (test tooling and bugfixes, no requirement changes).

## Picker select state and no-results

Status: done.

- Option pickers confirm only a changed visible draft: `useOptionPickerState` returns `canConfirm` (`temp !== selected` and the draft is in `visibleOptions`) and `confirm()` no-ops otherwise; `OptionPickerModal` passes `confirmDisabled={!canConfirm}` to `ModalFooter`. Returning to the original option, a search with no matches, or a search that hides the draft disables Select; Cancel always remains available.
- Add `OptionPickerEmptyState`: compact centered inline no-results state using the picker's own icon, localized message and searchable-only hint (`picker_no_results` / `picker_no_results_hint` added to all 9 language packs via the i18n script); no `flex: 1` so it fits the keyboard-shrunk modal.
- Keep the picker search field fixed below the header: `PickerModal` gains an optional `top` slot rendered outside the `ScrollView` (`marginTop: 12`; scroll top margin drops to 0 because the search field keeps its 8px bottom margin); `OptionPickerModal` passes the search field there so only options/empty state scroll.
- Scroll the selected option into view when opening an option picker: `utils/pickerScroll.ts` computes a centered, content-clamped offset only when the selected row is outside the viewport; `OptionPickerModal` measures the selected row (`onLayout`), scroll viewport and content height via `PickerModal`'s optional scroll ref/layout/content-size props and calls `scrollTo({ y, animated: false })` once per open.
- Reset `useOptionPickerState` synchronously on open/selected change (render-time state adjustment, no passive effect) so reopening after a search renders the full list with an empty query; `OptionPickerModal` drops the query ref workaround and ignores undersized/stale content heights until the selected row fits inside the measured content, so search + cancel + reopen still scrolls to the selected option.
- Tests: `useOptionPickerState` canConfirm/no-match/hidden-draft/confirm-no-op cases, new `OptionPickerEmptyState.test.tsx` (5 cases), `NumericFormatPicker` disabled/back/empty-state/icon/hint cases and search-outside-scroll check, `RegionalScreen` currency/language disabled + no-results cases, `PickerModal` fixed-top regression, `OptionPickerOptionRow` onLayout forwarding, new `pickerScroll.test.ts` (5 cases), new `OptionPickerModal.test.tsx` (7 scroll-to-selected cases incl. filtered reopen and stale content height), and sort/per-list picker assertions. Baseline 398 files / 2549 tests.
- Phone smoke (release APK on `R5CX303MYNH`): verified currency/language/sort pickers disabled initial, enabled on change, disabled on return, no-results icon/message/hint and disabled Select, the search field stays fixed while scrolling the currency list, and reopening with an offscreen selected currency (`Riyal saudí`) scrolled it into view — including after searching (`Euro`) and cancelling, which reopens scrolled to the selected row with the search cleared; restored currency to Euro, cancelled without data writes; original data unchanged at OS font scale 1.0.
- Web 375 check: verified currency, language, separator and per-list currency pickers disabled initial/enabled on change/disabled on return, the no-results icon/message/hint with disabled Select, the search field staying at the same position outside the scrollable list after scrolling it (300px), and reopening with a bottom selected currency scrolling it into view while a top currency opens at scrollTop 0; search + cancel + reopen also re-scrolls to the bottom selection with an empty search; no console errors.

Spec: spec/constitution/4-design-system.md.

## Selected option scroll hook

Status: done.

- Extracted the selected-row measurement, viewport/content tracking and once-per-open scroll effect from `OptionPickerModal` into `hooks/useSelectedOptionScroll.ts` (`scrollRef`, `onSelectedRowLayout`, `onScrollLayout`, `onContentSizeChange`); `OptionPickerModal` keeps the same props, modal shell, search slot, empty state and footer and only wires the hook handlers.
- Preserve the stale-content-height guard, centered/clamped instant scroll and close/reopen reset; `PickerModal`, `PickerRow`, `OptionPickerOptionRow`, `utils/pickerScroll.ts` and i18n stay unchanged.
- Tests: new `useSelectedOptionScroll.test.ts` (5 cases: offscreen open scroll, visible/consumed no-op, stale content height wait, close/reopen reset, missing row layout skip); existing `OptionPickerModal.test.tsx` (7 cases), `PickerModal`, `pickerScroll`, `NumericFormatPicker`, `RegionalScreen` and `ListDetailModals` suites stay integration gates. Gate: `npm run test:all` green (399 files / 2554 tests), harness baseline updated.
- Phone smoke (release APK on `R5CX303MYNH`): currency picker opened with current `Yuan chino` scrolled into view; selected `Riyal saudí`, reopened scrolled to it; searched `Euro` + cancelled and reopened still scrolled to `Riyal saudí` with cleared search; restored `Yuan chino`; Home counts unchanged (`Compras` 76/79, `Viajes` 9/10) and app force-stopped at OS font scale 1.0 with no ReactNativeJS/AndroidRuntime errors.
- Web 375 check: selected `Saudi Riyal`, reopened at max scroll with the row visible and search fixed; search no-match and filtered match + cancel + reopen both re-scrolled to the selected row with empty search and disabled Select; restored `Euro`; no console errors.

Spec: (refactor, no requirement changes).

## List reveal stability, item uniqueness and DB serialization

Status: done.

- Harden the just-added row reveal: `useRowReveal` rejects zero-height/negative row measurements, measures relative to the content view via `measureLayout` when available (or validates paired page measurements by re-measuring the content view around the row), waits for row top/height and scroll metrics to stay stable for 4 frames, resets stability when metrics move, and drops an unstable reveal on timeout instead of scrolling with a stale value; `useItemScroll` cancels/skips the keyboard-open anchor while a reveal is pending, and `ListDetailItemRow` keeps its row ref callback stable across rerenders.
- Enforce item-name uniqueness at the write boundary: `itemRepo.create`/`update` check case-insensitively within the list inside the write transaction and throw `DuplicateItemNameError`; `useVaultSession` add/update enforce the same invariant for locked lists; `useAddItemSubmit`/`useItemFormModal` map duplicates to the inline `item_name_duplicate` error without a generic toast; `useAddItemSubmit` resets/reports the row after a successful insert even if post-insert cleanup fails and blocks a rapid resubmit until the draft changes.
- Backport Expo PR #49807 into `patches/expo-modules-core+57.0.26.patch` (async functions retain shared-object argument JS objects until conversion completes) and serialize all database reads/writes through `runSerialized` as a second defence against the Android `NativeDatabase.prepareAsync ... shared object was already released` race.
- Tests: `useRowReveal.test.ts` (zero-height transient wait, paired-measure drift retry, metrics settle wait, measureLayout path, timeout no-scroll), `useItemScroll.test.ts` (pending reveal skips keyboard anchor), `itemScroll.test.ts` (`isValidRevealMeasurement`), `ListDetailItemRow.test.tsx` (stable ref callback), `itemRepo.test.ts` (case-insensitive create/update uniqueness), `useVaultSession.test.ts` (duplicate add/update rejection), `useAddItemSubmit.test.ts` (inline duplicate/no toast, post-insert cleanup reset, rapid resubmit guard), `useItemFormModal.test.ts` (duplicate save inline), `transaction.test.ts` (read/write serialization), `domainErrors.test.ts` and copy test fixture updates. Baseline 399 files / 2574 tests; gate `npm run test:all` green.
- Phone smoke (release APK on `R5CX303MYNH`): created a temporary standard list, added 12 items using keyboard Done, hide-keyboard + Add and rapid keyboard toggles; every new item appeared at the bottom with no jump to the top; typing an existing name (`A1`) showed the inline duplicate error with count unchanged and no toast; logcat had no `NativeDatabase` rejections; deleted the temporary list, Home counts unchanged (`Compras` 76/79, `Viajes` 9/10, `Test` 0/16), app force-stopped at OS font scale 1.0.
- Web 375 check: created a temporary list, added 8 items via Enter; the last row scrolled into view (`scrollTop` 66 = max); typing duplicate `A1` showed the inline duplicate error, kept count `0/8` and left one `A1` row; deleted the temporary list; no console errors.

Spec: spec/features/003-list-detail-screen/1-spec.md, spec/features/002-db-design/1-spec.md.

## List reveal helper extraction

Status: done.

- Moved the generic frame scheduler (`FrameHandle`, `requestFrame`, `cancelFrame`, 16ms node fallback) out of `hooks/useRowReveal.ts` into `utils/frame.ts`; `useRowReveal` and `useItemScroll` now import it directly.
- Extracted the row measurement and stability checks from `useRowReveal` into `utils/itemScroll.ts` (`measureRevealRow` for the `measureLayout`/validated paired-measure paths and `sameRevealMeasurement` for row/metrics tolerance), leaving the hook responsible for refs, timers, retries, timeout and scrolling; `RevealMetrics` stays re-exported from the hook.
- Simplified `useAddItemSubmit` with one outer `try/finally` for `addingRef`/`adding` cleanup while preserving insert, duplicate, post-insert cleanup and rapid-resubmit behavior.
- Deduplicated the case-insensitive item-name check in `itemRepo.create`/`update` through a local `assertUniqueItemName` helper.
- Tests: new `frame.test.ts` (5 cases) and extended `itemScroll.test.ts` (5 direct `measureRevealRow`/`sameRevealMeasurement` cases); existing `useRowReveal`, `useItemScroll`, `useAddItemSubmit` and `itemRepo` suites stay integration gates. Gate: `npm run test:all` green (400 files / 2584 tests), harness baseline updated.
- Phone smoke (release APK on `R5CX303MYNH`): opened Home and Deuda list detail, verified rows/add composer rendered, cancelled without writing; app force-stopped at OS font scale 1.0, no data changed.

Spec: (refactor, no requirement changes).

## Remove lock confirmation

Status: done.

- `VaultUnlockView` opens `ConfirmModal` (warning icon `lock-open-outline`, title `list_remove_lock_confirm`, message `list_remove_lock_message`) when *Remove lock* is pressed with a non-empty passphrase; Cancel closes it and keeps the lock screen/passphrase, Confirm closes it and runs the existing `onRemoveLock(passphrase)` path with the same busy/same-tick guard. Unlock stays immediate; wrong passphrases still show the inline error after confirming.
- Added `list_remove_lock_confirm` and `list_remove_lock_message` to all nine language packs via the i18n script.
- Tests: `VaultUnlockView.test.tsx` now covers the confirmation opening without invoking the callback, Cancel preserving the passphrase and not removing, Confirm forwarding once, empty-passphrase disabled state, same-tick unlock/remove guard and wrong-passphrase error; `ListDetailScreen.test.tsx` confirms the modal in the wrong-passphrase removal flow. Gate: `npm run test:all` green (400 files / 2586 tests), harness baseline updated.
- Web 375 check: created/locked a temporary list, Remove lock showed the warning confirmation, Cancel kept the lock screen and passphrase, Confirm removed the lock and restored the normal list; deleted the temporary list; no console errors.
- Phone smoke (release APK on `R5CX303MYNH`): locked a temporary list, Remove lock showed the Spanish warning modal, Cancel kept `Lista bloqueada` and the passphrase, Confirm unlocked the list; deleted the temporary list, remaining Home counts unchanged (`Compras` 76/79, `Viajes` 9/10, `Deuda` 8/9), app force-stopped at OS font scale 1.0, logcat clean.

Spec: spec/features/027-locked-lists/1-spec.md.

## Collection drag session reset

Status: done.

- Route collection drag end through the drag session: `useDragSessionHandlers` now receives `collections`, exposes `handleCollectionsDragEnd` (pin-aware `collectionRepo.reorderFromDrag` / plain `collectionRepo.reorder`, refresh, then `endDrag` in `finally`) and `useListsDrag` owns the collections `useDragOrder` optimistic order; `useListsViewData` keeps only filtering and accessible `moveCollectionBy`.
- Extend `useDragOrder` with an optional `onNoReorder` callback so unchanged-order and item-count-mismatch drag ends clear the session (`resetDragState`), and forward `onActiveItemDropped` to the collections grid through `buildCollectionsSectionProps` / `useListsSectionsLayout`, preventing a frozen `useFrozenKey` grid key from leaving stale measured positions that made Home collections/lists tiles overlap after refresh.
- Tests: `useDragOrder.test.ts` unchanged-order/count-mismatch callbacks, `useDragSessionHandlers.test.ts` collection reorder + pin metadata + failed reorder endDrag, `useListsDrag.test.ts` collection reorder and unchanged drag clearing `isDragging`, `useListsSectionsLayout.test.tsx` collections active-item-dropped forwarding, `useListsView.test.tsx`/`useListsViewData.test.ts` wiring updates, `ListsView.test.tsx` collection drag-end/drop wiring plus per-test unmount cleanup. Gate: `npm run test:all` green (400 files / 2590 tests), harness baseline updated.
- Web 375 check: created temporary collections (`Beta`, `Alpha`) and lists (`Second`, `First`), reordered a collection and a list by drag, released a collection drag unchanged, confirmed zero overlapping tile boxes and the same order after reload, and cleared the temporary web database; 0 console errors.
- Phone smoke (release APK on `R5CX303MYNH`): created temporary collections/lists (`ZzCol1/2`, `ZzList1/2`), reordered a collection and a list by long-press drag, released a collection drag unchanged, left and returned Home with no overlapping tiles; deleted the temporary items, remaining Home counts unchanged (`Compras` 76/79, `Viajes` 9/10, `Develop` 0/2, `Hogar` 0/2, `Deuda` 8/9), app force-stopped at OS font scale 1.0, logcat clean.

Spec: spec/features/009-reorder-lists/1-spec.md, spec/features/016-collections/1-spec.md.

## Remove drag-to-collection and remove-from-collection targets

Status: done.

- Removed list drag-to-collection zones and the collection hover border/tint/accessibility hint: `CollectionSectionTile` renders `EntityTile` directly (no `Sortable.BaseZone`), `dropTarget` styling/hint removed from `EntityTile`/`TileShell`, and zone handlers/hover state removed from `useCollectionTileRenderer`, `useListsSectionTiles`, `useListsSectionsLayout` and `useListsSectionsContent` (no `Sortable.MultiZoneProvider`).
- Removed the Collection-detail bottom remove-from-collection target (`RemoveFromCollectionTarget` deleted, removed from `ListsSectionsContent`/`useListsSectionsLayout`), and removed the `home_drop_hint`, `collection_remove_label` and `collection_remove_hint` keys from all nine language packs via the i18n script.
- Simplified the drag session to reorder-only: `dragSessionReducer` keeps only idle/dragging list/collection state; deleted `useDragZoneHandlers` and `utils/listDragEnd`; `useDragSessionHandlers` always persists list/collection reorders (`reorderFromDrag`/`reorder`) and clears via `endDrag`; `sortEnabled` returns to the `> 1` guard on Home and Collection detail; moving lists remains in the list actions menu (feature 024).
- Tests: removed the three zone/remove-target/list-drag-end suites and updated drag session, handlers, lists drag, section layout/tiles, tile/entity/tile-shell, lists view and list section state tests; added regression coverage that dragging a list over a collection shows no highlight and never moves it, and that Collection detail renders no remove target. Gate: `npm run test:all` green (398 files / 2557 tests), harness baseline updated.
- Web 375 check: created temporary collections/lists (`Alpha`, `Beta`, `First`, `Second`), dragged `First` over `Alpha` with no border/hint change and no move, confirmed list/collection reorder still persists, moved lists into `Beta` via More actions -> Move to collection, dragged a member to the bottom in Collection detail with no remove target and no removal; cleared the temporary web database, 0 console errors.
- Phone smoke (release APK on `R5CX303MYNH`): created temporary collections/lists (`ZzCol1/2`, `ZzList1/2`, `ZzM1/2`), dragged a list over collections with no highlight and no move, reordered within Collection detail to the bottom with no remove target and no removal; deleted the temporary items, remaining Home counts unchanged (`Compras` 76/79, `Viajes` 9/10, `Develop` 0/2, `Hogar` 0/2, `Deuda` 8/9), app force-stopped at OS font scale 1.0, logcat clean.

Spec: spec/features/009-reorder-lists/1-spec.md, spec/features/016-collections/1-spec.md, spec/features/018-drag-list-into-collection/1-spec.md, spec/features/019-remove-list-from-collection/1-spec.md, spec/features/024-move-list-between-collections/1-spec.md.

## Drag session wiring refactor

Status: done.

- Moved accessible collection moves from `useListsViewData` into `useDragSessionHandlers` (`handleCollectionMove` exposed as `moveCollectionBy` from `useListsDrag`), leaving `useListsViewData` as pure scope/filter derivation with no repository or refresh dependency.
- Removed duplicate drag props from `ListsView`/`ListsSections`/`useListsSectionsLayout`: the layout reads `displayCollections`, `handleCollectionsDragEnd` and `moveCollectionBy` from `drag`; `useListsView` no longer returns those duplicated fields.
- Deduplicated drag persistence in `useDragSessionHandlers` through shared `persistDragReorder` (pin metadata, reorderFromDrag/reorder fallback, refresh) and `persistAccessibleMove` helpers, and simplified `dragSessionReducer` to direct literal states with no `idleAfter` helper.
- Tests: moved accessible collection move coverage to `useDragSessionHandlers.test.ts` and `useListsDrag.test.ts`; trimmed `useListsViewData.test.ts`; updated `useListsView.test.tsx`/`useListsSectionsLayout.test.tsx` for the slimmer wiring. Gate: `npm run test:all` green (398 files / 2558 tests), harness baseline updated.
- Web 375 check: created temporary collections/lists, reordered a list and a collection by drag, moved a list into a collection via More actions -> Move to collection; temporary web database cleared, 0 console errors.

Spec: (refactor, no requirement changes).

## Backup vault/plaintext validation

Status: done.

- `assertImportableBackup` now tracks the `list_id`s referenced by plaintext `items` and rejects any snapshot where a `vaults` row targets the same list (`List N has both a vault and plaintext items`), protecting the locked-list invariant that vaulted lists have no plaintext rows and preventing remove-lock PK conflicts or hidden unencrypted data on import.
- Tests: `backupFormat.test.ts` covers rejecting a vault alongside plaintext items and accepting a vault when its list has no plaintext items; `backup.test.ts` verifies `applyBackup` refuses the inconsistent snapshot before deleting existing data. Gate: `npm run test:all` green (398 files / 2561 tests), harness baseline updated.
- Phone smoke (release APK on `R5CX303MYNH`): built and installed the APK, verified Home counts unchanged, pushed a crafted backup with a vault + plaintext items for the same list to Downloads, imported it through Settings -> Data -> Import, confirmed the Spanish invalid-backup alert (`Copia de seguridad no válida`) and that existing data stayed untouched; removed the test file, force-stopped app at OS font scale 1.0, logcat clean.
- Spec: spec/features/027-locked-lists/1-spec.md.

## Wipe orphan photo files

Status: done.

- Added `listStoredPhotoUris` in `photoStorage.ts` (all stored app photo URIs, empty on web/list failure) and updated `wipeRows` to collect item-referenced URIs plus every stored app photo URI before the wipe, deleting the deduplicated set only after the transaction commits; failed wipes still leave every file untouched.
- Tests: `wipe.test.ts` covers stored orphan + referenced URI dedupe, stored-only orphan cleanup and failed-wipe file preservation; `photoStorage.test.ts` covers `listStoredPhotoUris` and failure tolerance. Gate: `npm run test:all` green (398 files / 2563 tests), harness baseline updated.
- Phone smoke (release APK on `R5CX303MYNH`): built/installed APK, verified Home data unchanged, force-stopped at OS font scale 1.0, logcat clean; destructive wipe path not exercised on real data (covered by unit tests).
- Spec: spec/features/043-photo-content-addressing/1-spec.md, spec/features/015-settings-sections/1-spec.md.

## Select-mode search visibility

Status: done.

- Kept the search bar visible and functional in select mode across Home/Lists/Collections/Collection detail, ListDetail and Photos: removed the `!selectMode` search hides and the `toggleSearch` guard, and kept selection/select-all scoped to the filtered visible set.
- Tests: `ListsViewHeader`, `PhotosHeader`, `HomeScreen`, `CollectionDetailScreen`, `ListDetailScreen`, `PhotosScreen.selection`, `listDetailBodySections` and `listDetailBodyProps` cover search in select mode and filtered select-all. Gate: `npm run test:all` green (398 files / 2568 tests), harness baseline updated.
- Specs: spec/features/010-bulk-select-delete/1-spec.md, spec/features/045-selection-ux/1-spec.md, spec/features/042-photos-library/1-spec.md.

## Discard edit-form photos after item delete

Status: done.

- Made the edit-item delete confirmation return success/failure from `useItemEditing.deleteItem` and handled it in `useItemFormModal`, which discards form-created unsaved photos only after a successful delete and keeps them (with the modal) when the delete fails; concurrent delete/cancel/submit presses are guarded.
- Tests: `useItemEditing`, `useItemFormModal`, `ItemFormModal` and `ListDetailScreen` cover success discard, failed-delete preservation, rejected delete logging and concurrent delete/cancel. Gate: `npm run test:all` green (398 files / 2573 tests), harness baseline updated.
- Specs: spec/features/003-list-detail-screen/1-spec.md, spec/features/011-item-pictures/1-spec.md.

## Web storage resilience

Status: done.

- IndexedDB storage now clears the cached open handle on error/blocked/close/versionchange and on failed transaction creation, closes late connections from blocked attempts, and retries on the next operation (including SqlJsPersistence's built-in retry).
- `SqlJsPersistence.flush()` now rejects when the latest snapshot failed after its retry (clearing once a later snapshot succeeds), while committed statements still resolve and the persistence error listener still reports once per session; background flushes and web durability hooks swallow the rejection to avoid unhandled rejections.
- Tests: new `indexedDb.test.ts` plus updated `sqliteWebPersistence.test.ts` and `sqliteWeb.test.ts`. Gate: `npm run test:all` green (399 files / 2582 tests), harness baseline updated.
- Spec: spec/features/002-db-design/1-spec.md.

## Form and drag robustness

Status: done.

- Caught debounced duplicate-check rejections in `useEntityForm` and logged them under `ERROR_SCOPE.checkDuplicate` instead of leaving unhandled rejections.
- Queued accessible `Move up` / `Move down` actions in `useDragSessionHandlers` so rapid moves compute from the latest order (with optimistic order/pin tracking), stop at edges and keep processing after a failed write.
- Cleared and replaced the delayed note-focus scroll timer in `useItemFormFields`.
- Keyed `EditListScreen`'s form by list id so late-loaded lists and route switches seed the list's kind/currency/format instead of stale defaults.
- Tests: `useEntityForm`, `useDragSessionHandlers`, `useItemFormFields` and `EditListScreen` cover all four fixes. Gate: `npm run test:all` green (399 files / 2591 tests), harness baseline updated.
- Specs: 003-list-detail-screen, 004-create-list-screen, 013-edit-list, 016-collections, 021-pin-favorites, 026-numeric-lists.

## Vault legacy photo cleanup

Status: done.

- Added `releasedVaultPhotos` in `utils/vaultItems.ts` to collect deduplicated app-owned photo URIs from removed vault items that no remaining item in the unlocked vault references.
- Updated `useVaultSession.deleteItem`, `deleteMany` and `deleteCompleted` to release those files through `itemPhotoRepo.deletePhotosIfUnreferenced` only after the vault save succeeds; cleanup errors are logged without failing the delete, and locked-list deletion remains covered by wipe.
- Tests: `vaultItems.test.ts` and `useVaultSession.test.ts` cover released photo collection, remaining-reference/data-URI filtering, success/failure delete ordering, deleteMany/deleteCompleted and cleanup failure logging. Gate: `npm run test:all` green (399 files / 2596 tests), harness baseline updated.
- Specs: spec/features/027-locked-lists/1-spec.md, spec/features/011-item-pictures/1-spec.md, spec/features/043-photo-content-addressing/1-spec.md.

## Constants and tokens cleanup

Status: done.

- Added `NUMERIC_LAYOUTS`, `PHOTO_DELETE_TARGET_KINDS` and `ITEM_NAME_DUPLICATE` tokens and replaced the repeated inline/stacked/wide, refs/uris/empty and item_name_duplicate literals across hooks/components.
- Derived `CurrencyId`, `CurrencyLabelKey`, `CURRENCY_IDS` and `CURRENCY_OPTIONS` from one currency definitions table; moved the modal footer role tokens into `constants/uiTokens.ts`; used `isOn`/`toFlag` for vault/item flag checks.
- Tests: extended `tests/constants/uiLiterals.test.ts` for the new tokens and currency parity; existing suites unchanged. Gate: `npm run test:all` green (399 files / 2598 tests), harness baseline updated.

Spec: (refactor, no requirement changes).

## Recent PR helper refactors

Status: done.

- Extracted `deleteMatching` in `useVaultSession` for the shared read/filter/persist/release sequence and used `VaultItemRecord` for removal types.
- Added `finishDrag` in `useDragSessionHandlers`; moved `PinnableItem`, `MoveDelta` and pure `applyAccessibleMove` to `utils/order.ts` and replaced repeated `-1 | 1` annotations.
- Extracted `useListKindFields` for the kind/currency/format state and `ListKindFields` props shared by CreateListScreen and EditListScreen; added `scheduleFlush` in `SqlJsPersistence`.
- Tests: new `useListKindFields.test.ts` and `applyAccessibleMove` cases in `order.test.ts`. Gate: `npm run test:all` green (400 files / 2604 tests), harness baseline updated.

Spec: (refactor, no requirement changes).

## Database constants cleanup

Status: done.

- Added `TABLE_NAMES`, `INDEXED_DB_VERSION` and `PERSIST_RETRY_ATTEMPTS` in `database/constants.ts`; switched the Drizzle schema, backup/wipe SQL, repository parse labels, IndexedDB open version and persistence retry loop to use them.
- Added a `sqlNowLocal()` helper for the repeated schema timestamp default; frozen migration SQL snapshots were left untouched.
- Tests: updated `indexedDb.test.ts` to assert the version constant; dbDrift, backup, wipe, repository contract and persistence suites stay green. Gate: `npm run test:all` green (400 files / 2604 tests).

Spec: (refactor, no requirement changes).

## Busy guard hook refactor

Status: done.

- Added `useBusyGuard` (`busy`, synchronous `isBusy`, `setBusy`, and `run`) and migrated `useEntityForm`, `useAddItemSubmit`, `usePhotoDeleteFlow`, `useDataActions`, `useListDetailActions` (delete flow), `useMergeFlow`, and `useLockListForm` (manual busy lifecycle preserved) to it.
- Tests: new `tests/hooks/useBusyGuard.test.ts`; all migrated hook suites stay green. Gate: `npm run test:all` green (401 files / 2609 tests), harness baseline updated.

Spec: (refactor, no requirement changes).

## Busy guard remaining migrations

Status: done.

- Migrated the remaining same-tick guards to `useBusyGuard`: `useBackupExport`, `useBackupImport`, `useBatchItemActions`, `useCollectionDeleteFlow`, `useItemEditing`, `useListsSelection`, `useSelectMode`, `VaultUnlockView` and `useItemFormModal` (save/delete mutual exclusion preserved).
- Kept existing busy/error semantics, parent-owned import busy state and `useItemFormModal` delete/save blocking. Gate: `npm run test:all` green (401 files / 2609 tests).

Spec: (refactor, no requirement changes).

## Domain and utility literal constants

Status: done.

- Added shared byte units, config-key/icon-name limits and the legacy backup format version; reused them in backup schemas, photo URI validation and byte formatting.
- Moved SQLite transaction/rowid SQL strings to database constants and vault key/algorithm/hash literals to `vaultCryptoCore`; added `isIOS` to platform utils and used it in `useKeyboardInset`.
- Added `clampPercent` in `utils/percent.ts` for color/numeric/photo-library clamping, shared date padding helpers in `formatters` and named WCAG constants in `color` utils.
- Tests: new `tests/utils/percent.test.ts`; updated `backupSchemas.test.ts` and `platform.test.ts`. Gate: `npm run test:all` green (402 files / 2612 tests), harness baseline updated.

Spec: (refactor, no requirement changes).

## UI literal tokens

Status: done.

- Replaced remaining typography/icon literals with shared tokens: `BatchActionButton`, `CharCounter`, `textStyles` callers (`TYPE_SCALE`), `SortChip`, `ListHeaderActionButton`, `NumericBadge`/`TypeBadge` (`ICON_SIZES.badge`) and shared `LINE_HEIGHT_RATIO` for tile names and control heights.
- Added shared component size tokens (`BADGE_SIZE`, `COLOR_SWATCH_SIZE`, `DETAIL_ICON_BADGE_SIZE`, `OPTION_ICON_BADGE_SIZE`) and reused them across badges, color swatches, detail header/title and collection delete rows/options.
- Added `CALCULATOR_TRIGGER_VARIANTS`, used `LIST_VISIBLE_ROWS` for the collection delete scroll indicator, and updated `uiLiterals.test.ts`; existing suites stay green (402 files / 2612 tests).

Spec: (refactor, no requirement changes).

## Spacing token foundation

Status: done.

- Extended `SPACING` with `xxs`, `xsMid`, `smMid`, `mdMid` and `xxxl` steps while preserving existing values; derived layout spacing aliases (`ITEM_FIELD_VERTICAL_PADDING`, `ADD_ITEM_NOTE_VERTICAL_PADDING`, `ITEM_LIST_EDGE_GAP`, `ITEM_ROW_GAP`, `TILE_META_GAP`, `TILE_META_ROW_GAP`).
- Derived shared component/utility spacing from `SPACING` (`componentStyles`, `textStyles`, `selectionBar`, `textScale`) and handled `AddChooserModal`, `EntityFormActions` and `EntityFormSubmitButton` props/styles.
- Updated `uiLiterals.test.ts` for the extended scale; existing suites stay green (402 files / 2612 tests).

Spec: (refactor, no requirement changes).

## Spacing sweep: shared components A-L

Status: done.

- Replaced spacing literals with `SPACING` tokens across 47 top-level components A-L (102 occurrences; 96 non-zero style literals plus manual expression/local-constant fixes), preserving exact values.
- Handled expression/local spacing in `DetailHeader`, `DrawerFooter`, `CollectionDeleteModal`, `ItemFormFields` and `DetailProgressSection`; `0` resets remain literal.
- Tests unchanged; gate: `npm run test:all` green (402 files / 2612 tests).

Spec: (refactor, no requirement changes).

## Spacing sweep: shared components M-Z

Status: done.

- Replaced spacing literals with `SPACING` tokens across 22 top-level components M-Z (61 non-zero style literals), preserving exact values; three files only had `0` resets and stayed untouched.
- Tokenized `NumericFieldsLayout` metrics and derived `SelectAllRow` row padding from `SPACING`; merged the multiline `SPACING` import in `tileStyles.ts`.
- Tests unchanged; gate: `npm run test:all` green (402 files / 2612 tests).

Spec: (refactor, no requirement changes).

## Spacing sweep: feature folders and navigation

Status: done.

- Replaced spacing literals with `SPACING` tokens across settings, photos, itemFields, navigation and settings screens (13 files, 30 non-zero style literals), preserving exact values; `PhotoCollectionCard.tsx` only had a `0` reset.
- Derived `ConfirmTextField` field margin/gap from `SPACING`; merged `SPACING` into the existing layout imports in `PhotoItemCard` and `PhotoSummaryCard`.
- Tests unchanged; gate: `npm run test:all` green (402 files / 2612 tests).

Spec: (refactor, no requirement changes).

## Remaining literal tidy

Status: done.

- Replaced remaining local spacing constants with `SPACING` (`CopyActions`, `ListHeaderActionButton`, `CharCounter`, `useItemFormFields`).
- Centralized amount decimal separators (`CANONICAL_DECIMAL`/`COMMA_DECIMAL`) across amount formatting and calculator utilities, and reused `PERCENT_MAX`/`PERCENT_DECIMALS` for percentage math.
- Added `NUMERIC_FIELDS_VARIANTS` and `SETTINGS_PICKERS` tokens, local photo-picker constants, and a `spacing.test.ts` tooling guard; baseline updated to 403 files / 2613 tests.

Spec: (refactor, no requirement changes).

## Filtered selection reconciliation

Status: done.

- Reconciled list-detail item selection to the filtered item IDs while select mode is active, matching the Photos behavior so hidden items are never counted or deleted.
- Added collection selection reconciliation and passed list/collection reconcile callbacks through `ListsView` and `useListsView`, so search and mode filtering drop hidden selected lists/collections.
- Tests: new cases in `useListDetailSearchSelection`, `useListsView` and `useListsSelectionActions`; gate: `npm run test:all` green (403 files / 2616 tests), harness baseline updated.

Spec: spec/features/010-bulk-select-delete/1-spec.md.

## Multi-term list search across names and items

Status: done.

- Combined each list's name and item names into one `matchesTerms` haystack in `filterListsByQuery`, so multi-term queries can span the list name and its items (`groceries milk`).
- Added cross-field multi-term cases to `search.test.ts`; existing union/AND cases stay green (403 files / 2616 tests).

Spec: spec/features/001-home-screen/1-spec.md.

## Search clear buttons

Status: done.

- Added shared `SearchClearButton` used by `SearchBar` and `OptionPickerSearchField`: appears only when the query has text and clears the input without closing search or the picker.
- Removed the duplicate in-field close control from `SearchBar` and its dead close callbacks; the header search toggle remains the close-search action and switches its accessibility label to Close while active.
- Added `common_clear_search` to all 9 language packs, new `SearchClearButton`/`SelectSearchHeader` tests and updated search/picker/body tests; gate: `npm run test:all` green (405 files / 2629 tests), harness baseline updated.

Spec: spec/features/010-bulk-select-delete/1-spec.md, spec/features/037-currency-format/1-spec.md.

## Search hook and utility cleanup

Status: done.

- Removed dead `openSearch`/`closeSearch` return fields from `useListDetailItemControls` and `openSearch` from `useListDetailSearchSelection`; internal search callbacks still drive the header toggle and the `handleAdded` close-on-hidden behavior.
- `searchHidesItem` now parses the query once and reuses `matchesTerms`, avoiding a second parse through `matchesAllTerms`.
- Updated hook tests/mocks; no behavior change (405 files / 2629 tests).

Spec: (refactor, no requirement changes).

## Pre-release polish

Status: done.

- Added `useSearchClear` so `SearchBar` and `OptionPickerSearchField` clear the query and refocus their input; wired refs into both fields.
- Wrapped the Android export alert Share action in the busy guard, routed `usePhotoSection` callbacks through rejection-safe logging, and removed the unused `runResultOf` Drizzle helper.
- Added `useSearchClear`, Android share guard/failure and photo-section rejection tests; updated specs, roadmap, harness baseline (406 files / 2636 tests) and changelog.

Spec: spec/features/010-bulk-select-delete/1-spec.md, spec/features/037-currency-format/1-spec.md.

## Future scope (not scheduled)
- A third "pending" (all − done) total.
- Tags, due dates, subtasks, recurring items.
- List templates and sharing.
- Cloud sync / multi-device.