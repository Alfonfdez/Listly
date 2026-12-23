# Changelog — Listly

[2026-09-11] + | Repo scaffold
- Created the SDD scaffold mirroring the Finly project structure: AGENTS.md, PROMPT.md, docs/, spec/, .agents/skills/, .github/workflows/ci.yml.
- Added `opencode.jsonc` (gitignored, contains Context7 API key) and the secret-free `opencode.example.jsonc` template.
- Added `spec/constitution/` (1-mission, 2-tech-stack, 3-roadmap, 4-design-system, 5-validations, 6-screens, 7-platform-differences) defining the Listly MVP: local-first list manager (lists with name/color/icon, items with check/uncheck, per-list progress, search, per-item notes), offline-first via Drizzle ORM + Zod over SQLite (native) and sql.js/IndexedDB (web).
- Added pending feature specs `001-home-screen` and `002-db-design` (1-spec / 2-plan / 3-tasks each).
- Added 5 skills under `.agents/skills/`: changelog, document-concepts, style-guide (RN token palette + fs() scaling), frontend-design, verification-loop (Playwright MCP, port 8081).
- Added `docs/changelog.md`, `docs/git-commands.md`, `docs/harnesses.md`, `docs/programming-concepts.md`, `docs/assets.md`.
- Added guarded CI workflow (`.github/workflows/ci.yml`) that no-ops until `ListlyApp/` exists, then runs `npm run test:all` on PR/push to develop/main.
- Extended `.gitignore` with `opencode.jsonc` and `.playwright-mcp/`.

[2026-09-11] ~ | .github/workflows/ci.yml, docs/harnesses.md
- Fixed the CI guard: the "Check app exists" step now runs from the repo root (`working-directory: .`) instead of the missing `ListlyApp/` default folder, so scaffold-only runs no longer fail the job before the guard executes.
- Gated `setup-node` behind the same app-exists check to keep pre-app runs fully green (no npm cache lookup without a lock file).
- Updated the CI workflow note in `docs/harnesses.md` to document the real guard mechanism ("Check app exists" step with an `exists` output) instead of the stale `hashFiles` description.

[2026-09-12] + | ListlyApp app scaffold
- Created `ListlyApp/` (Expo SDK 57 blank-typescript, RN 0.86.3, React 19.2.3, TS ~6.0.3, vitest 5) pinning the same dependency set as FinlyApp.
- Added `src/` skeleton mirroring Finly: `constants/` (themes, types, languages), `utils/` (platform, language, formatters `scaleFontSize`), `hooks/useFontSize.ts`, `i18n/` (en/es + `t()`/`setLanguage`), `context/ConfigContext.tsx` (in-memory config stub with `activeColors`/`updateConfig`), `navigation/AppNavigator.tsx` (native-stack placeholder Home with themed NavigationContainer).
- Added app entry (`App.tsx` = ConfigProvider + StatusBar + splash handling, `index.ts`), `app.json` (Listly, com.listly.app, splash plugin), `tsconfig.json` (strict + verbatimModuleSyntax), `eslint.config.js` (expo flat), `vitest.config.mts` (happy-dom).
- Added scripts `test`/`test:watch`/`typecheck`/`lint`/`test:all` and first test (`tests/utils/formatters.test.ts`, 3 cases). `npm run test:all` green.
- CI auto-flips to run the real `test:all` now that `ListlyApp/package-lock.json` exists.

[2026-09-12] + | ListlyApp database layer (feature 002)
- Added core database layer under `src/database/`: `schemas.ts` (Zod 4 SSOT row shapes for lists/items/config, `checked` restricted to 0/1), `types.ts` (re-exports `z.infer` types + `DatabaseHandle`/`DatabaseRunResult`/`DatabaseBindValue`), `validate.ts` (`parseRows`/`parseRowOrNull` read-path validation), `configDefaults.ts` (`DEFAULT_CONFIG`, `DB_KEY_MAP`, `sanitizeConfig`, `toConfigRows`).
- Added platform engines `engine.ts` (expo-sqlite `openDatabaseSync`) / `engine.web.ts` (sql.js WASM persisted to IndexedDB), `sqliteWeb.ts` (`SqlJsDatabase` class with persist-on-commit), `storage/indexedDb.ts`, `wasm.d.ts`.
- Added `database.ts` (`getDatabase`/`initDatabase`) running transactional `PRAGMA user_version` migrations; migrations `001_initial.ts` (lists/items/config tables + 4 indexes + FK cascades) and `002_seed.ts` (`INSERT OR IGNORE` seed via `seedData.ts`: 6 lists, 19 items, fixed ids/colors/icons).
- Added Drizzle layer `drizzle/schema.ts` + `drizzle/proxy.ts` (sqlite-proxy over the shared `DatabaseHandle`) + `drizzle/engine.ts` (`getDrizzle`/`withTransaction`).
- Added repositories `repositories/listRepo.ts` (`list`/`get`/`create`/`update`/`delete`/`withCounts`/`existsByName`), `itemRepo.ts` (CRUD + `listByList`/`toggle`/`existsByName`), `configRepo.ts` (`get`/`save` with upsert), and `index.ts` (`listRepository`/`itemRepository`/`configRepository`).
- Added `dbTimestamp()`/`formatDateForDB()` to `src/utils/formatters.ts`, `metro.config.js` (wasm assetExts), and wired `initDatabase()` into `App.tsx` before render.
- Added database tests (6 files): `tests/database/sqliteMock.ts`, `contractTypes.ts`, `contractSuite.ts`, `listContract.test.ts`, `dbDrift.test.ts`, `schemas.test.ts`, plus formatters test additions. Suite baseline: 4 files, 41 tests, `npm run test:all` green.
- Verified web boot: Expo web starts, `initDatabase` seeds and persists to IndexedDB (`Listly.db`), reload boots from the persisted blob with 0 console errors.

[2026-09-12] ~ | docs/harnesses.md
- Updated suite baseline to 4 files / 41 tests and marked the pure-logic, DB contract, typecheck, lint, schema/validation, and bootstrap harness rows as "In use".

[2026-09-12] + | ListlyApp home screen (feature 001)
- Added app state `src/context/AppContext.tsx` (`lists`, `itemsByListId`, `loading`, `refresh`) loading `listRepo.withCounts()` + `itemRepo.listAll()`; `itemRepo` gained `listAll()`; `App.tsx` wraps the app in `<AppProvider>`.
- Added navigation rewrite `src/navigation/AppNavigator.tsx`: Drawer (Home, Lists→Home, Settings) + HomeStack, themed `CustomDrawerContent`, and a `HomeNavCapture` helper exposing the Home nav ref for the FAB/tiles.
- Added Home screen `src/screens/HomeScreen.tsx`: responsive 2+ column grid of tiles, toggleable client-side search (`src/utils/search.ts` `searchTerms`/`matchesAllTerms`/`filterListsByQuery`, AND across terms, matches list name + item names), loading state, empty state, FAB, refresh-on-focus via `useFocusEffect`.
- Added components: `ScreenShell` (SafeArea + themed bg), `DrawerMenuButton`, `SearchBar`, `Fab`, `EmptyState`, `ListCard` (icon, name, progress "N/total", 13% color-tinted card, radius 12), `ComingSoon`; shared constants in `componentStyles.ts` and `src/utils/color.ts` `withAlpha` (8-digit hex).
- Added placeholder screens `ListDetailScreen` / `CreateListScreen` / `SettingsScreen` ("coming soon"), `index.ts` imports `react-native-gesture-handler`; installed `@react-navigation/drawer`, `react-native-gesture-handler`, `react-native-reanimated`, `react-native-worklets`, `@testing-library/react-native`, `vitest-native`.
- Added i18n keys to en/es (`coming_soon`, `nav_home`/`nav_lists`/`nav_settings`, `home_add`, `home_open_menu`, `home_search_toggle`, `home_search_placeholder`, `home_no_results`, `home_empty`, `home_empty_hint`, `home_progress`) — all new texts via `t()`.
- Fixed `withAlpha` returning an opaque CSS alpha (was writing a 0–255 byte into the 0–1 rgba slot, making the "subtle" tile tint fully solid); now returns `#RRGGBBAA`, verified visually.
- Added tests (search pure logic, color util, ListCard component, HomeScreen with config/app stubs, RN test harness via vitest-native + `@expo/vector-icons` mock). Suite baseline: 8 files, 67 tests, `npm run test:all` green.
- Verified in-browser at 375px with the verification-loop skill (seeded grid, tile tint/radius/progress, search filter by item name, no-results + restore, FAB→Create List, emptied-DB empty state with FAB visible, drawer navigation). All 8 acceptance criteria pass; 1-spec `[x]`, roadmap 001 → done.

[2026-09-12] + | ListlyApp list detail screen (feature 003)
- Fixed `withAlpha` header color usage (name now uses `list.color` instead of base text, matching the spec).
- Added `src/utils/validation.ts` (`validateItemName` → `item_name_required`/`item_name_duplicate`/`item_name_max`, `uniqueNormalizedNames`) with pure-logic tests.
- Added i18n keys to en/es (`item_add_placeholder`, `item_add`, `item_empty`, `item_empty_hint`, `item_edit_title`, `item_name_label`, `item_note_label`, `item_save`, `item_delete`, `item_confirm_delete`, `item_name_required`, `item_name_duplicate`, `item_name_max`) — all new texts via `t()`.
- Added components `ItemRow` (checkbox toggle with accessibility state, strikethrough + secondary name when done, note indicator, edit button) and `ItemFormModal` (name + note with live validation, Save disabled unless valid, Delete with in-modal confirm).
- Rewrote `src/screens/ListDetailScreen.tsx`: in-screen header (color-tinted icon badge, name in list color, "N/total" + progress bar), FlatList of items ordered by position, inline bottom add input (appends at `position = max + 1`, empty/duplicate rejected), edit/delete via modal, EmptyState, refresh-on-focus.
- Added tests (validation util, ItemRow component, ListDetailScreen screen flows with userEvent). Suite baseline: 11 files, 89 tests, `npm run test:all` green.
- Verified in-browser at 375px with the verification-loop skill (header name color/progress bar fill 40%, note indicator, row toggle → 3/5 + fill 60%, add Tea appended at end with input cleared, duplicate + empty rejection messages, edit rename + note, delete-with-confirm removed the row, emptied-list empty state with add input visible). All 7 acceptance criteria pass; 1-spec `[x]`, roadmap 003 → done.

[2026-09-13] + | ListlyApp create list screen (feature 004)
- Added `src/constants/listIcons.ts` (`LIST_ICONS`, 16 Ionicons names) and `src/constants/listColors.ts` (`LIST_COLORS`, 12 theme-agnostic hexes) — fills the shared picker constants the design system references.
- Added `validateListName(value, exists, maxLength)` to `src/utils/validation.ts` (`list_name_required`/`list_name_max`/`list_name_duplicate`) with pure-logic tests.
- Added i18n keys to en/es (`create_list_title`, `list_name_label`, `list_color_label`, `list_icon_label`, `list_create`, `list_name_required`, `list_name_duplicate`, `list_name_max`) — all new texts via `t()`.
- Rewrote `src/screens/CreateListScreen.tsx`: in-screen heading + name field (`maxLength` 100, live validation), inline icon + color grids with preselected defaults and highlight on selection, debounced (`DEBOUNCE_MS`) `existsByName` duplicate check with race-guard, Create button disabled until the name is valid, and on submit `listRepo.create` → `refresh()` → `goBack()` with a final duplicate re-check.
- Added tests (list-name validation, CreateListScreen flows with debounce). Suite baseline: 12 files, 101 tests, `npm run test:all` green.
- Verified in-browser at 375px with the verification-loop skill (FAB → form with defaults, Create disabled until a valid name, selection highlighting moves, empty error clears, case-insensitive duplicate 'groceries' rejected after the debounce, create returns to Home and shows a 'Weekend Planning, 0/0' tile with the selected cart icon and yellow tint). All 6 acceptance criteria pass; 1-spec `[x]`, roadmap 004 → done.

[2026-09-13] + | ListlyApp create-list color picker (feature 006)
- Installed `reanimated-color-picker@^5.1.3` + `react-native-svg@15.15.4` (Finly-parity; reanimated/worklets/gesture-handler already present).
- Added `MODAL_BORDER_RADIUS` (16) + `OVERLAY_BG` to `componentStyles`; added `QUICK_COLORS` (6 hexes) to `src/constants/listColors.ts`.
- Ported Finly picker machinery: `ModalShell` (transparent fade modal card ≤360/max-70%, optional shadow), `ModalFooter` (round Cancel/Confirm footer), `ColorGrid` (quick colors + custom circle + "+" trigger), `ColorPickerModal` (`Panel1`/`HueSlider`/`OpacitySlider`/`Preview`, temp color committed only on OK), hooks `useColorSelection` (tracks `customColor`) + `useResetOnOpen` (re-seed on open).
- Rewired `CreateListScreen` color section from the 12-color grid to `ColorGrid` + modal; default stays `QUICK_COLORS[0]`; create uses the selected (possibly custom) hex.
- Added i18n keys en/es (`color_picker_title`, `color_picker_cancel`, `color_picker_ok`, `color_grid_more`).
- Added tests: `ColorGrid` (selection state, custom circle, trigger), `ColorPickerModal` (OK applies, Cancel discards, seed-on-open) with a `reanimated-color-picker` vi.mock, and CreateListScreen quick/custom-color + modal flows. Suite baseline: 14 files, 111 tests, `npm run test:all` green.
- Verified in-browser at 375px with the verification-loop skill (6 quick colors + "+"; selected circle 3px border checkmark; "+" opens the picker pre-seeded `#22d3ee`; hue-slider drag → `#ee6022`, OK applies and renders a custom circle; Cancel discards a drag; create 'Weekend Planning' shows tile icon `rgb(238,96,34)` + tint `rgba(238,96,34,0.13)` on Home; modal uses surface/text/primary tokens). All 6 acceptance criteria pass; 1-spec `[x]`, roadmap 006 → done.

[2026-09-13] + | ListlyApp home & navigation polish (feature 007)
- Centered the FAB: absolute `alignSelf: 'center'` + `bottom: 56` (was bottom-right).
- Added per-screen header icon + title: `HeaderTitle` now takes `icon`; screens get `home-outline`/Home, `list-outline`/Lists, `checkbox-outline`/`list_detail_title` (ListDetail), `add-circle-outline`/Create list, `settings-outline`/Settings.
- Added `Lists` to `RootStackParamList` + a new `ListsScreen` route; `ListsNavCapture` mirrors `HomeNavCapture`; drawer reset now targets Home or Lists by name; Home and Lists keep the drawer `headerLeft`, others keep the back arrow.
- Extracted `ListsView` (shared search + FlatList body) with a `variant: 'grid' | 'list'`: Home stays the 2/3/4-column grid via `ListCard`, the new Lists screen renders full-width `ListRow`s (icon badge + name + progress); new i18n key `list_detail_title` (en/es).
- Added `tests/screens/ListsScreen.test.tsx` (rows/progress, search, FAB + row navigation, empty state, text-size scaling). Suite baseline: 15 files, 118 tests, `npm run test:all` green.
- Verified in-browser at 375px with the verification-loop skill (FAB centerX 187.5 = viewport center at bottom 56 on Home and Lists; headers icon+title on all 5 screens; Lists shows 6 full-width 351px stacked rows; row → Travel Plan ListDetail header 'List detail'; ListRows search filters to the single matching row; Settings header title fs 17 / weight 600 / text `rgb(30,41,59)`). All 6 acceptance criteria pass; 1-spec `[x]`, roadmap 007 → done.

[2026-09-13] + | ListlyApp add-item note area (feature 008)
- `ListDetailScreen` add bar now has a chevron `Toggle note` button between the name input and "Add": tapping it expands/collapses a multiline note `TextInput` (max `MAX_ITEM_NOTE_LENGTH`) below, with the chevron rotating 180° when open.
- `submitAdd` passes `note: newNote.trim() || null`; after a successful add both fields clear and the note area collapses. Name validation (empty/duplicate) is unchanged.
- Added i18n key `item_add_note_toggle` (en/es); the note field reuses `item_note_label`.
- Added ListDetailScreen tests (toggle expand/collapse, add with note, clear + collapse after add). Suite baseline: 15 files, 121 tests, `npm run test:all` green.
- Verified in-browser at 375px with the verification-loop skill (Toggle note reveals the field with chevron rotated `matrix(-1,0,0,-1)`; 'Almond milk' + 'refrigerated, 1L' added → note icon on the row and 'refrigerated, 1L' in the edit modal; 'Tomatoes' with no note → empty note field; after submit name cleared, note area collapsed, chevron back to none; note input uses surface `rgb(241,245,249)`/border `rgb(226,232,240)`/text `rgb(30,41,59)`/fs 15 matching the name input). All 6 acceptance criteria pass; 1-spec `[x]`, roadmap 008 → done.

[2026-09-14] ~ | ListlyApp DB + home reorder tests (feature 009)
- Fixed the two screen suites (`tests/screens/HomeScreen.test.tsx`, `tests/screens/ListsScreen.test.tsx`) breaking after the sortables integration: added `vi.mock('expo-sqlite', () => ({ openDatabaseSync: vi.fn() }))` — `ListsView` imports the database directly, which dragged the real `expo-sqlite → expo-modules-core` TypeScript under node_modules that the vitest-native engine refuses to strip.
- Added `tests/mocks/react-native-sortables.tsx` (light `Sortable.Grid` renderer + hollow pass-through components) and wired it into `vitest.config.mts` via `resolve.alias` — the real package drags the reanimated/worklets native-module crash (`loadUnpackers`), so the alias keeps unit tests on the mock while the Playwright loop covers the real grid.
- Suite baseline: 15 files, 123 tests, `npm run test:all` green.

[2026-09-14] ~ | ListlyApp grid-item press routing (fix web drag-to-reorder navigating)
- `ListCard`/`ListRow` (sortable grid items) used react-native `TouchableOpacity`; on web the react-native-web press is outside the RNGH gesture system, so releasing a mouse drag still fired `onPress` → navigation into the list.
- Added `src/components/SortablePressable.tsx` wrapping `Sortable.Touchable`: `onPress` → `onTap` (RNGH tap composited with the drag gesture, so a real drag cancels the tap), pressed-opacity feedback via `onTouchesDown`/`onTouchesUp`, and `accessible`/`accessibilityRole="button"`/`accessibilityLabel` passthrough. Swapped `ListCard` and `ListRow` from `TouchableOpacity` to it.
- Updated `tests/mocks/react-native-sortables.tsx` so the mock `Touchable` renders a `Pressable` forwarding `onTap` from `onPress` (fireEvent.press tests keep working).
- Suite baseline: 15 files, 123 tests, `npm run test:all` green. Verified on web at 375px (verification-loop): tile and row taps navigate to ListDetail; long-press drags reorder on Home grid and Lists rows without navigating; new order persists across reload; 0 console errors.

[2026-09-14] + | Feature 010 — bulk select/delete + header search
- Added `listRepo.deleteMany(ids)` and `itemRepo.deleteMany(ids)` (single transaction, no-op on empty) with contract tests; interfaces extended in `tests/database/contractTypes.ts`.
- Added `src/hooks/useSelectMode.ts` (select-mode state: enter/toggle/exit, delete-confirm visibility, `confirmDelete` delegating to `deleteMany`), `src/components/ConfirmModal.tsx` (composed of `ModalShell` + `ModalFooter`) and `src/components/SelectionActionBar.tsx` (count + cancel + delete).
- `ListsView` rewritten: search toggle moved out to `headerRight`, external search/select state, sort disabled in select mode or with an active query, FAB hidden + `SelectionActionBar` shown in select mode, `ConfirmModal` for bulk delete.
- `ListCard`/`ListRow` gained select-mode props (highlight + checkmark badge, long-press) via `SortablePressable.onLongPress`; `ItemRow` gained the same and hides the edit button in select mode.
- `HomeScreen`/`ListsScreen` own search state and `useSelectMode`; set a `headerRight` search toggle via `navigation.setOptions` (tinted primary when active, cleared in select mode). `ListDetailScreen` + `ItemFormModal` handle item select mode with the same action bar + confirm modal.
- i18n: new keys in `en.ts`/`es.ts` (`common_search`, `common_no_results`, `select_selected`, `select_delete`, `select_enter_mode`, `select_exit_mode`, `select_delete_lists_confirm/message`, `select_delete_items_confirm/message`).
- Tests: new `tests/component/ListsView.test.tsx` (search filter, no-results, select toggle, action bar, confirm dialog, nav, long-press); screen tests assert `headerRight` wiring; contract suite covers `deleteMany` no-op/empty and multi-row. Suite baseline: 16 files, 136 tests, `npm run test:all` green.
- Verified on web at 375px (verification-loop): header search toggle open/close + tinted icon; long-press enters select mode with action bar and FAB hidden; toggle + bulk delete lists (2 → confirm dialog → gone, exits select mode); item select mode hides add bar, bulk delete items updates progress; Spanish keys present; 0 console errors.

[2026-09-14] ~ | Feature 010 — header select toggle (Finly parity)
- Added `src/components/SelectToggleButton.tsx` (`checkbox-outline` / `close-outline`, `select_enter_mode`/`select_exit_mode` a11y labels) and `src/components/SelectSearchHeader.tsx` (row with select toggle + search toggle) mirroring Finly's `SelectSearchHeader`.
- `HomeScreen`/`ListsScreen` `headerRight` now renders `SelectSearchHeader`: select toggle shown when `lists.length > 0`, goes `close-outline` (exits select mode) via the existing `useSelectMode.toggleSelectMode`; removed the effect that blanked `headerRight` in select mode.
- `ListDetailScreen` sets a `headerRight` `SelectToggleButton` gated on `items.length > 0` (item select mode enter/exit from the header).
- Long-press entry for lists and items is retained as an alternative to the header icon.
- Tests: new `tests/component/SelectToggleButton.test.tsx`; screen tests assert the header renders both toggles (select hidden when empty) and that pressing the select toggle calls `toggleSelectMode`. Suite baseline: 17 files, 145 tests, `npm run test:all` green.
- Verified on web at 375px (verification-loop): select icon visible next to search on Home/Lists and in ListDetail header when data exists; tap enters select mode (action bar + FAB/add-bar hidden), header flips to close icon and exits; long-press still enters select mode; 0 console errors.

[2026-09-14] ~ | Feature 010 — select-mode refinements + item search
- `ListRow` no longer hides the list icon in select mode: the icon badge stays and selection is shown via a corner check badge (grid `ListCard` already kept its icon).
- Long-press no longer enters list select mode: it is reserved for drag-reorder (sortable activation) on Home grid and Lists rows, per Finly behavior. Select mode on lists is entered only via the header select toggle; item rows in `ListDetail` (not sortable) keep long-press entry. Removed `onLongPressItem` from `ListsView` and `onLongPress` from `ListCard`/`ListRow` props.
- `ListDetailScreen` header now shows the search toggle beside the select toggle via `SelectSearchHeader`; tapping it opens an inline `SearchBar` that filters items by name or note (`filterItemsByQuery`, case-insensitive AND) with a `home_no_results` empty state. Added `item_search_placeholder` key (en/es) and removed `home_search_toggle` (header search button now uses `common_search`).
- Tests: removed the lists long-press→select test; added `filterItemsByQuery` unit tests and a ListDetail header search+select test; screen tests assert the neutral `Search` label. Suite baseline: 17 files, 149 tests, `npm run test:all` green.
- Verified on web at 375px (verification-loop): list icons stay visible on Lists rows during select mode; long-pressing/start-drag on Lists rows and Home tiles reorders without entering select mode; ListDetail header shows Search + Enter-select-mode, search filters items (e.g. "hotel" → only "Reserve hotel") and shows the no-results state; item select mode still works from the header; 0 console errors.

[2026-09-15] ~ | Destructive actions use a red background
- `SelectionActionBar` delete button switched from an outlined red button to a solid `c.red` background (white icon/text) when enabled; the disabled (0 selected) state stays gray.
- `ModalFooter` gained a `destructive` prop (red confirm background); `ConfirmModal` now forwards its (previously unused) `destructive` prop, and the bulk-delete confirm dialogs in `ListsView`/`ListDetailScreen` pass `destructive`. Non-destructive modals (color picker OK) keep the primary color.
- ItemFormModal single-item delete confirm was already solid red — unchanged.
- Verified on web at 375px (verification-loop): select-mode Delete button and the delete-confirmation dialog's Delete button both show `rgb(220, 38, 38)` red background with white text; 0 console errors.

[2026-09-15] + | Feature 011 — item pictures (max 3 per item)
- Installed `expo-image-picker ~57.0.16` and `expo-file-system ~57.0.6` (Finly-parity, Expo SDK 57).
- DB: added migration `src/database/migrations/004_item_pictures.ts` (idempotent `ALTER TABLE items ADD COLUMN pictures TEXT` appended at the end of the row, `SCHEMA_VERSION` → 4); Drizzle `items.pictures` nullable text and Zod `itemSchema.pictures: z.string().nullable()` as the last key (order matches physical columns for the db-drift test).
- Added `src/utils/itemPhotos.ts` (`parseItemPhotos` tolerating legacy scalar values, `serializeItemPhotos`, `itemPhotoFileName`, `deleteItemPhotos`) with lazy `expo-file-system` import so DB tests never load the native module; `src/hooks/useItemPhotos.ts` (take photo native-only, gallery pick copying to the document directory on native vs base64 `data:` URLs on web, remove, `setPhotos` reset).
- `itemRepo` create/update persist `pictures`; `delete`/`deleteMany` gather pics then clean files (helper `deletePhotosOf`); `listRepo.delete`/`deleteMany` clean item photos before the cascade (`deletePhotosOfItems` via `inArray`); `seedData.ts` types slimmed to `Omit<Item, 'created_at' | 'pictures'>`.
- Components: `PhotoSection` (80×80 thumbnails, dashed "Add photo" box hidden at `MAX_ITEM_PICTURES`=3, per-photo remove → `ConfirmModal` destructive "Delete this photo?", source `ModalShell` with Take photo [native] / Add from gallery / Cancel); `PhotoViewer` (full-screen modal + Close, `common_close`); `ItemRow` thumbnail strip (36×36, tap → viewer, hidden in select mode); `ItemFormModal` (`initialPhotos` prop, section under Note, resets on open).
- ListDetailScreen: `useItemPhotos` for the add flow (`newPhotos` + `setNewPhotos([])` after submit), PhotoSection under the Note input inside the expanded details area, edit modal pre-loaded via `parseItemPhotos(editing.pictures)`; details toggle relabeled to "Toggle details" (also es "Alternar detalles").
- i18n en/es: `item_photos_title/add/take/gallery/remove/remove_confirm/remove_message`.
- Tests: pictures contract round-trips in `contractSuite.ts` + `listContract` runs migration 004; `dbDrift` expects `pictures` last + user_version 4; `PhotoSection.test.tsx`, `tests/utils/itemPhotos.test.ts` (hoisted `MockFile`), ItemRow thumbnails, ListDetail add-with-photos/update-with-photos/edit-modal-photos flows with `useItemPhotos` mocked. Suite baseline: 19 files, 173 tests, `npm run test:all` green.
- Verified on web at 375px (verification-loop): details toggle reveals Note + Photos; gallery uploads (base64) up to 3 photos; add box hidden at 3; row thumbnail strip with full-screen viewer + Close; edit modal shows Photos under Note; removal confirm "Delete this photo?"; thumbnails persist after reload; camera capture native-only (not checkable on web). 0 console errors.

[2026-09-15] ~ | Fix Android photo-copy crash on add photo (camera/gallery)
- Root cause: `TypeError: Cannot read property 'reload' of undefined` (caught in `useItemPhotos.ts`) came from the unguarded `window.location.reload()` in `expo/src/async-require/hmr.ts` (SDK 57, expo/expo#48932), which runs whenever a Metro split bundle loads while the HMR socket is disconnected. The lazy `await import('expo-file-system')` in `copyPhotoToStorage` and `deleteItemPhotos` compiled to an async-require split-bundle load, triggering it on native (Expo Go) — `window.location` is undefined there without a polyfill. Web never crashed because `window.location` exists in browsers.
- Fixed by removing the dynamic imports: added `src/utils/fileIo.ts` as the expo-file-system seam and switched `useItemPhotos.ts` (copy) and `itemPhotos.ts` (delete) to static top-level imports, so no `import()` reaches Metro's async-require machinery at photo time.
- `copyPhotoToStorage` now awaits the copy result: `await new File(src).copy(destFile, { overwrite: true })` — `copy`/`move` are async (return a Promise) in expo-file-system 57, so the destination URI is only returned after the file is fully copied and tick-collision overwrites don't throw.
- Vitest: `fileIo` re-exports the mocked `expo-file-system` (existing per-file mock in `itemPhotos.test.ts` still wins locally); a benign global `expo-file-system` mock (`tests/database/fileSystemMock.ts`, registered in `vitest.config.mts` setupFiles) keeps DB/component tests that load the repos from touching the real native module.
- Re-verified `npm run test:all` (typecheck + lint + 19 files, 173 tests) green; native camera/gallery behavior pending Android re-test by the developer.

[2026-09-15] + | Feature 008 refinement — item note preview + char counters
- `ItemRow` now shows a 2-line clipped (`numberOfLines={2}`) preview of the item's note below the name when a note exists (hidden in select mode); the preview is a Pressable (`item_note_preview` a11y label, en "View note" / es "Ver nota") that opens the new full-note `NoteViewer` modal.
- Added `src/components/NoteViewer.tsx` mirroring `PhotoViewer` (transparent fade Modal, dark overlay, scrollable card with the full note, top-right Close button reusing `common_close`) and `src/components/CharCounter.tsx` (`{current}/{max}`, `fs(11)`, right-aligned, red at max via `c.red`).
- ListDetailScreen add bar: name input wrapped in a flex `nameColumn` with a live `CharCounter` under it; the note input (expanded details area) got its own counter too (max `MAX_ITEM_NOTE_LENGTH`). ItemFormModal (edit item) shows the same counters under Name and Note.
- Tests: ItemRow note-preview + viewer-open flow; ListDetailScreen name counter updates / red at max (`darkColors.red`), note counter `0/2000` inside details, edit-modal counters (`4/200`, `10/2000`), note preview → viewer. Suite baseline: 19 files, 180 tests, `npm run test:all` green. NoteViewer content stays mounted in the RN test tree after `visible=false` (fade-out), so tests assert the press fires rather than disappearance.

[2026-09-16] + | Feature 012 — drag-to-reorder items
- Perf/UX: item drag-reorder in ListDetailScreen mirroring the lists pattern — `Sortable.Grid` (1 column) inside the existing ScrollView, long-press activation via `SortablePressable` on `ItemRow` (replaces the plain Pressable root; also removes the old long-press→select-mode behavior, feature 010).
- Data: new `itemRepo.reorder(listId, orderedIds)` persists the new order atomically (transaction, `position` assigned in order, scoped to the given list); `ContractItemRepo.reorder` + contract test in `contractSuite.ts`.
- Guards: `sortEnabled = !selectMode && query === '' && items.length > 1` on item rows; `ListsView` gained the same count-guard (`lists.length > 1`) for lists. Reordering is disabled with <2 rows or while a search query is active.
- Spec: created `spec/features/012-reorder-items/`; updated `spec/features/010-bulk-select-delete/` (item long-press is now drag-only, select mode stays behind the header toggle); roadmap gained `## 012-reorder-items` (Status: in progress).
- Tests: increased the `react-native-sortables` mock with `lastGrid()`/`fireGridDragEnd()`; ItemRow/ListDetailScreen reorder tests (drag-end persists via `itemRepo.reorder`, disabled with a single item / while a search query is active); `useCallback`/hook-order fix in ListDetailScreen triggered by the new hooks. Suite baseline: 19 files, 184 tests, `npm run test:all` green.
- Fix: `itemRepo.listAll()` (the read path `AppContext.loadAll` uses) had no `ORDER BY position`, so a dragged item order reverted to insertion order on any DB re-read (reload / navigate-away-and-back) — verified on web. Added `.orderBy(position, id)` and extended the contract test asserting `listAll` returns the reordered items. Suite baseline after fix: 19 files, 184 tests, `npm run test:all` green.
[2026-09-16] ~ | Fix item-row tap isolation (edit / note / photo)
- Tapping an item's edit button, note preview, or photo thumbnail also toggled Done/Undone because those controls were RN Pressables nested inside the row-level SortablePressable (RNGH tap) - both actions fired on the same tap.
- Fixed in ItemRow.tsx by converting the three interactive controls from Pressable to SortablePressable (Sortable.Touchable) so RNGH child-priority lets the inner tap win and the outer row toggle fails; outer SortablePressable keeps onPress={onToggle}; checkbox untouched.
- Tests: added "does not toggle when tapping the note preview / a photo thumbnail" to ItemRow.test.tsx (note-via-text and photo-via-role presses assert onToggle is never called); reordered so the double-press isolation test stays last to dodge a RNTL/mock quirk where two presses on a SortablePressable in one test poison the next test's render. Suite baseline: 19 files, 186 tests, 
pm run test:all green.

[2026-09-16] ~ | Hide search/select header on Home when there are no lists
- HomeScreen always rendered SelectSearchHeader (search + select icons) even with an empty list set, mirroring the bug ListDetailScreen had for items.
- Fixed in HomeScreen.tsx: headerRight is registered only when lists.length > 0 (otherwise undefined), so an empty Home shows neither search nor select - consistent with the ListDetailScreen empty-state pattern.
- Tests: HomeScreen.test.tsx empty-state case now asserts headerRight is undefined (no search, no select) instead of expecting Search to remain visible.

[2026-09-16] ~ | Differentiate ListDetail empty-state icon
- The "No items yet" empty state on ListDetailScreen used the same generic list-outline icon as the "No lists yet" states on Home/Lists, making the two empty screens hard to tell apart.
- EmptyState gained an optional color prop (falls back to the theme textSecondary) and ListDetailScreen now renders the list's own icon in the list's color (list.icon as IconName, list.color) when a list has no items - matching the header badge for that list while Home/Lists keep the default gray list-outline.
- Verified on web at 375px: an empty Travel Plan list shows its cyan airplane icon (distinct from Home's gray list-outline), console 0 errors. Suite unchanged: 19 files, 186 tests, `npm run test:all` green.

[2026-09-16] ~ | Hide search/select header on Lists screen when there are no lists
- The Lists screen always registered SelectSearchHeader, so its Search icon stayed visible with an empty list set (the select icon was already hidden via showSelect).
- Fixed in ListsScreen.tsx: headerRight is now registered only when lists.length > 0 (otherwise undefined), matching HomeScreen.
- Test: ListsScreen.test.tsx empty-state case now asserts the last setOptions has headerRight undefined (no search, no select) instead of expecting Search to remain visible. Verified on web at 375px (with a list the icons appear; without lists they do not), console 0 errors. Suite unchanged: 19 files, 186 tests, `npm run test:all` green.

[2026-09-16] + | Feature 013 - edit list (name, icon, color)
- New `ListForm` component extracted from `CreateListScreen` (name input + live char counter, icon grid, color grid + custom color picker, debounced duplicate-name validation, submit button); `CreateListScreen` is now a thin wrapper over it and keeps its exact behavior.
- New `EditListScreen` (route `EditList: { listId: number }`): finds the list and pre-fills `name`/`icon`/`color`, passes the list id as `excludeId` to `listRepo.existsByName` so a list keeps its own name, saves via `listRepo.update(listId, { name, icon, color })` + refresh + goBack; a missing id renders the existing not-found empty state.
- Entry point: pencil button at the right edge of the List detail header block (ListDetailScreen headerRow, `create-outline`, a11y label `list_edit_label`) navigates to `EditList` for the current list; always available and independent of item select/search modes.
- Wiring: `AppNavigator` registers the screen (title `edit_list_title`, `create-outline` icon); `EditList: { listId: number }` added to `constants/types.ts`; i18n keys `edit_list_title`, `list_edit_label`, `list_save` added to en/es.
- Spec: created `spec/features/013-edit-list/`; roadmap gained `## 013-edit-list` (Status: in progress, flipped to done after verification).
- Tests: new `EditListScreen.test.tsx` (prefill, max-length cap, same-name save excludes self via `existsByName(name, id)`, duplicate-name rejection blocks save, save + goBack, not-found state); `ListDetailScreen.test.tsx` pencil navigates to `EditList` with `{ listId }`. Suite baseline: 20 files, 193 tests, `npm run test:all` green.
- Verified on web at 375px: pencil opens the pre-filled edit screen; saving name/icon/color changes ("Groceries Express" / airplane / #F472B6) updates the List detail header (name, badge and empty-state icon all render pink #F472B6); another list's name shows the duplicate error and blocks Save; saving without changes succeeds and returns; console 0 errors.

[2026-09-17] ~ | Feature 014 - code-quality refactor (behavior-preserving)
- Dead code: removed `src/utils/language.ts`, `LIST_COLORS` (`QUICK_COLORS` kept), `useSelectMode.enterSelectMode` (+ its header/test wiring), the unused `useColorSelection` returns, and dead `ItemRow` styles.
- Tokens: `componentStyles.ts` now owns overlay/viewer backgrounds, shadows, pressed/disabled opacity, icon-button padding, selection-check size/radius, alpha tint/selected/badge/track levels, grid gap and the responsive breakpoints; inline `#FFFFFF`/rgba/literal radii replaced across `ModalShell`/`Fab`/`SearchBar`/`SelectToggleButton`/`SelectSearchHeader`/`ListForm`/`ItemFormModal`/`ListDetailScreen`/`ListCard`/`ListRow`/`ItemRow`/`ColorGrid`/`PhotoSection`/`NoteViewer`/`PhotoViewer`/`ListsView`/`SelectionActionBar`/`ColorPickerModal`. Convention: on-primary text uses `c.background` (`WHITE` kept on fixed dark overlays + user swatches).
- Primitives: new `SelectionCheck` (ItemRow/ListCard/ListRow), `FullscreenViewer` (NoteViewer/PhotoViewer wrappers), `FormField` (ListForm/ItemFormModal label+error), `ListsScreenBase({ variant })` (Home/Lists become thin wrappers) and `useDragOrder` (ListsView/ListDetailScreen keep their `sortEnabled` guards and no-op-if-unchanged semantics); `ItemFormModal` rewritten on `ModalShell` (3-action footer + inline confirm kept).
- Types/naming: single `Config` (`database/types.ts`) + `DEFAULT_CONFIG` (`database/configDefaults.ts`) consumed by `ConfigContext`; i18n `Translations`/`LanguageId` with a typed `Record<LanguageId, Translations>` map; `ItemRow` role is a plain `"checkbox"`; `proxy.ts` handles `values`/`all` explicitly (no silent `default`).
- Tests: moved `tests/component/*` → `tests/components/*` and the stubs → `tests/helpers/`, updated `vitest.config.mts` setupFiles + imports; new `SelectionCheck.test.tsx`, `FullscreenViewer.test.tsx`, `FormField.test.tsx`, `useDragOrder.test.ts`. Suite baseline: 24 files, 206 tests, `npm run test:all` green. `docs/harnesses.md` baseline/layout updated.
- Spec: created `spec/features/014-code-quality/`; roadmap gained `## 014-code-quality` (Status: done after verification).
- Verified on web at 375px with the verification-loop skill: seeded Home grid, Lists rows, List detail (header/checkboxes/note preview), item edit modal (FormField label/input/counter spacing), note viewer (FullscreenViewer close), create + edit list forms (labels/icon/color grids), select mode (SelectionCheck checkmarks, "1 selected" bar), and a live pointer drag that reordered items (Bananas → first) and persisted across navigation; console 0 errors. All 7 acceptance criteria pass.

[2026-09-17] + | Feature 005 - settings screen
- Config: `Config` gains `listLayout` (`grid` | `list`, DB key `list_layout`), `showNotes` / `showPhotos` (booleans, DB keys `show_notes` / `show_photos`); `configDefaults.ts` extended with `CONFIG_VALUE_KINDS` + `decodeConfigValue` so booleans round-trip as strings and `configSchema` stays strict; `ConfigContext` persists each change via `configRepo.save` (optimistic + rollback) and exposes `reload()`.
- Settings screen (`src/screens/SettingsScreen.tsx`) rewritten as a single scroll in `ScreenShell` with Appearance (Theme, Text size), Regional (Language), Personalization (Lists layout; Item display Show notes / Show photos) and Data (Export, Import, Delete all lists, Factory reset) sections; new `src/components/settings/` primitives (`settingsStyles.ts`, `SettingsSection`, `SettingsSelectRow`, `SelectorInline`, `ToggleRow`, `SettingsRow`).
- Personalization effects: `ListsScreenBase` reads `config.listLayout` (Home/Lists are prop-less wrappers); `ItemRow` and `ItemFormModal` gate note/photo UI behind `showNotes` / `showPhotos` while still preserving hidden values on save.
- Backup: new `src/database/backup.ts` (`BACKUP_FORMAT_VERSION = 1`; snapshot `{ app, kind, formatVersion, exportedAt, schema, data: { lists, items, config } }`; `buildBackup` / `applyBackup` transactional replace; `parseBackup` / `serializeBackup`; `BackupValidationError` `invalid_json` | `invalid_format` | `newer_version`) plus `backupService.ts` (`exportBackup` / `importBackup`); `src/utils/backupIO.ts` native (expo-sharing + expo-document-picker, `listly-backup-YYYY-MM-DD.json`) and `backupIO.web.ts` (Blob download + hidden file input); `backupFileName()` in `formatters.ts`.
- Data actions: `clearDataKeepSettings()` (items/lists + photo files, settings kept) and `resetDatabase()` (also clears config → defaults) in `database.ts`; feedback is an inline status message (`accessibilityRole="alert"`, green/red) instead of a native alert so it is web-verifiable; import / delete-all / factory-reset are gated by `ConfirmModal` (import confirm uses the distinct `settings_import_action` label).
- Seed removal: deleted `migrations/002_seed.ts` + `seedData.ts` and dropped the `currentVersion < 2` seed step; `SCHEMA_VERSION` stays 4 and existing DBs (`user_version >= 2`) are unaffected, fresh installs start empty. Drawer shows a separator between Lists and Settings (`DrawerItemDef` union).
- Deps: added `expo-sharing` + `expo-document-picker` (`app.json` plugins updated). i18n: full `settings_*` block in en/es (incl. `settings_import_action`).
- Tests refactored/added: `tests/helpers/fixtures.ts` (`buildList` / `buildItem` / `seedFixtures`) + contract suite reseeded to fixtures, `backup.test.ts`, `SettingsScreen.test.tsx` (12), `ItemRow` visibility tests, `backupFileName`, list-layout test, `dbDrift`/`schemas` updated for the empty seed and new config keys. Suite baseline: 26 files, 233 tests, `npm run test:all` green.
- Verified on web at 375px with the verification-loop skill from a fresh IndexedDB: Settings renders all four sections; Theme/Dark, Text size/Large, Language/es and Layout/List persist across reload and switch both Home and Lists to full-width rows; Show notes/photos off hide the row note + item-form Note/Photos (and the hidden note value survives a save + reload → re-enabling shows "Sin lactosa"); Export downloads a valid `listly-backup-2026-09-17.json` (app/kind/formatVersion 1/schema 4/data.lists+items+config) with a green success message; Import of that file (after renaming the list to "Cambiada") restores the original name/items/config after confirmation; an invalid file and a `schema: 999` file are each rejected with their specific red message and no data change; Delete all lists empties the app while keeping theme/language/layout; Factory reset empties the app and restores Theme/System, Medium, English, Grid, toggles on; fresh install and post-reset start empty; drawer shows a 1px separator between Lists and Settings; 0 console errors (only the pre-existing `props.pointerEvents` deprecation warning). All 11 acceptance criteria pass; 1-spec `[x]`, roadmap 005 → done.

[2026-09-17] + | Feature 015 - settings sections
- Settings restructured into a hub: `SettingsScreen` now renders four `SettingsRow`s (Appearance / Regional / Personalization / Data) that navigate to new stack routes `SettingsAppearance`, `SettingsRegional`, `SettingsPersonalization`, `SettingsData` (added to `RootStackParamList` and registered in `AppNavigator` with titles + icons).
- New sub-screens under `src/screens/settings/`: `AppearanceScreen` (Theme, Text size via `SelectorInline`), `RegionalScreen` (language dropdown), `PersonalizationScreen` (Home screen layout, Lists screen layout, Item display, Edit item) and `DataScreen` (export/import/delete-all/factory-reset + status + confirmations, moved out of the old single Settings scroll).
- Config split: dropped `listLayout` in favour of `homeLayout` (default `grid`, key `home_layout`) + `listsLayout` (default `list`, key `lists_layout`); added `editShowNotes` / `editShowPhotos` (default true, keys `edit_show_notes` / `edit_show_photos`). `showNotes` / `showPhotos` now scope to the list-detail item rows (`ItemRow`) while the new pair gates `ItemFormModal`; the legacy `list_layout` row is unmapped and ignored.
- New components: `src/components/settings/SettingsPickerRow.tsx` (label + value + chevron), `src/components/settings/OptionPickerModal.tsx` (radio list; tap applies and closes) and `src/components/settings/ConfirmWithTextModal.tsx` (typed confirmation); `ConfirmModal` gained optional `children` + `confirmDisabled`. Factory reset requires typing `DELETE` (`FACTORY_RESET_CONFIRMATION` in `constants/types.ts`); delete-all keeps a single confirm.
- Wiring: `ListsScreenBase` takes `layoutKey: 'homeLayout' | 'listsLayout'` (`HomeScreen` passes `homeLayout`, `ListsScreen` passes `listsLayout`).
- i18n en/es: added `settings_language_picker_title`, `settings_home_screen`, `settings_lists_screen`, `settings_edit_item`, `settings_edit_notes`, `settings_edit_photos` and `settings_factory_reset_confirm_hint(word)`; removed `settings_lists`.
- Tests: rewrote `tests/screens/SettingsScreen.test.tsx` (hub navigation), added `tests/screens/settings/{AppearanceScreen,RegionalScreen,PersonalizationScreen,DataScreen}.test.tsx` and `tests/components/ItemFormModal.test.tsx`, updated `tests/database/{schemas,backup,dbDrift}.test.ts`, `tests/screens/ListsScreen.test.tsx` and `tests/helpers/configStub.ts`. Suite baseline: 31 files, 244 tests, `npm run test:all` green.
- Verified on web at 375px with the verification-loop skill from a fresh IndexedDB: hub shows Appearance/Regional/Personalization/Data and each row opens its screen; Appearance Theme/Dark + Text size/Large select inline; Regional opens the "Select language" dropdown, picking Español applies (drawer becomes Inicio/Listas/Ajustes) and closes the modal, picking English reverts; Personalization defaults Grid (Home) / List (Lists) and changing them to List/Grid swaps the rendered widths independently (Home 351px rows vs Lists 170px tiles); Show notes off hides the row note preview while the edit modal keeps its Note field, and Edit item Notes off hides it there instead (Photos/other controls unaffected); Data keeps export/import/delete-all (single confirm) and Factory reset goes through a second modal with a "Type DELETE to confirm" input whose Delete button stays disabled until `DELETE` is typed (red when enabled), then resets to defaults (System/Medium, empty Home); factory-reset and delete-all statuses render as alerts; 0 console errors. All 7 acceptance criteria pass; 1-spec `[x]`, roadmap 015 → done.

[2026-09-17] ~ | Feature 015 - Finly-parity settings refinements
- Appearance (`AppearanceScreen.tsx`): theme options now carry Ionicons `moon` / `sunny` / `phone-portrait-outline` (16px, `c.text`) and are ordered Dark, Light, System; text-size options render a bold "A" glyph at `fs(11/15/19)`.
- Regional: `SettingsPickerRow.tsx` restyled to Finly's bordered select box (label above, value + `chevron-down`, `BUTTON_BORDER_RADIUS`); language options carry a flag via new `FlagIcon.tsx` (native emoji) / `FlagIcon.web.tsx` (react-native-svg UK + Spain, colors in new `constants/flagColors.ts`, so unit tests never load `react-native-svg`). `OptionPickerModal.tsx` now keeps a temporary selection (radio rows with optional leading icon, seeded on open via `useResetOnOpen`) and applies it on a new `confirmLabel` button (Select/Seleccionar) or discards it on Cancel.
- Personalization (`PersonalizationScreen.tsx`): Item display / Edit item are now nested subsections of the Lists screen card (divider + title + "Optional fields" subtitle) using the new `CheckboxRow.tsx` (`checkbox`/`square-outline`, checkbox role) instead of `ToggleRow` (deleted). Config keys unchanged (`showNotes`/`showPhotos`, `editShowNotes`/`editShowPhotos`).
- i18n en/es: added `common_select`, `settings_optional_fields`, `settings_notes`, `settings_photos`; removed `settings_show_notes`, `settings_show_photos`, `settings_edit_notes`, `settings_edit_photos` (both groups reuse Notes/Photos).
- Tests: added `tests/components/CheckboxRow.test.tsx`; updated `tests/screens/settings/{AppearanceScreen,RegionalScreen,PersonalizationScreen}.test.tsx` (icon/order assertions, temp-select + Select/Cancel flow, nested checkbox structure with `getAllByRole('checkbox')`). Suite baseline: 32 files, 248 tests, `npm run test:all` green.
- Verified on web at 375px (verification-loop): Appearance shows the moon/sunny/phone icons (glyph codepoints f460/f5ad/f4b5) with size glyphs at 11/15/19 and Dark selectable; the Regional trigger is a 1px bordered box, the picker shows the UK SVG / Spanish flag with native names, Español only highlights (no apply), Cancel keeps English, Select applies it (drawer → Inicio/Listas/Ajustes) and English reverts; Personalization nests Item display / Edit item with two "Optional fields" subtitles and 4 checkboxes (f21a filled → f593 empty); unchecking Item display Notes hides the row's "View note" while the edit modal keeps its Note field, and unchecking Edit item Notes hides it there instead; Data's typed factory reset stays disabled until `DELETE` (red when enabled); 0 console errors. All 7 acceptance criteria pass; 1-spec `[x]`, roadmap 015 kept done.

[2026-09-17] ~ | Feature 015 - settings layout refinements
- Regional (`RegionalScreen.tsx`): wrapped the picker row in `SettingsSection`, so the screen now shows an uppercase `LANGUAGE` header above the `Language` label (not uppercased) and the bordered dropdown; flags stay emoji on native and the `react-native-svg` fallback on web.
- Personalization (`PersonalizationScreen.tsx`): the Lists screen is now a header (no outer card) plus three background-separated surface cards — Layout, Item display, Edit item — with no divider lines; `settingsStyles.subsection` (`borderTop`) replaced by `groupTitle` / `groupSubtitle`. Home screen card unchanged.
- Appearance: `SelectorInline` wraps each `option.icon` in a fixed 20px icon slot and the size "A" glyph got `lineHeight: 20`, so all six Theme / Text size buttons render at one height (42px on web).
- Tests: `tests/screens/settings/RegionalScreen.test.tsx` asserts the header + label (`getAllByText('Language')` → 2). Suite unchanged: 32 files, 248 tests, `npm run test:all` green.
- Verified on web at 375px (verification-loop): the Regional header computes `text-transform: uppercase` / 12px / `letter-spacing: 1px` while the label stays 14px mixed case, and the picker still shows the UK SVG + Spanish flag with temp-select / Select / Cancel; the Personalization Lists screen renders three cards (`rgb(241,245,249)` surface, `border-top: 0`, 12px radius, 8px gaps); all six Appearance buttons measure 42px; a checkbox toggle persists across navigation; 0 console errors. All 8 acceptance criteria pass; roadmap 015 kept done.

[2026-09-17] ~ | Reactive language labels + Personalization title parity
- New `src/hooks/useLabels.ts`: returns `getLabels(config.language)` from `useConfig()`, so a component that renders translations subscribes to the config and re-renders when the language changes. `src/i18n/index.ts` gained `getLabels(id)` (`t()`/`setLanguage` stay for the non-React caller `utils/backupIO.ts`).
- Fixed the stale-language bug: `SettingsScreen` rendered `t()` without consuming the config, so switching language in Regional left the hub rows in the previous language after going back. Converted every React screen/component from `const labels = t()` to `useLabels()` (`SettingsScreen`, `settings/*`, `ListDetailScreen`, `EditListScreen`, `CreateListScreen`, `ItemRow`, `ListRow`, `ListCard`, `ListsView`, `ListForm`, `ItemFormModal`, `SearchBar`, `PhotoSection`, `SelectSearchHeader`, `SelectToggleButton`, `FullscreenViewer`, `ColorGrid`, `ColorPickerModal`, `ComingSoon`) and `AppNavigator` (`StackHeaderLeft` a11y label, `CustomDrawerContent`, `HomeStack`, `AppDrawer` `drawerLabel`).
- Personalization (`PersonalizationScreen.tsx`): the *Item display* / *Edit item* titles now use the same `settingsStyles.label` as *Layout* (`fs(15)`, weight 600, 10px bottom margin); removed the unused `groupTitle` style.
- Tests: new `tests/hooks/useLabels.test.tsx` (configured language + English default); `tests/screens/SettingsScreen.test.tsx` renders the hub in Spanish under `{ language: 'es' }` (with a `resetStub` `beforeEach`). Suite baseline: 33 files, 251 tests, `npm run test:all` green.
- Verified on web at 375px (verification-loop, fresh IndexedDB): switching Regional → Español updates the drawer (Inicio/Listas/Ajustes), the Settings header (`Ajustes`), the hub rows (`Apariencia`/`Personalización`/`Datos`) and the header drawer button a11y label (`Abrir menú`), and switching back to English reverts all of them without a reload; Personalization computes `font-size: 15px` / `font-weight: 600` / `margin-bottom: 10px` for Diseño, Visualización de elementos and Editar elemento (subtitle stays 13px); 0 console errors. All 9 acceptance criteria pass; roadmap 015 kept done.

[2026-09-17] ~ | Shared form-section typography + heading cleanup
- New `src/components/textStyles.ts`: single source for Finly-parity section titles — `SECTION_TITLE_FONT_SIZE = 15`, `SECTION_SUBTITLE_FONT_SIZE = 13`, `SECTION_TITLE_STYLE = { fontWeight: '600', marginBottom: 10 }`, `SECTION_SUBTITLE_STYLE = { fontWeight: '400', marginBottom: 8 }`, exposed as `textStyles.sectionTitle` / `textStyles.sectionSubtitle` (color/size still applied inline because they depend on theme + text-size).
- `FormField.tsx` labels now use `textStyles.sectionTitle` with `color: c.text` / `fs(15)` (was `c.textSecondary` / `fs(13)` / margin 8), so Create/Edit list `Name` / `Icon` / `Color` and the item modal `Name` / `Notes` labels match Finly's *Categories* / *Day* / *Tags* section titles.
- Settings labels unified on the same token: `SettingsSelectRow` and `PersonalizationScreen` use `textStyles.sectionTitle` / `sectionSubtitle`; removed the now-unused `settingsStyles.label` and `groupSubtitle`.
- Removed the redundant in-body heading from `ListForm` (dropped the `heading` prop, the `<Text>` and `styles.heading`); `CreateListScreen` / `EditListScreen` no longer pass it. The nav header keeps `create_list_title` / `edit_list_title`.
- Tests: dropped the now-invalid `Create list` / `Edit list` body assertions from `tests/screens/CreateListScreen.test.tsx` and `tests/screens/EditListScreen.test.tsx`. Suite baseline unchanged: 33 files, 251 tests, `npm run test:all` green.
- Verified on web at 375px: Create list and Edit list show no in-body heading (only the nav-header title) and compute `Name`/`Icon`/`Color` at `font-size: 15px` / `font-weight: 600` / `rgb(30,41,59)` / `margin-bottom: 10px`; Personalization unchanged (titles 15/600/10, subtitle 13/400/8, uppercase headers 12/600/8); 0 console errors.

[2026-09-22] + | 016-collections — collections grouping, detail screens, and Home add-chooser
- Data layer: new `collections` table (`id`, `name`, `color`, `icon`, `created_at`, `position`) and `lists.collection_id` (nullable FK → `collections.id`) with a `lists_collection_id` index; `SCHEMA_VERSION` becomes 5. Pre-1.0 `migrate()` rebuilds an out-of-date database from the single canonical `createSchema` (drops tables when `user_version > 0`, then recreates) — a real versioned migration chain starts at v1.0.0.
- Drizzle `collections` table + `lists.collection_id` in `src/database/drizzle/schema.ts`; Zod `collectionSchema` and nullable `listSchema.collection_id` in `src/database/schemas.ts`; new `collectionRepo` (create/update/delete/list/existsByName) and `listRepo` deletes keep `collection_id` scoping; backup export includes `collections` and `lists.collection_id`, import restores collections first then lists, `clearDataKeepSettings()` / `resetDatabase()` also clear `collections`; DB drift expectations updated.
- `AppContext` exposes `collections` (`CollectionWithCounts`), `listsByCollectionId`, and `baseLists` (standalone lists); new lists position at `max(collection_id) + 1` (or `max(collection_id IS NULL) + 1` standalone); delete/list logic moves lists into/out of collections.
- Home: *Collections* section (uppercase title) of `CollectionCard` tiles (icon, name, N/total progress) above *Lists*, drag-reorderable via `Sortable.Grid` and disabled during select mode or an active search; search scopes collections by name; FAB now opens an "Add" chooser (`Add collection` / `Add list`).
- Collection detail (`CollectionDetailScreen`): tinted icon badge, colored name, N/total, edit pencil, trash → move-lists-to-Lists or delete-lists-too (single confirm when empty); member-list grid reuses search, select-mode bulk delete, reorder, and empty state; FAB adds a list with `collectionId`.
- Shared `CollectionForm` (name via `validateCollectionName` + debounced duplicate check excluding the edited collection, icon grid, quick/custom color picker) behind `CreateCollectionScreen` / `EditCollectionScreen`; `MAX_COLLECTION_NAME_LENGTH = 100`.
- i18n: `collection_*`, `home_add_collection`, `home_add_choice_title`, `home_section_lists` keys in both `en` and `es`, read via `useLabels()`.
- Tests: Home Add chooser navigations (Create List / Create Collection), collection detail/forms/delete flows, fixture helpers (`setCollections`, `setBaseLists`, `buildList` `collection_id`), dbDrift guard for `collections` + `collection_id`; fixed two stale tests (`ListsView.test.tsx` `onToggleItem`, `HomeScreen.test.tsx` FAB flow). Suite baseline: 33 files, 252 tests.
- Docs: `spec/features/016-collections/1-spec.md` created with 11 acceptance criteria (all passing); roadmap `## 016-collections` added (Status: done) and the former `016-form-typography` renumbered to `## 017-form-typography` (the already-merged branch `feature/016-form-typography` keeps its historical number); `docs/harnesses.md` baseline updated to 33 files / 252 tests.
- Verified on web at 375px, fresh IndexedDB, 0 console errors: Collections section with tiles (icon, name, N/total) opens collection detail; FAB chooser; list created inside a collection updates the tile's progress and never shows as standalone; Create/Edit Collection validate (required/duplicate disabled Create; >100 chars blocked by input `maxLength`) and persist icon+color, Edit prefills and excludes its own name; detail header + member grid + empty-state hint; delete flows (empty single confirm, Move lists to Lists, Delete lists too w/ cascade); drag reorder persisted across reload and disabled during select mode / active (filtering) search; Home search narrows collections by name; select-mode bulk delete of member lists inside a collection; Spanish labels across Home sections, chooser, forms, and collection detail. Final `npm run test:all` green.

[2026-09-22] + | 018-collections-screen — Collections screen, combined select, per-section layouts, detail-header cleanup
- Collections screen: drawer gains a *Collections* entry (`albums-outline`) between Home and Lists opening a `CollectionsScreen` that reuses `ListsScreenBase` in `collections` mode (collections only, grid/list, search by name, drag-reorder, FAB → Create Collection, header select toggle).
- Combined select on Home: select mode applies to collections and standalone lists together; the action bar shows the combined `N selected` count; *Delete* opens the shared `CollectionDeleteModal` (`Delete N collections?`, selected names listed when more than one, *Move lists to Lists* / *Delete lists too*), then falls through to the lists `ConfirmModal` for any still-selected lists (or exits select mode when none remain).
- Per-section layout keys `homeCollectionsLayout` / `homeListsLayout` / `collectionsLayout` / `listsLayout` (DB keys `home_collections_layout` / `home_lists_layout` / `collections_layout` / `lists_layout`; defaults grid/grid/grid/list; legacy `home_layout` ignored on read) with Personalization rows for Home Collections, Home Lists, Collections screen, and Lists screen; Home renders each section with its own variant.
- Detail-header cleanup: list detail trash always present in `headerRight` (search/select only when the list has items); collection detail trash always present (empty → single confirm, non-empty → the chooser).
- i18n: new `collection_delete_many_title` / `collections_empty` (+ hint) / layout and settings keys in en/es. Fixed a Spanish plural bug where `collection_delete_many_title` produced "colecciónes" (now `¿Eliminar N colecciones?`).
- Tests: config layout-key suite, `collectionRepo.deleteMany(ids, mode)` move/cascade contract tests, `CollectionsScreen` (incl. cancel keeps selection + no repo deletes), Home combined-select flow (count combine, move + fallthrough, cascade, cancel), CollectionDetail chooser, ListDetail always-visible trash, updated fixtures. Suite baseline: 37 files, 281 tests, `npm run test:all` green.
- Spec: `spec/features/018-collections-screen/1-spec.md` created (8 acceptance criteria, all passing); roadmap `## 018-collections-screen` added (Status: done).
- Verified on web at 375px with the verification-loop skill: drawer → Collections grid + empty state + FAB; Home combined select (collection + standalone list → "2 selected" → `Delete 1 collection?` → Move lists to Lists → fallthrough `Delete 1 list?`; Delete lists too cascades; Cancel keeps selection and deletes nothing); Personalization shows all 4 layout rows, toggling Collections screen Grid→List swaps to stacked rows and persists across reload; Collections search filters by name (Beta removed on "Al"); drag-reorder (long-press pointer) swaps Alpha/Beta and persists across reload; List detail (empty) shows only trash; Collection detail empty → single confirm, non-empty → chooser; Spanish drawer/labels/layout rows and the corrected `¿Eliminar 2 colecciones?` chooser. 0 console errors.

[2026-09-22] ~ | Collection icon, combined Home empty state, and type badges
- Collection identity icon: replaced the remaining `folder-outline` / `folder-open-outline` icons with `albums-outline` — `AddChooserModal` "Add collection" row, `AppNavigator` Collection detail + Create collection header icons, and the `ListsView` empty states for the Collections screen and collection detail ("No lists yet").
- Home empty state: `ListsView.renderEmpty` now branches on `mode === 'home'` to show a distinct combined empty state (`home-outline` icon + new `home_empty_all` / `home_empty_all_hint` keys — en "No collections or lists yet" / "Tap + to create your first collection or list", es "Aún no hay colecciones ni listas" / "Pulsa + para crear tu primera colección o lista"); the Lists screen keeps the existing lists-only empty state.
- Type badges: new `src/components/TypeBadge.tsx` (neutral `textSecondary` badge, fixed `albums-outline` / `list-outline` icon) wired into `CollectionCard` / `ListCard` (absolute top-right) and `CollectionRow` / `ListRow` (trailing), hidden in select mode so collections and lists are distinguishable in both grid and list layouts.
- Tests: new `tests/components/TypeBadge.test.tsx`; `ListCard.test.tsx` type-badge assertion; `HomeScreen.test.tsx` empty state updated to the combined message + hint. Suite baseline: 38 files, 284 tests, `npm run test:all` green.
- Docs: `spec/features/018-collections-screen/1-spec.md` (section 1 empty-state icon, section 6 i18n keys, new section 7), roadmap 018 bullet, this changelog entry.

[2026-09-22] ~ | Consolidate collections spec docs into 016-collections
- Merged the `018-collections-screen` spec into `spec/features/016-collections/` (the collections implementation feature) and removed the `018-collections-screen` folder.
- `016-collections` now has the full three-document set: `1-spec.md` (merged + type-badge/icon/empty-state polish documented, 17 acceptance criteria), `2-plan.md` (architecture/components/navigation/i18n/data-flow/risks), `3-tasks.md` (full checklist).
- Roadmap: removed the standalone `## 018-collections-screen` entry and folded its bullets into `## 016-collections` (Status: done).

[2026-09-22] ~ | Unified delete modal, trash spacing, accent bars, section-title icons
- Unified combined delete: `ListsScreenBase` now deletes collections and standalone lists in a single modal — the shared `CollectionDeleteModal` chooser when at least one selected collection has member lists (`listsByCollectionId`), or one destructive `ConfirmModal` ("Delete N collections and M lists?") when none do — removing the old second lists-confirm fallthrough and the pointless chooser on empty collections.
- `CollectionDeleteModal` gained a `standaloneListCount` prop and a clarifying message (`collection_delete_standalone_message`) when standalone lists are also selected; new i18n keys `collection_delete_combined_title` / `collection_delete_combined_message` / `collection_delete_empty_many_message` (en/es).
- Detail header: the delete (trash) button now gets extra `marginRight` spacing from the search/select toggles only when those are present (`CollectionDetailScreen`, `ListDetailScreen`).
- Collection visual: `CollectionCard` (top) and `CollectionRow` (left) render a colored accent bar in the collection's color (`overflow: hidden`), reinforcing the container look alongside the `TypeBadge`.
- Home section titles: `ListsView` now shows the *Lists* title whenever Home has standalone lists (not only alongside collections) and both *Collections* / *Lists* titles render a leading type icon (`albums-outline` / `list-outline`).
- Tests: rewrote `HomeSelectionFlow` (chooser move/cascade + empty-collection confirm, both delete standalone lists in one action) and added an empty-collection confirm case to `CollectionsScreen`; `setListsByCollectionId` used to model collections-with-lists. Suite baseline: 38 files, 287 tests, `npm run test:all` green.
- Docs: `016-collections/1-spec.md` (sections 5/8/10/11/12 + acceptance criteria), `2-plan.md` (data flow), `3-tasks.md`, roadmap 016 bullets.

[2026-09-22] ~ | ListlyApp dependencies — Expo SDK 57 patch bump
- Bumped `expo` 57.0.22 → 57.0.24, `expo-image-picker` 57.0.17 → 57.0.19, and `expo-sharing` 57.0.20 → 57.0.21 via `npx expo install --fix`; `npx expo install --check` now reports "Dependencies are up to date".
- `npm run test:all` still green (typecheck + lint + 38 files / 287 tests).

[2026-09-22] ~ | Complete spec docs to the 3-document structure
- Created the missing `2-plan.md` + `3-tasks.md` for seven features that only had `1-spec.md`: 005-settings-screen, 010-bulk-select-delete, 011-item-pictures, 012-reorder-items, 013-edit-list, 014-code-quality, 015-settings-sections (14 files, matching the current code and the `016`/`007` format).
- Flipped stale unchecked tasks/criteria to `[x]`: `009-reorder-lists` `1-spec.md` acceptance criteria + `3-tasks.md`, and `001`/`002`/`003`/`004` `3-tasks.md`.
- Added the missing `## 009-reorder-lists` entry to `spec/constitution/3-roadmap.md` (Status: done).

[2026-09-22] ~ | Refresh tech-stack doc to match current code
- `spec/constitution/2-tech-stack.md`: expanded the "Languages and tools" list with the missing packages (`react-native-sortables`, `react-native-svg`, `expo-image-picker`/`expo-file-system`, `expo-sharing`/`expo-document-picker`, `expo-splash-screen`/`expo-status-bar`, `react-native-web`, `react-native-worklets`, `reanimated-color-picker`) and rewrote the "File structure" tree as a trimmed, corrected view of the actual `src/` tree (renamed/deleted files fixed; collections, settings sub-screens, DB migrations/repos, and newer hooks/components added).

[2026-09-22] ~ | Refresh remaining constitution docs to match current code
- `1-mission.md`: product + goal now mention grouping lists into collections and per-item photos.
- `4-design-system.md`: removed the stale `fs(22)`/`fs(28)` rows and added `fs(24)` (drawer title); corrected screen padding to `12`; added `listColors.ts` and the `albums-outline`/`list-outline` type identity to the icons section.
- `5-validations.md`: added collection-name rules (`MAX_COLLECTION_NAME_LENGTH = 100`, globally-unique duplicate check).
- `6-screens.md`: rewrote from a "planned / not started" draft into the actual 1.0 screens (Home, Lists, Collections, list/collection detail, create/edit forms, Settings hub) with a correct navigation map.
- `7-platform-differences.md`: replaced the "no native-only criteria" note with the real native-only surfaces (item-photo camera capture, native backup share/pick vs web Blob/file-input).

[2026-09-22] + | Feature 017 — copy list to clipboard
- New `src/utils/copyList.ts` (`buildListCopyText(listName, items, withNotes)`) — list name first, then each item in `position` order; done items prefixed `✅ `; notes appended after ` — ` when copying all.
- `ListDetailScreen` header row gains two copy buttons (shown only when the list has items): *Copy names* (`list-outline`) and *Copy all* (`copy-outline`), writing to the clipboard via `expo-clipboard` (`setStringAsync`) with a transient checkmark + "Copied" label (~1.5s).
- i18n: `list_copy_names` / `list_copy_all` / `list_copied` (en/es).
- Tests: `copyList` util (order, `✅` marker, notes, empty list) + `ListDetailScreen` copy flows (hidden when empty, correct clipboard text, confirmation). Suite baseline: 39 files, 295 tests, `npm run test:all` green.
- Spec: `spec/features/017-copy-list/` (1-spec with 7 acceptance criteria, 2-plan, 3-tasks); roadmap `## 017-copy-list` (done) + `6-screens.md` line.
- Verified on web at 375px: copy icons appear with items and are hidden on an empty list; "Copy list" produces `Snacks` / `✅ Milk` / `Eggs` and "Copy list with notes" produces `Snacks` / `✅ Milk` / `Eggs — free-range`; "Copied" feedback appears; 0 console errors.

[2026-09-22] ~ | Feature 017 — clearer copy icons + specific feedback
- Replaced the confusing `list-outline` "Copy names" icon with `copy-outline`, and the "Copy all" icon with `reader-outline` (distinct, not reused by the `ItemRow` note indicator).
- The transient confirmation is now action-specific: "List copied" (names only) vs "List + notes copied" (with notes), replacing the generic "Copied". i18n keys `list_copied` → `list_copied_names` / `list_copied_notes` (en/es).
- Tests: split the confirmation test into the two specific labels. Suite baseline: 39 files, 296 tests, `npm run test:all` green.
- Docs: updated `017-copy-list` 1-spec (icons, feedback, i18n) and 2-plan (i18n + data flow).

[2026-09-22] ~ | Move delete out of detail headers into the Edit screens
- Removed the delete (trash) icon from the `ListDetailScreen` and `CollectionDetailScreen` nav headers, which now show only the search/select toggles (gated on items / member lists). Removed the now-dead list/collection delete flows, `headerActions`/`trashSpacing` styles, and unused repo imports from those screens.
- `ListForm` / `CollectionForm` gained optional `deleteLabel`/`onDelete` props rendering an outlined-red "Delete …" button above Save (create screens unaffected).
- `EditListScreen` now hosts the list delete: confirm → `listRepo.delete` → `refresh()` → `popToTop()`. `EditCollectionScreen` hosts the collection delete: empty → single confirm, non-empty → `CollectionDeleteModal` (move / delete-lists-too) → `collectionRepo.delete(id, mode)` → `popToTop()`.
- Tests: removed the list-delete tests from `ListDetailScreen`, added a delete-flow test to `EditListScreen`, removed the trash/delete tests from `CollectionDetailScreen`, and added `EditCollectionScreen.test.tsx` (empty confirm + move/cascade). Suite baseline: 40 files, 297 tests, `npm run test:all` green.
- Docs: updated `016-collections` (1-spec sections 6/7/8/10 + criteria, plan, tasks), `013-edit-list` (1-spec + plan + tasks), roadmap 013/016 bullets, and `6-screens.md`.

[2026-09-22] ~ | Show a list's collection on the Lists screen
- `ListsView.renderItem` (lists mode) now resolves each list's containing collection and passes it to `ListRow` / `ListCard`.
- `ListRow` and `ListCard` gained an optional `collection` prop: when a list belongs to a collection, a small `albums-outline` icon + the collection name render under the list name in the collection's color (hidden in select mode); standalone lists show no hint.
- Tests: `ListsView` (collection-list shows its collection, standalone doesn't) + `ListCard` (hint shows / hides in select mode). Suite baseline: 40 files, 301 tests, `npm run test:all` green.
- Docs: `016-collections` 1-spec (section 11 + acceptance criterion), `6-screens.md` (Lists screen), roadmap 016 bullet.

[2026-09-22] + | Drag a list into a collection on Home (feature 018)
- `listRepo.moveToCollection(listId, collectionId)` — transactional append-at-end (`COALESCE(MAX(position), -1) + 1` among the target collection's members, then `UPDATE lists SET collection_id, position`).
- `ListsView` (home mode) wraps the content in `Sortable.MultiZoneProvider`, each collection card/row in `Sortable.BaseZone` (`minActivationDistance={8}`), and tracks the dragged list (`draggingListRef` set on the lists-grid `onDragStart`, cleared by a collections-grid `onDragStart` so collection reorders never drop lists). Enter → `hoverCollectionId` (highlight); leave → clear; drop → `moveToCollection` + `refresh()`, with `zoneDropHandledRef` making the grid skip its `reorder` for that drag. Skills note: the ref is intentionally not cleared on list `onDragEnd` because the zone's drop can land after it.
- `CollectionCard` / `CollectionRow` gain a `dropTarget` prop (accent `c.primary` border + primary tint) + `accessibilityHint`; i18n `home_drop_hint` (en/es).
- Tests: `tests/database/listRepo.test.ts` (append at end, empty collection, between collections) + 4 `ListsView` drop-wiring tests (grid + list layouts: highlight on enter, clear on leave/drop, no highlight without a list drag, `moveToCollection(1, 10)` + reorder skipped), `tests/mocks/react-native-sortables.tsx` captures `BaseZone` handlers + grid `onDragStart`. Suite baseline: 41 files, 308 tests, `npm run test:all` green.
- Docs: new `spec/features/018-drag-list-into-collection/` (1-spec with 8 acceptance criteria, 2-plan, 3-tasks), roadmap `## 018-drag-list-into-collection` (in progress), `6-screens.md` Home bullet.

[2026-09-23] ~ | Fix web drop for feature 018 (transactions + refresh ordering)
- engine.ts withTransaction now serializes through a module-level promise chain (transactionChain): on web the grid's reorder and the zone's moveToCollection could run concurrently, nesting BEGIN and crashing sql.js with `cannot start a transaction within a transaction`.
- ListsView drop handler now awaits moveToCollection before refreshing (pendingMoveRef), so the view no longer re-queries the pre-commit DB; handleDragEnd skips the grid reorder while a collection zone is hovered (hoverCollectionIdRef) or a drop move is pending.
- Tests: added the concurrency regression test to listRepo.test.ts (fails pre-fix with the exact browser error, passes post-fix). Suite baseline: 41 files, 309 tests, npm run test:all green.
- Verified on web at 375px (Playwright, CDP touch): dragged Groceries / Todos / Workout onto the Shopping collection (grid card + row layouts) — highlight appears while hovering (accent border + tint) and clears after; each drop removes the list from Home and appends it last in Shopping; reordering collections swaps positions without dropping lists (zone fires with a null dragging ref, no moveToCollection); 0 console errors.
- Docs: 018 1-spec acceptance criteria flipped to [x], roadmap ## 018-drag-list-into-collection (done).

[2026-09-23] ~ | Drag a single list on Home (feature 018 follow-up)
- On Home the lists grid now enables dragging with >= 1 list (sortEnabled = !selectMode && !searching && displayLists.length > (inHome ? 0 : 1)), so a lone list can be dragged and dropped into a collection. Other screens keep the `> 1` reorder guard.
- Tests: added to `ListsView.test.tsx` -- a single Home list is draggable and can be dropped into a collection (`moveToCollection`, reorder skipped), and a single list outside Home keeps sorting disabled.
- Docs: `018-drag-list-into-collection` 1-spec requirement + new acceptance criterion, roadmap 018 bullet, `6-screens.md` Home line.

[2026-09-23] + | Drag a list out of a collection (feature 019)
- New `listRepo.removeFromCollection(listId)`: in a transaction sets `collection_id = NULL` and appends the list at the end of the standalone lists (`MAX(position) + 1` among rows with no collection).
- Collection detail (`ListsView` in collection mode): while a member list is dragged, a `Remove from collection` pill (icon + label) appears above the FAB, wrapped in a `Sortable.BaseZone` inside the existing `MultiZoneProvider`; it highlights while hovered and hides on leave/drop. Dropping on it calls `removeFromCollection` + refresh and skips the grid reorder (same `zoneDropHandledRef` / `pendingMoveRef` wiring as 018). Releasing elsewhere keeps reordering within the collection.
- The members grid now enables dragging with >= 1 list on Collection detail (like Home), so a lone member can be dragged out.
- i18n en/es: `collection_remove_label`, `collection_remove_hint`.
- Tests: `listRepo` (append-at-end, lone member, existing standalones) and `ListsView` (lone-member draggable, target revealed only during a member drag, drop removes + skips reorder, target absent outside collection mode, reorder intact when released elsewhere).
- Docs: new `019-remove-list-from-collection` spec, roadmap entry, `6-screens.md` Collection detail bullet.

[2026-09-23] ~ | Refactor: shared entity form + magic values to constants
- New `src/components/EntityForm.tsx` (generic `<TError extends StringTranslationKey>` name/icon/color form: debounced duplicate check, submit, delete/save buttons) and `src/components/IconGrid.tsx`; `ListForm.tsx` / `CollectionForm.tsx` are now thin wrappers passing their entity-specific validate/existsByName/labels/max-length (public props unchanged), removing ~250 duplicated lines.
- New `src/constants/icons.ts` (`ICONS` map) replacing repeated icon-name literals (`albums-outline`, `list-outline`, `create-outline`, `help-circle-outline`, `arrow-undo-outline`).
- New constants: `ALPHA_SUBTLE`, `HIT_SLOP`, `HIT_SLOP_SMALL`, `FAB_BOTTOM_OFFSET`, `ZONE_MIN_ACTIVATION_DISTANCE` (componentStyles.ts) and `COPY_FEEDBACK_MS`, `PHOTO_QUALITY` (constants/types.ts); replaced the `1500` copy timeout, `quality: 0.7`, `minActivationDistance={8}`, duplicated FAB `bottom: 56`, `0.08` alpha, and `hitSlop={8|4}` literals.
- Replaced remaining `'transparent'` literals with the existing `TRANSPARENT` token (ListCard/ListRow/CollectionCard/CollectionRow/ModalFooter/SelectionCheck/SelectorInline/OptionPickerModal/ListsView).
- Behavior-preserving; `npm run test:all` green (41 files, 319 tests).

[2026-09-23] ~ | Refactor: screen/component de-duplication (Phase 4)
- New `src/components/NotFoundScreen.tsx` (shared missing-entity guard) replacing the identical block in `ListDetailScreen`, `CollectionDetailScreen`, `EditListScreen`, `EditCollectionScreen`.
- New `src/components/DetailHeader.tsx` (icon badge + name + progress + edit pencil, optional `trailing` slot and progress bar) adopted by both detail screens; `ListDetailScreen` passes its copy-actions as `trailing` + `progressPercent`.
- `ListsScreenBase.tsx`: extracted `resetSelectionExtras()` (toggle/exit select) and merged `performCollectionDelete` / `confirmCombinedDelete` into one `runCollectionDelete(mode, closeModal, errorLabel)`.
- `ListsView.tsx`: extracted `performZoneDrop(action)` shared by the collection-hover drop and the remove-from-collection drop.
- Behavior-preserving; `npm run test:all` green (41 files, 319 tests).

[2026-09-23] ~ | Refactor: repository helpers + config/validation (Phase 3 core + Phase 5)
- New `src/database/repositories/shared.ts` with `countsSelection` (`total`/`completed` SQL), `nextPositionSql(column)` (`COALESCE(MAX(...), -1) + 1`), `deletePhotosOfItems(rows)` and `deletePhotosOfLists(listIds)`.
- `listRepo.ts` / `collectionRepo.ts` / `itemRepo.ts` now use the shared helpers (removed the duplicated photo-cleanup function, the `nextPosition` SQL literal and the withCounts aggregate SQL).
- `configDefaults.ts`: dropped the parallel `CONFIG_VALUE_KINDS` map; `decodeConfigValue` derives the value kind from `DEFAULT_CONFIG`.
- `validation.ts`: single `validateName(value, maxLength, isDuplicate)` core behind `validateItemName` / `validateListName` / `validateCollectionName` (public APIs unchanged).
- `useItemPhotos.ts`: extracted `addAsset(asset)` shared by the camera and gallery pickers.
- Behavior-preserving; `npm run test:all` green (41 files, 319 tests).

[2026-09-23] ~ | Refactor: dead-code removal + small de-dup bundle
- Deleted the unused `src/components/ComingSoon.tsx` and its `coming_soon` i18n key (en/es).
- `AppNavigator.tsx`: replaced `HomeNavCapture` / `ListsNavCapture` / `CollectionsNavCapture` with a single `createNavCapture(Screen)` factory.
- `repositories/shared.ts`: added `reorderPositions(orderedIds, updateOne)`; exported `DrizzleDb` from `drizzle/engine.ts`; `listRepo` / `collectionRepo` / `itemRepo` reorder methods now use it (itemRepo keeps its `list_id` guard).
- New `src/utils/set.ts` (`toggleInSet`); used by `useSelectMode.toggleItem` and `ListsScreenBase.toggleCollection`.
- Behavior-preserving; `npm run test:all` green (41 files, 319 tests).

[2026-09-23] ~ | Refactor: split ListsView into a drop-zone hook and components
- New `src/hooks/useCollectionDropZones.ts`: owns the drag-drop state/refs and handlers (`handleListsDragStart`, `handleCollectionsDragStart`, `handleListsDragEnd`, collection zone enter/leave/drop, remove-target enter/leave/drop + `performZoneDrop`).
- New `src/components/RemoveFromCollectionTarget.tsx`: the collection-detail remove pill (`Sortable.BaseZone` stays the outer measured element) and its styles.
- New `src/components/SectionTitle.tsx`: the shared section icon + upper-case label row.
- `ListsView.tsx` now delegates to those (571 -> 399 lines); `ListViewMode` / `ListsViewVariant` still exported from it.
- Behavior-preserving; `npm run test:all` green (41 files, 319 tests).

[2026-09-23] ~ | Refactor: extract AddItemBar from ListDetailScreen
- New `src/components/AddItemBar.tsx` (props `listId`, `existingNames`, `position`, `onAdded`): owns the add-item state, `useItemPhotos`, validation, `itemRepo.create` + reset, and the add row / expandable note / `PhotoSection` markup + styles.
- `ListDetailScreen.tsx` now renders `<AddItemBar />` in place of the inline block and drops the moved state/handler/styles/imports (512 -> 318 lines).
- Behavior-preserving; `npm run test:all` green (41 files, 319 tests).

[2026-09-23] + | Error handling: error boundary, toast feedback, lenient read parsing
- New `src/utils/errors.ts` (`logError`, `runSafely`, `subscribeToErrors`): central error logging + an error-event publisher.
- New `src/components/ErrorBoundary.tsx` (+ themed fallback with a Try again button) mounted in `App.tsx` around `AppShell`; new `src/context/ToastContext.tsx` + `src/components/Toast.tsx` render a transient toast whenever `logError` fires.
- Wired `logError`/`runSafely` through the catch sites (`AppContext`, `ConfigContext`, `EditListScreen`, `EditCollectionScreen`, `AddItemBar`, `ListDetailScreen`, `ListsScreenBase`, `useSelectMode`, `useItemPhotos`, `useCollectionDropZones`, `ListsView`); fixed `performZoneDrop`'s unhandled rejection (now clears `pendingMoveRef` and reports). `DataScreen` inline status and infra paths stay console-only.
- `src/database/validate.ts`: `parseRows` / `parseRowOrNull` are now lenient (skip + `console.warn` an invalid row instead of throwing).
- i18n en/es: `error_generic`, `error_boundary_title`, `error_boundary_message`, `error_boundary_retry`.
- Error scopes are grouped in a typed `ERROR_SCOPE` map (`src/utils/errors.ts`); `logError`/`runSafely` only accept these values.
- Docs: `spec/constitution/5-validations.md` (Zod lenient + new "Error handling" section).
- Tests: `validate.test.ts`, `errors.test.ts`, `ErrorBoundary.test.tsx`; `npm run test:all` green (44 files, 330 tests).

[2026-09-23] + | Collection detail layout setting
- New config key `collectionDetailLayout` (`grid` default / `list`), DB key `collection_detail_layout`; added to `configSchema`, `DEFAULT_CONFIG` and `DB_KEY_MAP`.
- `PersonalizationScreen`: new *Collection detail* section under *Collections screen* with the shared Layout Grid/List selector.
- `CollectionDetailScreen`: passes `config.collectionDetailLayout` as the `ListsView` `variant` (replacing the fixed `grid`).
- i18n en/es: `settings_collection_detail_screen`.
- Tests: `PersonalizationScreen` (new section + key), `CollectionDetailScreen` (list → single column, grid default → multi-column), `schemas`/`dbDrift`/config stub updated.
- Docs: `6-screens.md` and the `015-settings-sections` spec; `npm run test:all` green (44 files, 333 tests).

[2026-09-23] ~ | Polish: uniform ListCard height + Personalization spacing
- `ListCard` gains `reserveCollectionLine`; on the Lists screen grid every card keeps the tallest (icon + name + collection + progress) height, so standalone and collection lists match. Home / Collection-detail cards are unchanged.
- `ListsView` passes `reserveCollectionLine={mode === 'lists'}`.
- `PersonalizationScreen`: 16px spacer between the *Collections* and *Lists* rows of the *Home screen* section, so the *Lists* title is no longer tight under the toggle.
- `npm run test:all` green (44 files, 333 tests); verified on web at 375px (both Lists cards h=147; 16px Home-row gap).

[2026-09-23] ~ | Refactor: group identifier literals into constants (Tier 1)
- `constants/types.ts`: added `LIST_VIEW_MODES` (+ `ListViewMode`) and `COLLECTION_DELETE_MODES` (+ `CollectionDeleteMode`); `LIST_LAYOUTS` reused for the raw `'grid'`/`'list'` literals.
- Replaced the raw list-view mode literals in `ListsView` / `ListsScreenBase` / `HomeScreen` / `CollectionsScreen` / `CollectionDetailScreen` (and the `'move'`/`'cascade'` literals in `collectionRepo` / `EditCollectionScreen`).
- New `constants/text.ts` (`NBSP`) for the `ListCard` filler; new `database/constants.ts` (`DATABASE_NAME`, `DB_STORE_NAME`) removing the duplicated `'Listly.db'` and `'sqlite'` literals (`database.ts`, `sqliteWeb.ts`, `storage/indexedDb.ts`).
- Pure refactor; `npm run test:all` green (44 files, 333 tests).

[2026-09-23] ~ | Fix: hide ListCard reserved collection line on native
- In `ListCard`, the reserved collection slot (standalone lists on the Lists screen grid) is now hidden with `opacity: 0` on the row instead of `color: 'transparent'` on the icon/text, which was not reliably invisible on Android. `color` falls back to `c.textSecondary`; the row still occupies its line so card heights stay uniform.
- Web behavior is unchanged (already invisible); `npm run test:all` green (44 files, 333 tests).

[2026-09-23] ~ | Fix: Toast native-driver warning on web
- `Toast.tsx` now uses `useNativeDriver: isNative` (from `utils/platform`) instead of `true`, removing the web warning "useNativeDriver is not supported because the native animated module is missing"; the native driver is still used on iOS/Android.
- `npm run test:all` green (44 files, 333 tests); web load shows no `useNativeDriver` warning.

[2026-09-23] ~ | Polish: item row (note icon, done style, edit affordance)
- `ItemRow`: removed the descriptive `document-text-outline` note indicator (the tappable note preview remains).
- Done items no longer use a strikethrough; the name stays `textSecondary` and the row gets a faint green wash (`withAlpha(c.green, ALPHA_SUBTLE)`).
- The edit pencil is now a circular button (30x30, primary-tinted) with the `create-outline` icon in `c.primary`.
- Tests: `ItemRow` (no strike-through, green wash, note preview only) and `ListDetailScreen` (note preview assertion) updated; docs `003-list-detail-screen` spec. `npm run test:all` green (44 files, 333 tests).

[2026-09-24] ~ | Docs: 019 retro plan/tasks, verification record, doc audit
- Retro-created `spec/features/019-remove-list-from-collection/2-plan.md` and `3-tasks.md` (all `[x]`), grounded in the shipped code (`listRepo.removeFromCollection`, `RemoveFromCollectionTarget`, `useCollectionDropZones`, `ListsView` collection-mode wiring, `sortEnabled >= 1`); the folder now has the full three-document set.
- `6-screens.md`: List detail bullet updated — done items use the faded secondary-color name + faint green row wash (no strikethrough) and a circular edit button.
- `docs/harnesses.md` "Current suite baseline" refreshed: 33 files / 252 tests → 44 files / 333 tests, enumerating the added suites (utils `errors`/`copyList`; components `TypeBadge`/`ErrorBoundary`; screens `HomeSelectionFlow`/`CollectionsScreen`/`CollectionDetailScreen`/`EditCollectionScreen`; database `validate`/`listRepo`/`collectionRepo`) and the corrected `ItemRow` description.
- `AGENTS.md` + `PROMPT.md`: new feature folders must seed all three docs (`1-spec.md`, `2-plan.md`, `3-tasks.md`) at creation.
- Verified on web at 375px (Playwright, CDP touch) for 019: while dragging a member the "Remove from collection" pill appears (idle opacity 0 → drag opacity 1) above the FAB and highlights on hover (primary border `rgb(8,145,178)` + tint); dropping removes the list and appends it as the last standalone on Home (Milk → Standalone, Milk); a single-member collection can be emptied to the "No lists yet" empty state; releasing a member elsewhere still reorders (Eggs↔Bread swap persisted across reload); the target is absent on Home/Lists/Collections/Settings; 0 console errors.

[2026-09-24] + | Feature 020: Complete all / Clear completed
- `itemRepo.setAllChecked(listId, checked)`: single scoped `UPDATE items SET checked` for one list. `itemRepo.deleteCompleted(listId)`: transactional delete of the list's checked rows + photo cleanup via `deletePhotosOfItems` (same warning-tolerant path as item delete).
- `ListDetailScreen`: new batch toolbar under the header (visible when the list has items and neither select mode nor search is active) with two bounded chips — *Complete all* (`checkmark-done-outline`, disabled when everything is already checked, `ERROR_SCOPE.completeAllItems`) and *Clear completed* (`close-circle-outline`, disabled when nothing is checked, opens a destructive `ConfirmModal` showing the completed count via `item_clear_completed_confirm(done)`; confirm runs `deleteCompleted` under `ERROR_SCOPE.clearCompletedItems`).
- `errors.ts`: new scopes `completeAllItems`, `clearCompletedItems`.
- i18n en/es: `item_complete_all`, `item_clear_completed`, `item_clear_completed_confirm(count)` (plural-aware), `item_clear_completed_message`.
- Tests: new `tests/database/itemRepo.test.ts` (checks/unchecks only the target list; delete removes only the target list's checked items; no-op when nothing is checked) and `ListDetailScreen` additions (toolbar visible with items, hidden on empty/search, complete-all action + inert when all done, clear-completed confirm flow + inert when nothing is checked). `npm run test:all` green (45 files, 344 tests).
- Docs: new `spec/features/020-complete-all-and-clear-completed/` (1-spec, 2-plan, 3-tasks), roadmap entry 020 (done) + 021/022 stubs (not started), `6-screens.md` List detail batch-toolbar bullet; `docs/harnesses.md` suite baseline refreshed to 45 files / 344 tests.
- Verified on web at 375px (fresh IndexedDB) for 020: with items present the toolbar shows Complete all + Clear completed under the header; Clear completed starts disabled (0 checked) and enables after checking Milk (1/3); pressing it opens "Delete 1 completed item?" and confirming removes only Milk (Eggs/Bread remain, 0/2); Complete all checks the rest (2/2, 100%) and turns disabled; the toolbar is absent on the empty list, while searching, and in select mode; clearing the remaining 2 shows the plural "Delete 2 completed items?" and empties the list back to the empty state; Spanish renders "Completar todo" / "Borrar completados" and "¿Eliminar 1 elemento completado?" with the "Los elementos completados se eliminarán permanentemente." body; 0 console errors (only the pre-existing `props.pointerEvents is deprecated` warning from feature 019).

[2026-09-24] + | Feature 020 (follow-up): Uncomplete all
- `ListDetailScreen`: the batch toolbar gains a third bounded chip - *Uncomplete all* (`square-outline`, tinted with the list color) between Complete all and Clear completed; disabled when no item is checked; on press runs `setAllChecked(listId, false)` under `ERROR_SCOPE.uncompleteAllItems`, undoing an accidental Complete all. The row now uses `flexWrap: 'wrap'` so the three chips fit 375px.
- `errors.ts`: new scope `uncompleteAllItems`. i18n en/es: `item_uncomplete_all` ("Uncomplete all" / "Desmarcar todo").
- Tests: `ListDetailScreen` additions - third button shown with items, hidden on empty/search, "unchecks every item" (`setAllChecked(listId, false)`) and "ignores uncomplete all when nothing is checked" (no call). `npm run test:all` green (45 files, 346 tests).
- Docs: 020 spec requirement + acceptance criteria extended (Uncomplete all unchecks all at once; inert at 0 checked), roadmap 020 bullet updated, `docs/harnesses.md` baseline refreshed to 45 files / 346 tests.
- Verified on web at 375px (fresh IndexedDB): the three chips render on one row in English; Uncomplete all is disabled at 0/3, enables after checking Milk+Eggs (2/3), pressing it unchecks both (0/3, all boxes empty) and returns to disabled; in Spanish the toolbar reads "Completar todo" / "Desmarcar todo" / "Borrar completados", and after checking Milk, "Desmarcar todo" unchecks it (0/3) and disables again; 0 console errors (same pre-existing warning).

[2026-09-25] + | Feature 021: Pin/favorite lists and collections
- Schema: `SCHEMA_VERSION 5 → 6`; new `pinned INTEGER NOT NULL DEFAULT 0` columns on `lists` and `collections` (DDL in `001_initial.ts`, Drizzle `.$type<0 | 1>()`, Zod `z.union([z.literal(0), z.literal(1)])`, `List`/`Collection`/`ListWithCounts`/`CollectionWithCounts` types); `create` returns `pinned: 0`, `NewList`/`NewCollection` omit the column.
- Repos: `listRepo.setPinned` + `collectionRepo.setPinned` (scoped `UPDATE`); `list()`/`withCounts()` order by `desc(pinned), position, id` so pinned items float to the top; `moveToCollection`/`removeFromCollection` keep the flag.
- Backup: `pinned` serialized and restored for both tables; lenient `backupPinnedSchema` default 0 so schema-5 backups without `pinned` import with everything unpinned.
- Pin action: `SelectionActionBar` gained optional `onPin`/`pinLabel`/`pinIcon`/`pinAccessibilityLabel` - a star button between Cancel and Delete (disabled at 0 selected, `.actions` now `flexWrap: 'wrap'`); `ListsView` derives `selectedListItems`/`selectedCollectionItems`/`allSelectedPinned` and `handlePinPress` pins all selected lists+collections (or unpins the whole selection when everything is already pinned) under `ERROR_SCOPE.pinLists`/`unpinLists`, then refreshes. Wins on Home, Lists, Collections, and Collection detail (not List detail item select, which passes no `onPin`).
- Star indicator: `ListCard`/`CollectionCard`/`ListRow`/`CollectionRow` render an amber `star` icon (`c.star`, a11y `home_pinned`) inline after the name when `pinned === 1 && !selectMode`.
- Theme: `star` token on both palettes (dark `#F9A825`, light `#F59E0B`); `errors.ts` scopes `pinLists`/`unpinLists`; i18n `select_pin` ("Pin"/"Fijar"), `select_unpin` ("Unpin"/"Desfijar"), `home_pinned` ("Pinned"/"Destacado").
- Tests: repo (setPinned + pinned-first ordering catches the ASC `ORDER BY pinned` bug - now `desc` - create returns 0, move/remove keep flag, unpin restores), backup (pinned round-trip, legacy schema-5 default), new components `SelectionActionBar.test.tsx`/`CollectionCard.test.tsx`/`ListRow.test.tsx` + ListCard star cases, `ListsView` select-flow Pin/Unpin for lists and collections; all list/collection fixtures updated with `pinned`. `npm run test:all` green (48 files, 371 tests).
- Icon semantics polish: the action-bar icon now depicts the *result* of the press, not the current state - **Pin** shows `star`, **Unpin** shows `star-outline` (`ListsView` swap + `SelectionActionBar` default); `ListsView` Pin/Unpin select-flow tests assert the per-state icon via `within()`, spec func. req. 3 and roadmap 021 wording updated. `npm run test:all` still green (48 files, 371 tests).
- Docs: new `spec/features/021-pin-favorites/` (1-spec, 2-plan, 3-tasks), roadmap 021 (done) + 022 schema-bump note (SCHEMA_VERSION 7), `docs/harnesses.md` suite baseline refreshed to 48 files / 371 tests.

[2026-09-25] + | Feature 022: Per-list item sorting on List detail
- Schema: `SCHEMA_VERSION 6 → 7`; `items.updated_at TEXT NOT NULL` added to `001_initial.ts` DDL, Drizzle schema, Zod `itemSchema` (`updated_at: z.string()`), and `Item`/`NewItem` types; no new migration file (canonical pre-1.0 rebuild path only, `dbDrift.EXPECTED_COLUMNS` updated).
- Repos: `itemRepo.create` now returns `updated_at: dbTimestamp()` and its input type omits it (`Omit<Item, 'id' | 'created_at' | 'updated_at'>`); `update`/`toggle`/`setAllChecked`/`reorder` stamp `updated_at` without touching `created_at`.
- Backup: `updated_at` serialized and restored; lenient `backupItemSchema` defaults it to `created_at` so schema-6 backups import (state drawn from a re-exported extracted `itemShape`).
- Sort model: new pure `src/utils/itemSort.ts` - `ItemSortKey` (`manual`/`name`/`created`), `SortDirection` (`asc`/`desc`), `ItemSort`, `DEFAULT_ITEM_SORT` (`manual`, asc), serialized values `manual|name-asc|name-desc|created-asc|created-desc` via `itemSortValue`/`parseItemSortValue`; `sortItems` applies a stable, non-mutating sort (name: case-insensitive `localeCompare` with `numeric: true, sensitivity: 'base'`; created: lexicographic timestamp compare; ties keep position).
- UI (ListDetailScreen): sort pill (`swap-vertical` + mode label + direction arrow + `chevron-down`, primary-tinted when non-manual) in its own row above the batch toolbar (hidden when list empty, during search, or in select mode); `OptionPickerModal` with five one-tap options (Manual / Name Asc/Desc / Created Asc/Desc). `sortEnabled` gates drag-reorder: disabled in non-manual modes, re-enabled on Manual; `Sortable.Grid` receives `data={displayItems}` so sorted modes render the sorted list.
- State: sort is local component state (`ItemSort`), reset to `DEFAULT_ITEM_SORT` when leaving/backing into the list; search keeps the active sort applied to `filteredItems` while the pill hides.
- i18n en/es keys: `item_sort` ("Sort items"/"Ordenar elementos"), `item_sort_manual`, `item_sort_name`, `item_sort_created`, `item_sort_asc` ("Ascending"/"Ascendente"), `item_sort_desc` ("Descending"/"Descendente").
- Tests: new `tests/utils/itemSort.test.ts` (values/default, stable case-insensitive numeric-aware name sort, lexicographic created sort, non-mutating); `tests/database/itemRepo.test.ts` `updated_at` suite (create stamps; update/toggle/setAllChecked/reorder stamp without touching `created_at`); backup schema-7 round-trip + legacy schema-6 default; `schemas.test.ts` missing-`updated_at` rejection; `dbDrift` includes `items.updated_at`; all Item test literals gained `updated_at`; ListDetailScreen sort tests (pill visibility empty/search, name asc + drag disabled via `lastGrid()`, created desc, restore Manual, sort retained in search results). `npm run test:all` green (49 files, 392 tests).
- Verified on web at 375px (fresh IndexedDB, 3-item Groceries list): pill "Sort items: Manual" shown with items / hidden when empty; modal 5 options with radio states; Name Asc → apple, Banana, Cherry / Desc → Cherry, Banana, apple; Created Desc → Cherry, apple, Banana / Asc → Banana, apple, Cherry; search keeps sort with pill hidden and it returns after clearing; re-entering the list resets to Manual; real pointer-drag reorder persists (apple, Banana, Cherry after dragging Banana under apple) and manual order survives a re-entry; Cancel discards; Spanish labels ("Ordenar elementos: Manual", "Completar todo", etc.); pill shows primary tint only in non-manual modes; 0 console errors (same pre-existing warning).
- Docs: new `spec/features/022-item-sorting/` (1-spec verified + criteria flipped, 2-plan, 3-tasks), roadmap 022 (done) + SCHEMA_VERSION 7 + backup-import details, `docs/harnesses.md` suite baseline refreshed to 49 files / 392 tests.

[2026-09-26] ~ | ListlyApp/tests/screens/ListDetailScreen.test.tsx, ListlyApp/tests/mocks/react-native-sortables.tsx
- Fixed the flaky sort-picker tests that intermittently failed CI (`expected [ 'Milk', 'Eggs' ] to deeply equal [ 'Eggs', 'Milk' ]` at the sort-assertion line, and later `[ 'Old', 'New' ]` vs `[ 'New', 'Old' ]`).
- Root causes (two independent, both test-side; app behavior verified correct): (1) the mock `Grid`/`BaseZone` captured props during the render phase, so React 19 interrupted/abandoned renders could corrupt `lastGrid()`/`getZoneHandlers()`; (2) `lastGrid()` order assertions after the picker flow read mock module state that can lag the committed tree when a commit lands outside `act`, while `view` already shows the correct order.
- Fix: mock now writes `lastGridProps`/`lastZoneHandlerProps` in `useLayoutEffect` (commit phase), and the four post-interaction sort-order assertions assert the committed tree order via `view.getAllByText(/^(Milk|Eggs)$/ | /^(Old|New)$/)` instead of `lastGrid()?.data`. Dropped the two post-interaction `lastGrid().sortEnabled` asserts (implied by the pill-label asserts under the test conditions). Also removed a bare `act(() => {})` that desync'd the renderer for subsequent tests. `npm run test:all` green (49 files, 392 tests); ListDetailScreen file stable across 13 consecutive full-file runs.

[2026-09-26] + | Feature 023: Copy lists (duplicate draft + copy items into another list)
- Shared data helper: `src/database/repositories/shared.ts` gains `copyItemsInto(db, sourceListId, targetListId)` - selects the source items ordered by `position`, computes `base = COALESCE(MAX(position), -1) + 1` on the target (`nextPositionSql`), and inserts full-fidelity copies (name, note, checked, pictures) with fresh `created_at`/`updated_at` and `pictures` shared by reference (no filesystem copies).
- Repos: `itemRepo.duplicateItems(sourceListId, targetListId)` wraps `copyItemsInto` in `withTransactionAsync` (FK `ON DELETE CASCADE` makes a missing target roll back the insert); `listRepo.duplicate(id, overrides)` atomically inserts the copy list at the end of its section (standalone end or same collection after members, `pinned: 0`) and calls `copyItemsInto` in the same transaction.
- Utils/i18n/errors: `utils/copyList.ts` gains `makeListCopyName(name, maxLength = MAX_LIST_NAME_LENGTH)` clamping long names so the `" copy"` suffix survives; `errors.ts` scopes `duplicateList` + `copyItemsToList`; `constants/types.ts` `CreateList` params become `{ collectionId?: number; duplicateFromListId?: number } | undefined`; i18n en/es keys `list_duplicate` ("Duplicate list"/"Duplicar lista"), `list_copy_to`, `list_copied_to(name)`, `list_picker_title`, `list_picker_hint`, `list_picker_empty`.
- Duplicate draft: `EditListScreen` gains a *Duplicate list* outline-primary button above the form navigating to `CreateList` with `duplicateFromListId`; `CreateListScreen` reads it, prefills name/icon/color/collection from the source (`initialCollectionId`), and on Save calls `listRepo.duplicate` then `navigation.replace('ListDetail', { listId: created.id })` (holds `collection_id: collectionIdToUse ?? collectionId ?? null`); cancel/back creates nothing.
- Copy-to-list: new `src/components/ListPickerModal.tsx` (ModalShell maxWidth 380, one-tap rows with tinted icon badge + name + chevron, `excludeListId` filters the source, Cancel footer, empty hint `list_picker_empty`); `ListDetailScreen` third compact header action (`git-branch-outline`, hidden when empty, a11y hint) opens it, `handlePickTarget` runs `duplicateItems` under `ERROR_SCOPE.copyItemsToList` and shows transient "Copied to <Target>" with the copy button switching to a green checkmark; copiedAction extended with `'to-list'` + `copiedToName` state.
- Tests: `copyList.test.ts` `makeListCopyName` (suffix + long-name clamp); `itemRepo.test.ts` `duplicateItems` (append in source order with `MAX(position)+1` base, fidelity incl. checked/note/pictures + fresh timestamps, source untouched, empty target from 0, FK rollback); `listRepo.test.ts` `duplicate` (end-of-section placement, items copied, collection member appended after others); `ListPickerModal.test.tsx` (rows + source exclusion, select closes, cancel closes without selecting, empty hint); `CreateListScreen.test.tsx` (mutable route params + prefilled draft, Save → `duplicate` + `navigation.replace`, stays in collection, default create path untouched); `EditListScreen.test.tsx` (duplicate button navigates); `ListDetailScreen.test.tsx` (third action hidden when empty, picker excludes source, select calls `duplicateItems(1,2)` + "Copied to Work Tasks"). `npm run test:all` green (50 files, 411 tests).
- Docs: new `spec/features/023-copy-lists/` (1-spec verified + criteria flipped, 2-plan, 3-tasks); roadmap 023 marked done; `docs/harnesses.md` suite baseline refreshed to 50 files / 411 tests.
- Verified on web at 375px (fresh IndexedDB): Groceries (Milk checked, Eggs + "free-range" note) → Edit List shows *Duplicate list* → draft prefilled "Groceries copy" with cart-outline + #22D3EE selected → renamed/retinted/reiconed to "Groceries Express" (book icon) → Save lands on the new populated list (1/2, Milk checked, Eggs note, source order); cancelling a second draft created nothing (Home still 2 lists); List detail's third "Copy items to another list" icon is hidden when the list is empty and shown otherwise; the picker lists other lists and excludes the source; copying Groceries → Recipes twice produced 2/4 (Milk✓, Eggs+note, Milk✓, Eggs+note) proving append order, checked/note fidelity, and duplicates-allowed; "Copied to Recipes" feedback visible right after the run; 0 console errors (same pre-existing warning).

[2026-09-26] ~ | ListlyApp [023 refinement: duplicate button placement + name dedupe on copy]
- `EntityForm`/`ListForm` gain optional outline-primary `middleLabel`/`onMiddle` slot rendered between the Delete button and the Save button; `EditListScreen` moves *Duplicate list* out of the top bar into that slot (footer now Delete → Duplicate → Save; unused imports/styles removed). Draft flow unchanged.
- `shared.ts` `copyItemsInto` now dedupes by item name: it pre-loads the target's names and skips any source item whose trimmed name matches case-insensitively (same rule as the add-item `existsByName` check); matched target items are never modified (their note/pictures kept even when the skipped source item carries content); repeats within the same copy run are skipped too. `position` advances only on inserted rows so the target stays contiguous after skips. Duplicate-list relies on `copyItemsInto` against a fresh empty list ⇒ never skips anything.
- `itemRepo.test.ts` `duplicateItems` gains 2 tests (case-insensitive skip + target original untouched; batch repeat skipped, contiguous positions). `npm run test:all` green (50 files, 413 tests).
- Specs/docs: 023 1-spec §2/§3 + acceptance criteria now state the dedupe rule (was "duplicates are allowed / no dedupe"); 025 1-spec §2 and roadmap 025 note the merge reuses the same rule (still pending, criteria unchecked); roadmap 023 bullet updated.
- Verified on web at 375px (fresh IndexedDB): Edit List footer now stacked Delete list → Duplicate list → Save (top standalone button removed); Duplicate still opens a prefilled "Recipes copy" draft that saves into a populated copy; copying Groceries (Milk✓ + "source note", Eggs, Bread) into Recipes (had "Milk") produced 0/3 — order Milk, Eggs, Bread, positions contiguous, and the target's original Milk stayed unchecked without a note (skipped source content never merged); repeated full-overlap copies added nothing (Recipes stayed 0/3); "Copied to Recipes" feedback + green checkmark visible on the copy action; picker excluded the source; 0 console errors (same pre-existing warning). Items/spec baseline: 50 files / 413 tests.

[2026-09-27] ~ | ListlyApp [024: move list between collections]
- `EntityForm`/`ListForm` gain an optional `fieldSlot` React node rendered between the color picker and the Delete button; `EditListScreen` uses it to host a Collection selector row (new `src/components/CollectionSelectRow.tsx`: FormField-wrapped pressable with tinted collection icon badge, name or `list_collection_none` label, chevron, a11y label).
- New `src/components/CollectionPickerModal.tsx` (ModalShell maxWidth 380): always lists a *Standalone / No collection* row first, then every collection with icon+color badge, checkmark + `accessibilityState.selected` on the current `collection_id`, one-tap select (id or null) then close, Cancel footer.
- `EditListScreen` wiring: `collectionId` state seeded from `list.collection_id` (unconditional hook before the not-found return); on Save `listRepo.update(id, { name, icon, color })` then, only when changed, `moveToCollection(id, collectionId)` (to a collection) or `removeFromCollection(id)` (to standalone); `refresh()` + `goBack()`; whole save runs under `ERROR_SCOPE.moveList` try/catch (failure logs and keeps the screen).
- i18n en/es keys `list_collection_label` ("Collection"/"Colección"), `list_collection_none` ("Standalone / No collection"/"Independiente / Sin colección"), `list_collection_picker_title` ("Choose a collection"/"Elegir colección").
- Tests: new `CollectionPickerModal.test.tsx` (standalone + collections listed, default standalone selected, current collection marked, select collection/null closes, cancel no-op); `EditListScreen.test.tsx` +7 (current collection/standalone shown in the row, Save into collection calls `moveToCollection`, Save standalone calls `removeFromCollection`, unchanged collection is untouched, failed move keeps the screen). `npm run test:all` green (51 files, 425 tests).
- Docs: roadmap 024 marked done; `docs/harnesses.md` baseline refreshed to 51 files / 425 tests.
- Verified on web at 375px (fresh IndexedDB): Edit List shows *Collection* above Delete (Create List builds standalone lists only); picker lists Standalone + Kitchen + Garden with the current one checkmarked; Save moves Reading into Kitchen appended after Meals; re-saving on the same collection is a no-op (order unchanged); moved Reading into Garden, then back to *Standalone*; long-press drag-in (Reading → Kitchen card) and drag-out (Meals → Remove from collection zone) still work; Spanish UI shows "Colección", "Elegir colección", "Independiente / Sin colección", "Guardar"; 0 console errors (same pre-existing warning).

[2026-09-28] ~ | ListlyApp [025: merge lists]
- Data layer: `src/database/repositories/shared.ts` `copyItemsInto` now returns the copied source item ids; `itemRepo.mergeInto(sourceListId, targetListId)` added — throws on self-merge; inside one `withTransactionAsync`: `copyItemsInto` (full-fidelity copies with the same case-insensitive name-dedupe rule as 023, target items never modified), selects the source rows, deletes photos only of the dedupe-skipped source items (`deletePhotosOfItems`), then deletes the source list row (item rows cascade). Rolls back on failure (missing list, missing target). `errors.ts` gains `ERROR_SCOPE.mergeLists` ("merge lists").
- i18n en/es keys `list_merge_into` ("Merge into…"/"Combinar en…"), `list_merge_confirm` ("Merge"/"Combinar"), `list_merge_confirm_title` ("Merge list?"/"¿Combinar lista?"), `list_merge_confirm_message(count,target,source)`, `list_merged(name)` ("Merged into X"/"Combinado en X"), `list_merge_empty` ("No other lists to merge into"/"No hay más listas para combinar"); `ListPickerModal` gains an `emptyLabel?` prop (defaults `list_picker_empty`) used for the empty state.
- Screen wiring: `ListDetailScreen` shows a *Merge into…* tile as the 4th batch action (visible only when the list has items, inert during search/select modes); tapping opens the list picker excluding the source; picking a target opens a destructive `ConfirmModal` ("Merge N items into <Target> and delete <Source>?" with the total source count, Cancel + Merge, disabled while running); confirming runs `mergeInto` under `ERROR_SCOPE.mergeLists`, `await refresh()`, then `navigation.replace('ListDetail', { listId: target.id, notice: 'merged' })`; the screen shows a transient "Merged into <Target>" label (1500ms, `COPY_FEEDBACK_MS`) when arriving with the `notice` param (`types.ts` `MERGE_NOTICE` + route param type).
- Tests: `itemRepo.test.ts` `mergeInto` (append fidelity/order/count + source deleted; dedupe skip with target untouched; photo cleanup only for skipped, merged copies keep shared photos; self-merge rejects; missing target rollback; empty source no-op) via a `vi.mock` of `../../src/utils/itemPhotos` (real parser, stubbed `deleteItemPhotos`); `ListDetailScreen.test.tsx` +7 (tile hidden when empty / hidden while searching / shown with items, picker excludes self, destructive confirm copy with count/target/source, merge calls `mergeInto` + `refresh` + `replace` with notice, confirm-cancel changes nothing, transient "Merged into" label on arrival); `ListPickerModal.test.tsx` custom `emptyLabel`. `npm run test:all` green (51 files, 440 tests).
- Docs: 025 1-spec acceptance criteria flipped + roadmap 025 marked done; `docs/harnesses.md` baseline refreshed to 51 files / 440 tests.
- Verified on web at 375px (fresh data, built via UI since seed was removed): Groceries (Milk checked, Eggs + "free-range" note, Bread) merged into Recipes (had Milk) — confirmation read "Merge 3 items into Recipes and delete Groceries?", confirming appended Eggs+note and Bread to Recipes (target's Milk untouched, checked source Milk skipped by dedupe → Recipes 0/3), Groceries gone from Home, user landed on Recipes; picker/confirmation cancels changed nothing; "Merged into Recipes" and Spanish "Combinado en Recipes" toasts captured; repeated merges (single-item Test/Temp/Dup/Last/Origen lists) appended contiguous items (Recipes ended 0/8 in order Milk, Eggs+note, Bread, Salt, Pepper, Cocoa, Vinegar, Aceite); Spanish UI verified end-to-end ("Combinar en…", "No hay más listas para combinar", "¿Combinar lista?", "¿Combinar 1 elementos en Recipes y eliminar Origen?", "Combinar", "Cancelar"); 0 console errors (same pre-existing pointerEvents warning). Live photo capture not checkable on web — photo sharing + cleanup semantics covered by `mergeInto` unit tests.

[2026-09-28] ~ | ListlyApp [010/021: selection action bar wrap]
- `SelectionActionBar`: the bar row now wraps (`flexWrap`) and the count/actions can shrink (`flexShrink: 1`; the actions group gets `marginLeft: 'auto'`), so with long labels (Spanish "Fijar/Cancelar/Eliminar", "N seleccionados") and scaled text (Large) the button group drops to a second line, right-aligned, instead of overflowing — the last button (Delete/Eliminar) is no longer clipped.
- No repo/schema/i18n changes; `SelectionActionBar.test.tsx` unchanged. `npm run test:all` green (51 files, 440 tests).
- Docs: requirement bullets + acceptance criteria added to 010 and 021 specs; roadmap 010/021 notes updated.
- Verified on web at 375px (fresh IndexedDB, data built via UI, Spanish + Large text): Home select mode with a collection + 2 lists selected shows "3 seleccionados" with Pin/Cancel on the first row and the red Delete wrapped to the second row, all inside the 375px viewport (right edge 347px, 0 horizontal overflow); List detail (1 item selected) keeps Cancel+Delete on one row (right edge 359px); 0 console errors (same pre-existing pointerEvents warning).

[2026-09-28] ~ | ListlyApp [deps: expo 57.0.25 patch bump]
- `npx expo install --fix`: `expo` `~57.0.24` -> `~57.0.25`, `expo-image-picker` `~57.0.19` -> `~57.0.20`, `expo-sharing` `~57.0.21` -> `~57.0.22` (SDK 57 patch releases; `package.json` + `package-lock.json` updated, 8 packages changed).
- `npx expo install --check` reports "Dependencies are up to date".
- `npm run test:all` green (51 files, 440 tests). Web smoke at 375px: app boots and Home renders with data, 0 console errors, no horizontal overflow. Expo Go / web, so no native rebuild needed.

[2026-09-28] ~ | ListlyApp [021: pin star visible in select mode]
- `ListCard` / `ListRow` / `CollectionCard` / `CollectionRow`: the amber `home_pinned` star now renders whenever `pinned === 1` (dropped the `&& !selectMode` gate), so pressing Pin/Unpin from the select-mode action bar shows/removes the star on the selected cards/rows immediately, without leaving select mode. Pinned items still float to the top on refresh (unchanged).
- Tests: `ListCard.test.tsx` / `ListRow.test.tsx` / `CollectionCard.test.tsx` star assertions flipped from "hidden in select mode" to "kept visible in select mode". `npm run test:all` green (51 files, 440 tests).
- Docs: 021 spec requirement + tests bullet + new acceptance criterion; roadmap 021 note.
- Verified on web at 375px (Spanish + Large text): Home select mode with 1 collection + 1 list selected shows 0 stars before Pin; pressing "Fijar" shows 2 amber stars instantly (Col + Uno) and floats them to the top of their sections while the bar flips to "Desfijar"; pressing "Desfijar" removes both stars immediately; 0 console errors.

[2026-09-28] ~ | ListlyApp [010: selection action bar button order]
- `SelectionActionBar`: button order changed to destructive-first — **Delete → Pin (when present) → Cancel** (was Pin → Cancel → Delete). Delete gets an extra `marginRight` to separate it from the safe actions; no color/size changes. Restores the 010 spec wording ("count, delete, cancel") and keeps 021's "Pin between Delete and Cancel". Applies to both usages: lists/collections = `Delete · Pin · Cancel`, items = `Delete · Cancel`.
- Tests: existing assertions query by accessibility label, so order changes are unaffected. `npm run test:all` green (51 files, 440 tests).
- Docs: 010 spec gains a button-order requirement + acceptance criterion; roadmap 010 note.
- Verified on web at 375px: lists/collections bar (Spanish + Large) shows "Eliminar · Fijar" on the first row and "Cancelar" wrapped to the second, in that left-to-right order, 0 horizontal overflow; List detail item bar shows "Eliminar · Cancelar" on one row; 0 console errors.

[2026-09-28] ~ | ListlyApp [refactor: flag helpers for 0/1 columns]
- New `src/utils/flags.ts` exporting `Flag` (`0 | 1`), `isOn(flag)` and `toFlag(value)`; the UI read-sites now call `isOn(...)` instead of `pinned === 1` / `checked === 1` in `ListCard`, `ListRow`, `CollectionCard`, `CollectionRow`, `ListsView` (`allSelectedPinned`), `ItemRow` (`isDone`), `ListDetailScreen` (`done` count) and `copyList`.
- Repo write-sites (`setPinned`, `itemRepo.toggle`) and the `0 | 1` storage types (Zod/Drizzle/`database/types.ts`) are intentionally unchanged — the literal flag representation stays at the storage boundary.
- Tests: new `tests/utils/flags.test.ts` (`isOn`/`toFlag` + round-trip). `npm run test:all` green (52 files, 443 tests).
- Docs: changelog only (pure refactor; no spec/behavior change).
- Verified on web at 375px: Home renders, pin/unpin via the select bar still shows/removes the star (1 -> 0), List detail renders the checked progress; 0 console errors.

[2026-09-28] ~ | ListlyApp [023: clarify copy-to-list action]
- `ListPickerModal`: new optional `subtitle` prop rendered under the title (`c.textSecondary`, `fs(13)`), so a picker can explain its intent to sighted users (previously only available as an accessibility hint).
- `ListDetailScreen`: the copy-to-list header action swaps `git-branch-outline` for `duplicate-outline` (distinct from the `copy-outline`/`reader-outline` clipboard actions) and its picker now uses the descriptive title `list_copy_to` plus the new `list_copy_picker_subtitle`.
- i18n en/es: `list_copied_to` reworded to name the result ("Items copied into \"<Target>\"" / "Elementos copiados en \"<Destino>\""); new `list_copy_picker_subtitle`.
- Tests: `ListPickerModal.test.tsx` subtitle render/absence case; `ListDetailScreen.test.tsx` feedback assertion updated. `npm run test:all` green (52 files, 444 tests).
- Docs: 023 spec §2/§4 + acceptance criterion; roadmap 023 note.
- Verified on web at 375px (Spanish): the copy picker shows title "Copiar elementos a otra lista" + subtitle "Esta lista se mantiene; sus elementos se añaden a la lista que elijas (los que ya existan se omiten)."; selecting "Dos" shows the toast `Elementos copiados en "Dos"`; 0 console errors.

[2026-09-28] ~ | ListlyApp [020/022: single-row list toolbar]
- `ListDetailScreen`: removed the dedicated `sortRow`; the item sort pill is now the first chip of the shared `batchRow` (with an extra `marginRight` to separate it from the bulk actions) so the toolbar no longer wastes a whole line on sort alone.
- Shortened the bulk-action visible labels (en `All` / `None` / `Clear`, es `Todo` / `Nada` / `Limpiar`) with new full-name accessibility labels (`item_*_a11y`), so 5 labeled chips fit **two rows** at 375px in both languages (previously 3 rows). Bulk behavior unchanged.
- i18n en/es: `item_complete_all` / `item_uncomplete_all` / `item_clear_completed` shortened; added `item_complete_all_a11y`, `item_uncomplete_all_a11y`, `item_clear_completed_a11y`.
- Tests: existing assertions query the accessibility labels (unchanged), so they stay green. `npm run test:all` green (52 files, 444 tests).
- Docs: 020 spec §1/§3 + acceptance criteria; 022 spec §1; roadmap 010/020/022.
- Verified on web at 375px: English/Medium `Manual · All · None` / `Clear · Merge into…` (2 rows); Spanish/Medium `Manual · Todo · Nada` / `Limpiar · Combinar en…` (2 rows); no horizontal overflow; 0 console errors.

[2026-09-28] ~ | ListlyApp [020/022/025: two-row toolbar + warning token]
- `ListDetailScreen`: the item toolbar is now two explicit rows — Row 1 = sort pill + *Merge into…*, Row 2 = All / None / Clear — instead of a single wrapping row. Merge moves out of the bulk trio and next to the sort control, away from the item-state toggles (reduces mis-taps next to Clear).
- `constants/themes.ts`: new `warning` palette token (dark `#F9A825`, light `#F59E0B`) added to `ColorPalette` + both palettes; the *Merge into…* pill (icon, text, border) now uses `c.warning`, distinct from the primary-blue view actions and from red (pure-delete) semantics — merge deletes the source list but preserves its items in the target.
- No repo/schema/i18n change. `npm run test:all` green (52 files, 444 tests).
- Docs: 4-design-system palette (incl. the previously-missing `star`); 020 spec §1 + criteria; 022 §1; 025 §1 + criterion; roadmap 010/020/022/025.
- Verified on web at 375px: light theme `Manual · Combinar en…` (amber `#F59E0B`) / `Todo · Nada · Limpiar`; dark theme merge `#F9A825` legible; two rows in en/es; no overflow; 0 console errors.

[2026-09-28] fix | ListlyApp [photo cleanup on list/collection delete]
- Fix a photo leak: deleting a list (or a collection with its lists) removed the rows first and *then* queried `items.pictures`, so the cascade had already erased the rows and no photo files were ever cleaned up.
  - `shared.ts`: replaced `deletePhotosOfLists` with `picturesOfLists(db, listIds)` that gathers the pictures *before* the delete.
  - `listRepo.delete` / `deleteMany`: gather the target items' pictures inside the transaction, delete the list(s), then run `deletePhotosOfItems` after commit (file IO stays outside the transaction).
  - `collectionRepo.delete` / `deleteMany` (cascade): same — gather member lists' item pictures inside the transaction, then clean up after commit; move mode is unaffected (lists survive).
- Tests: `listRepo.test.ts` +2 and `collectionRepo.test.ts` +2 regression cases with real `pictures` JSON (assert the exact URIs are cleaned and unrelated lists' photos are untouched), mocking `deleteItemPhotos` like the merge tests. `npm run test:all` green (52 files, 448 tests).
- No schema or behavior change beyond correct cleanup; `SCHEMA_VERSION` unchanged.

[2026-09-28] fix | ListlyApp [deep-copy item photos on duplicate/copy/merge]
- Fix a data-integrity bug: duplicated / copied / merged items reused the *same* image file URIs. Removing a photo in one list called `deleteItemPhotos`, which deleted the shared file and silently broke the photo in the other list.
  - `utils/itemPhotos.ts`: added `copyItemPhotoToStorage(src)` (shared by the picker) and `duplicateItemPhotos(photos)` — copies each non-`data:` file to a fresh `item_photo_*.jpg` and returns the new URIs; web `data:` URLs are kept inline (sharing is harmless there). Per-photo failures fall back to the original URI with a warning.
  - `repositories/shared.ts` `copyItemsInto`: each copied row now stores `duplicateItemPhotos(row.pictures)` instead of the source's URIs.
  - `itemRepo.mergeInto`: since merged copies now own duplicate files, the source's originals are all deleted on merge (previously only the dedupe-skipped items' photos were cleaned). The target's existing items are never touched.
  - `hooks/useItemPhotos.ts` now reuses `copyItemPhotoToStorage` for the picker path (no behavior change).
- Tests: `itemRepo.test.ts` merge/duplicate cases assert `duplicateItemPhotos` is called and copies carry `copy-of-` URIs while the source keeps its own; the merge-cleanup case asserts all source photos are deleted and the target's are untouched. `listRepo.test.ts` duplicate case updated for copied URIs. `npm run test:all` green (52 files, 449 tests).
- Docs: 023 §3 and 025 §2 wording ("photo blobs shared" -> deep-copied); roadmap 023 note. No schema change (`SCHEMA_VERSION` unchanged).

[2026-09-28] fix | ListlyApp [item edit modal resets while open]
- Fix: the item edit modal reset its fields whenever the parent re-rendered. `ListDetailScreen` passed `initialPhotos={parseItemPhotos(...)}`, a new array each render, and `ItemFormModal`'s effect depended on that identity — so any re-render (e.g. an unrelated state change) wiped the user's in-progress name/note/photos.
  - `ItemFormModal`: the reset effect now runs only on the `visible` transition (opening the modal) and reads the current initial values through a ref, so changing prop identity while open no longer resets the form.
- Tests: `ItemFormModal.test.tsx` new case — type a name, re-render with a fresh `initialPhotos` array, assert the input is preserved and `setPhotos` is not called again. `npm run test:all` green (52 files, 450 tests).

[2026-09-28] fix | ListlyApp [await writes before refresh]
- Fix a race: several flows fired a repository write and immediately called `refresh()` without awaiting the write, so `refresh` could read the pre-write state (stale order/contents until the next focus).
  - `utils/errors.ts`: added `runSafelyAsync(action, scope)` — awaits the action, routing failures to `logError` (keeps `runSafely` for fire-and-forget callers).
  - `ListDetailScreen`: item reorder and copy-to-list now `await runSafelyAsync(...)` before `refresh()`.
  - `ListsView`: collection reorder awaits before refresh.
  - `useCollectionDropZones`: list reorder on drag-end awaits before refresh.
- Tests: `ListDetailScreen.test.tsx` new case with a deferred `reorder` promise asserts `refresh` is not called until the write resolves. `npm run test:all` green (52 files, 451 tests).
- No behavior change on success; only the ordering of the read relative to the write.

[2026-09-28] fix | ListlyApp [handle photo-picker and clipboard errors]
- Fix unhandled promise rejections in the photo flows: `useItemPhotos.handleTakePhoto` / `handlePickFromGallery` called the permission and launch APIs without a `try/catch`, so a denied/failed camera or gallery launch surfaced as an unhandled rejection instead of going through the app's error path.
  - `hooks/useItemPhotos.ts`: both handlers now wrap the permission + launch in `try/catch` -> `logError(ERROR_SCOPE.addPhoto, err)`; `handleRemovePhoto` wraps the file delete -> `logError(ERROR_SCOPE.removePhoto, err)` (state still updates so the photo disappears from the UI).
  - `screens/ListDetailScreen.tsx`: the clipboard write in `copyList` now `.catch(...)` -> `logError(ERROR_SCOPE.copyToClipboard, err)`.
  - `utils/errors.ts`: new `ERROR_SCOPE.removePhoto` and `ERROR_SCOPE.copyToClipboard`.
- Tests: new `tests/hooks/useItemPhotos.test.ts` (camera permission rejection, gallery launch rejection, denied permission does not launch) — mocks `expo-image-picker` via `vi.hoisted`. `npm run test:all` green (53 files, 454 tests).

[2026-09-28] ~ | ListlyApp [refactor: shared tile internals]
- Extracted the duplicated internals of the four tile components (`ListCard`, `ListRow`, `CollectionCard`, `CollectionRow`) into a new `src/components/Tile.tsx`:
  - `TileShell` — owns `SortablePressable` + the selection border styles, `accessibilityRole`/`accessibilityState`/`accessibilityLabel` (and optional `accessibilityHint`/`dropTarget`) so the a11y + selection wiring lives in one place.
  - `TileName` (name + pinned star, parameterized font/star size), `TileCollection` (collection line with reserve), `TileProgress` (completed/total), `TileBadge` (circular icon badge), `TileIcon`, plus shared `tileStyles`.
- The four components now compose these helpers and keep only their own layout container (card vs row padding/gap/radius, accent bar, `nameColumn` for the list row). No props, behavior, colors, or a11y labels changed.
- `npm run test:all` green (53 files, 454 tests) with the existing tile/a11y/star/drop-hint tests unchanged. Lint + typecheck clean.
- Verified on web at 375px (dark theme): Home grid tiles, Lists rows (icon badge, progress, type badge), and select mode (selection border + check overlay on the icon, pinned star, action bar) all render identically; 0 console errors.
- No spec/roadmap change (pure refactor).

[2026-09-28] ~ | ListlyApp [refactor: shared picker modal chrome]
- Extracted the duplicated picker chrome into `src/components/PickerModal.tsx`:
  - `PickerModal` — `ModalShell` (maxWidth 380, padding 20) + centered `fs(18)` title + optional subtitle + a `ScrollView` for rows + a footer slot.
  - `PickerRow` — the shared row (leading node | flex label with selected tint | trailing node) with `accessibilityRole="button"` and `accessibilityState={{ selected }}`; optional `selectedTint` reproduces the collection picker's highlighted row.
  - `pickerStyles` — shared `row`/`label`/`iconBadge`/`leading`/`footer` styles.
- `ModalFooter`: `confirmLabel` is now optional — when omitted it renders a single full-width Cancel button (used by the list/collection pickers, matching their previous single-button footer). Existing callers pass `confirmLabel`, so behavior is unchanged.
- Refactored `ListPickerModal`, `CollectionPickerModal` and `OptionPickerModal` to compose `PickerModal`/`PickerRow` (list + collection pickers use a single-Cancel footer; the option picker keeps Cancel + Confirm). Removed ~200 lines of duplicated styles/markup. No prop-signature, i18n, or visual changes.
- `npm run test:all` green (53 files, 454 tests); lint + typecheck clean.
- Verified on web at 375px (dark theme, Spanish): copy-to-list picker (title + subtitle + icon badge row + chevron + single Cancel), sort option picker (radios + tinted selected label + Cancel/Seleccionar), collection picker (standalone row selected with tint + checkmark + Cancel). 0 console errors.
- No spec/roadmap change (pure refactor).

[2026-09-28] ~ | ListlyApp [refactor: shared repository helpers]
- Added two helpers to `src/database/repositories/shared.ts`:
  - `countRows(db, table, conditions)` — the `SELECT COUNT(*) ... WHERE and(...conditions)` used by every `existsByName`.
  - `nextPosition(db, table, positionColumn, where?)` — the `COALESCE(MAX(position), -1) + 1` read (wraps the existing `nextPositionSql`).
- Replaced the duplicated bodies:
  - `existsByName` in `listRepo` / `collectionRepo` / `itemRepo` now build their `conditions` and delegate to `countRows`.
  - The next-position block (previously repeated in `listRepo.create`, `listRepo.duplicate`, `listRepo.moveToCollection`, `listRepo.removeFromCollection`, `collectionRepo.create`, and `copyItemsInto`) now calls `nextPosition`.
- No public method signatures, SQL semantics, casing, or defaults changed. No schema/i18n/spec change.
- `npm run test:all` green (53 files, 454 tests); lint + typecheck clean.
- Verified on web at 375px (Spanish): creating a list appends it (position), and a duplicate list name is rejected (existsByName). 0 console errors.

[2026-09-28] ~ | ListlyApp [refactor: shared select/search header hook]
- New `src/hooks/useSelectSearchHeader.tsx`: centralizes the header wiring repeated across screens — the `toggleSearch` callback (guards on select mode, clears the query when closing) plus the `navigation.setOptions({ headerRight })` effect and its `headerRight: undefined` cleanup effect.
- `ListDetailScreen`, `ListsScreenBase` and `CollectionDetailScreen` now call the hook instead of each declaring `toggleSearch`, the `setOptions` effect, and the cleanup effect (removed ~40 duplicated lines across the three screens). Each screen keeps its own `searchActive`/`query` state and passes its `visible`/`showSelect`/`showSearch` flags and select-toggle handler.
- No behavior change: same guards, same query clearing, same header visibility conditions, same unmount cleanup. `SelectSearchHeader` unchanged.
- `npm run test:all` green (53 files, 454 tests); lint + typecheck clean.
- Verified on web at 375px (Spanish): Home / Lists / List detail headers show select + search only with data; opening and closing search works (query clears); entering/exiting select mode from the header works. 0 console errors.
- No spec/roadmap change (pure refactor).

[2026-09-28] ~ | ListlyApp [polish: tokens, text scaling and a11y]
- `utils/platform.ts`: removed the unused `isIOS` / `isAndroid` exports (only `isWeb` / `isNative` are used).
- `components/settings/FlagIcon.web.tsx`: replaced the four hardcoded `#fff` flag strokes/fills with the `WHITE` theme constant.
- Text scaling: the hardcoded `lineHeight` values that ignored the user's text-size preference are now scaled via `fs()` — `ItemRow` note preview (`fs(18)`), `NoteViewer` note text (`fs(22)`). (`AppearanceScreen`'s size-preview glyph keeps a fixed line height on purpose, since it is a non-scaling preview.)
- Accessibility: added the missing `accessibilityRole="button"` to `Fab` and the `SearchBar` close button; added `accessibilityLabel` to the `PhotoSection` take-photo / gallery options.
- `ColorGrid`: swatches now expose the `button` role and human-readable color names instead of raw hex. New i18n keys (en/es) `color_cyan/red/green/amber/pink/lime` + `color_custom`, mapped via `QUICK_COLOR_LABELS` in `constants/listColors.ts`; the custom swatch and the "+" use `color_custom` / `color_grid_more`.
- Tests: `ColorGrid.test.tsx`, `CreateListScreen.test.tsx`, `EditListScreen.test.tsx` updated to query swatches by their new color-name labels. `npm run test:all` green (53 files, 454 tests); lint + typecheck clean.
- Verified on web at 375px (Spanish): Create List shows the color swatches labeled Cian/Rojo/Verde/Ámbar/Rosa/Lima + "Más colores"; the FAB exposes `role="button"`; 0 console errors.
- No spec/roadmap change (polish refactor).

[2026-09-28] test | ListlyApp [hook tests + unused i18n keys]
- Tests: new `tests/hooks/useSelectMode.test.ts` (7 cases: idle state, enter/exit select mode clears selection, item toggle, open/close delete confirm, confirmDelete calls `deleteMany` + exits + runs `afterDelete`, failure logs and still exits) and `tests/hooks/useCollectionDropZones.test.ts` (8 cases: reorder on plain drag end, `removeTargetActive` from `inCollectionDetail`, hover tracking only while dragging, zone drop → `moveToCollection` + refresh, remove-zone drop → `removeFromCollection`, handled-drop and hover-drag-end skip reorder, move failure logs). `npm run test:all` green (55 files, 469 tests); lint + typecheck clean.
- i18n: removed the unused keys `collection_delete_title` and `list_picker_title` from `en.ts` and `es.ts` (no references in `src/`).
- No production behavior change.

[2026-09-28] ~ | ListlyApp [refactor: extract ListDetail flow hooks]
- Split the state and flows of `ListDetailScreen` (625 -> 517 lines) into five focused hooks under `src/hooks/`, leaving the JSX in place:
  - `useItemSort` — sort mode + modal state, `displayItems`, sort options/labels (uses the item-sort utils and theme icons).
  - `useClipboardCopy` — clipboard copy (names / with notes), copy-to-list, transient feedback state and timeout cleanup.
  - `useMergeFlow` — merge picker/target/busy state, the "Merged into" notice effect, and `doMerge` (navigates via `replace`).
  - `useItemEditing` — edit form state, `editingExclusiveNames`, `saveEdit`, `deleteItem`.
  - `useBatchItemActions` — Complete all / Uncomplete all / Clear completed and the clear-completed confirm visibility.
- No behavior, props, or i18n changes; the screen keeps its render tree, `useSelectMode`, `useSelectSearchHeader`, drag ordering, and all modals.
- `npm run test:all` green (55 files, 469 tests); lint + typecheck clean.
- Verified on web at 375px (Spanish): sort modal, copy-names feedback, Complete all / Uncomplete all, merge picker, item edit modal, and select mode all work; 0 console errors.
- No spec/roadmap change (pure refactor).

[2026-09-28] fix | ListlyApp [hide cross-list actions without a target]
- Fix a dead-end: with a single list in the app, the *Copy items into another list* header icon and the *Merge into…* pill were shown but their pickers had nothing to select.
  - `ListDetailScreen`: added `hasOtherLists = lists.some(l => l.id !== listId)`; the copy-to-list header icon and the *Merge into…* pill now render only when another list exists (clipboard *Copy* / *Copy with notes* stay). Derived from the global lists, so they reappear automatically once a second list is created (or the other is deleted).
- Tests: `ListDetailScreen.test.tsx` updated the merge-visibility cases to provide a second list, plus new cases — hidden with one list (both actions), shown with two. `npm run test:all` green (55 files, 471 tests); lint + typecheck clean.
- Docs: 023 §2 + criterion, 025 §1/§3 + criterion, roadmap 023/025 notes.
- Verified on web at 375px (fresh IndexedDB): with a single list the copy-to-list icon and merge pill are absent (clipboard copy still present); after creating a second list both appear again. 0 console errors.

[2026-09-28] feat | ListlyApp [026: numeric lists]
- New list kind: `lists.kind` (`'standard'` | `'numeric'`), chosen via a **Type** selector in Create List and changeable in Edit List (`KindSelectRow` → `SelectorInline`). The selector sits directly under **Name** (`EntityForm` gained an optional `kindSlot`, rendered between the Name and Icon fields). `listRepo.create/duplicate/update/withCounts` carry `kind`.
- Numeric items: `items.amount_minor` (INTEGER minor units, nullable) and `items.quantity` (INTEGER, default 0); `SCHEMA_VERSION` 7 → 8 (DDL, Drizzle, Zod, types). `utils/numeric.ts` (parse/format/clamp/lineTotal/sumTotals) does all arithmetic in integer minor units (cap 999,999.99 / quantity 0..99,999, qty starts at 1).
- UI (numeric lists only): `AddItemBar` gains an Amount input + `QuantityStepper` (+/−) + read-only line total; `ItemRow` shows `amount × qty` and the line total; `ItemFormModal` gains Amount + Quantity. `DetailHeader` shows two read-only rows — **Total** (all items) and **Done** (checked only). Standard lists render exactly as before.
- Cross-list: `copyItemsInto` carries `amount_minor`/`quantity` (any kind into any kind); `listRepo.duplicate` copies the source kind.
- Backup: `backup.ts` round-trips `kind` + numeric fields; older backups import as `standard` / null / 0.
- Amount input is sanitized live (`sanitizeAmountText`): only digits and a single decimal point, ≤2 decimals, integer part capped at 6 digits — invalid keystrokes are rejected instead of silently stripped/merged (`123bgbv456` no longer becomes `123456`).
- i18n en/es: `list_kind_label`, `list_kind_standard`, `list_kind_numeric`, `item_amount_label`, `item_quantity_label`, `item_line_total_label`, `list_total_label`, `list_done_total_label`.
- Tests: `numeric.test.ts` (7), `itemRepo` numeric fields (3), `listRepo` kind (2), backup round-trip + legacy numeric (2), `ListDetailScreen` numeric (3). `npm run test:all` green (56 files, 488 tests); lint + typecheck clean.
- Docs: new `spec/features/026-numeric-lists/` (1-spec/2-plan/3-tasks) + roadmap entry.
- Verified on web at 375px (fresh IndexedDB): created a numeric list via the Type selector, added an item (Amount 1.50, qty 2) → line total 3.00, header Total 3.00 / Done 0.00; checking it moved Done to 3.00; a standard list shows no Amount/Total rows; 0 console errors.

[2026-09-28] spike | ListlyApp [027: pre-spec crypto spike for locked lists]
- Throwaway spike (no product code) to de-risk feature 027 (locked lists / encrypted vault) before writing the spec: throwaway `ListlyApp/spike/vaultSpike.ts` + `spike/VaultSpikeScreen.tsx` wired temporarily as the stack's `initialRouteName` (navigator + `RootStackParamList` `VaultSpike` route), all reverted and the `spike/` folder deleted after the measurements.
- Web (browser/jsdom-free real browser): expo-crypto AES-GCM primitives + `getRandomBytesAsync` + iterated-SHA-256 KDF all pass (salt, 256-bit key import from derived bytes, verifier, unicode round-trip, wrong-passphrase and GCM-tamper rejection); KDF iterated SHA-256 50k = 250 ms, 120k = 557 ms.
- Native (Android emulator `finly_test`, `sdk_gphone64_x86_64` API 35, x86_64) via Expo Go 57 → the AES module **is** bundled in Expo Go: all functional checks pass, but the iterated-SHA-256 KDF is ~60x slower than web (each `digestStringAsync` is a JS↔native bridge round-trip): 50k = 15 s, 120k = 36 s. Option A (pure-JS PBKDF2-HMAC-SHA256 via `@noble/hashes`) was also measured and rejected: 100k = 20 s, 600k = 123 s.
- Option B (`react-native-quick-crypto`, JSI/Nitro native PBKDF2) measured on the dev build: **sha256 600k = 52 ms**, **sha512 600k = 165 ms** (~3,000x faster than pure JS, ~8,000x faster than the bridge loop) — all checks pass including a native-derived-key + AES round-trip. Decision: **PBKDF2-HMAC-SHA-512 with 600,000 iterations** (digest + count stored per vault row for future upgrades); this **requires a development build** (quick-crypto cannot run in Expo Go); web will branch to `crypto.subtle` PBKDF2.
- Deps: added `react-native-quick-crypto ^1.1.7` + `react-native-nitro-modules ^0.37.1` (Expo config plugin `react-native-quick-crypto` in `app.json`); `expo-crypto` and the spike-only `@noble/hashes` were installed during the spike and uninstalled after (AES will come from quick-crypto in 027). `npx expo prebuild --platform android` + `npx expo run:android` generated the (already gitignored) `android/` dev-build project and installed it on the emulator.
- `npm run test:all` green after cleanup (56 files, 490 tests); typecheck + lint clean; navigator/`RootStackParamList` restored (no spike route), dev server stopped and port 8081 freed.
- No spec/roadmap change yet — feature 027 is still unscheduled; this entry records the spike and the resulting tech-stack decision.

[2026-09-28] + | spec/features/027-locked-lists/, spec/constitution/3-roadmap.md
- Created the spec set for feature 027 — locked lists (encrypted vault): `1-spec.md` (threat model + scope, functional requirements for lock/locked-state/unlock/remove-lock, cross-list guards, vault persistence + KDF/AES/backup, i18n/errors, 12 acceptance criteria), `2-plan.md` (architecture, `vaults` schema, crypto core + platform branches, `vaultRepo` operations, components, data flow, risks), `3-tasks.md` (checklist seeded from the completed crypto spike).
- Key decisions recorded: per-list passphrase (min 6 chars, unrecoverable), PBKDF2-HMAC-SHA-512 @ 600k → AES-256-GCM, locked list = badge + hidden progress + excluded from search/totals, in-memory unlock re-locked on leaving the screen, photos disallowed in locked lists (v1), vault exported encrypted in backups and locked items omitted from plaintext.
- Roadmap: added `## 027-locked-lists` (Status: not started).
- No code changes; implementation follows the spec.

[2026-09-28] + | ListlyApp [027: locked lists / encrypted vault]
- Crypto core: `src/utils/vaultCryptoCore.ts` (pure: RN-safe base64/UTF-8, `deriveKey`, `makeVerifier`, `seal`/`unseal`, `bindVaultCrypto`, `VaultCryptoError`, `KDF_ITERATIONS = 600_000`, `KDF_DIGEST = 'sha512'`, `KDF_VERSION = 1`); platform branches `vaultCrypto.native.ts` (react-native-quick-crypto: PBKDF2 + AES-256-GCM) and `vaultCrypto.ts` (web: `crypto.subtle`); derived-key buffers are zeroed after use.
- Schema: `SCHEMA_VERSION` 8 → 9; new `vaults` table (`list_id` PK FK→lists ON DELETE CASCADE, `salt`, `kdf_iterations`, `kdf_digest`, `kdf_version`, `verifier`, `payload`, `updated_at`) in canonical `createSchema`; Drizzle `vaults`, Zod `vaultSchema`, `Vault` type; `clearDataKeepSettings()` / `resetDatabase()` clear vaults.
- Repo: `src/database/repositories/vaultRepo.ts` — `listIds`, `exists`, `meta`, `readPlainItems`, `lock` (encrypt + insert vault + delete plaintext rows in one transaction), `unlock` (verify + decrypt to memory), `saveUnlocked` (re-encrypt on edit), `removeLock` (decrypt + re-insert plaintext + delete vault in one transaction).
- Backup: `data.vaults` exported as-is (encrypted) and restored on import; lock items are absent from `data.items`; legacy backups import with `vaults` defaulting to `[]`.
- State/guards: `AppContext` exposes `lockedListIds`; locked lists show a lock badge with hidden progress (`TileName` lock + `TileLocked`), are excluded from search/totals, and cannot be the source/target of copy-to-list, merge, or duplicate (hidden in `ListDetailScreen` and `EditListScreen`).
- UI: `LockListModal` (passphrase ×2, min 6 chars, unrecoverable-warning checkbox, blocked when the list has photos), `VaultUnlockView` (passphrase lock screen + *Remove lock*), `UnlockedVaultList` (in-memory encrypted session: add/edit/delete/toggle/reorder re-encrypt via `saveUnlocked`), `useVaultSession` (unlock/relock; re-locks on leaving the screen via focus-effect cleanup). `AddItemBar` gained an optional `onSubmitOverride` so the unlocked session can persist through the vault.
- i18n en/es: `list_lock_*`, `list_locked_*`, `vault_*`, `list_unlock_*`, `list_remove_lock*`, `home_locked`; `errors.ts` adds `lockList`/`unlockList`/`removeLock`/`saveLockedList`; `ICONS.lock`/`unlock`/`removeLock`.
- Tests: `tests/utils/vaultCrypto.test.ts` (11: encoding, deterministic key, verifier accept/reject, unicode round-trip, wrong-passphrase + GCM tamper rejection, bound API + 600k/sha512 defaults), `tests/database/vaultRepo.test.ts` (8: lock deletes plaintext + stores vault, unlock fidelity, wrong passphrase, re-encrypt on edit, remove-lock restore, listIds, cascade delete), backup (+2: encrypted vault export/import + legacy no-vaults), `tests/components/LockListModal.test.tsx` (5), `ListDetailScreen` (+5: lock action, lock screen, wrong passphrase, unlock session, hidden cross-list actions). New `tests/database/quickCryptoMock.ts` (setupFile) keeps repo tests off the native module. Suite baseline: 59 files, 521 tests; typecheck + lint clean.
- Note: `react-native-quick-crypto` requires a development build (no Expo Go); native KDF timing was verified by the spike (PBKDF2 sha512 600k ≈ 165 ms), web uses `crypto.subtle`.
- Docs: roadmap 027 entry; `docs/harnesses.md` baseline refreshed to 59 files / 521 tests.

[2026-09-29] fix | ListlyApp/src/screens/ListDetailScreen.tsx
- Fix: *Remove lock* deleted the vault row but the screen stayed on the lock view because `lockedListIds` was not refreshed. `onRemoveLock` now `await vaultRepo.removeLock(...)` then `await refresh()`, so the list returns to the normal plaintext view immediately.
- Found during the 027 browser verification loop (web, 375px, `crypto.subtle`); re-verified after the fix.
- 027 verified end-to-end: lock action + modal (short-passphrase rejection, unrecoverable warning, confirm), locking hides item names and shows the lock screen, Home tile lock badge + "Locked" progress, locked items excluded from search, wrong passphrase rejected, correct passphrase unlocks (items visible), locked state persists across reload, re-locks on leaving the screen, and *Remove lock* restores plaintext items. 0 console errors (only the pre-existing `props.pointerEvents` warning). Native KDF path/camera capture not checkable on web (web uses `crypto.subtle`; native PBKDF2 timing documented from the spike).
- Backups: encrypted-vault round-trip and legacy no-vaults import covered by `backup.test.ts`.
- Docs: 027 `1-spec.md` acceptance criteria flipped `[x]`; roadmap 027 → done.

[2026-09-29] fix | ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/components/UnlockedVaultList.tsx (deleted)
- Fix: the unlocked vault session rendered a stripped-down parallel view (`UnlockedVaultList`), so the unlocked list lost the normal UX — the add bar was not bottom-pinned, the edit button did nothing, and delete / search / sort / Complete all / Uncomplete all / Clear completed were missing or inert.
- Removed `UnlockedVaultList` and made the real `ListDetailScreen` render tree serve the unlocked session: item data comes from `vault.items`, and every mutation routes through the vault when unlocked — `toggle`, drag-reorder `reorder`, select-mode `deleteMany`, add (`AddItemBar` `onSubmitOverride`), edit save, delete, and the batch actions (`setAllChecked` / `deleteCompleted`) all persist re-encrypted via `saveUnlocked`. Wrappers `handleSaveEdit` / `handleDeleteItem` / `handleCompleteAll` / `handleUncompleteAll` / `handleClearCompleted` branch on `vault.unlocked`.
- Result: an unlocked locked list now behaves exactly like a normal list (bottom-pinned add bar, working edit modal, search, select mode, sort, batch toolbar, drag-reorder), while writes stay encrypted at rest.
- Verified on web at 375px (relocked then unlocked "Secrets"): add-bar bounding box bottom = 691 of a 720 viewport (pinned), edit modal opens + renames, delete confirm removes the item, search filters ("Recovery" hides "PIN 9999"), sort pill + batch toolbar present. 0 console errors.
- `npm run test:all` green (59 files, 521 tests).

[2026-09-29] feat | ListlyApp [027: change passphrase]
- A locked list, once unlocked, now shows *Change passphrase* instead of *Lock list* (the plain header action is gated: `locked ? 'key-outline'/change : 'lock-closed-outline'/lock`).
- `vaultRepo.changePassphrase(listId, currentPassphrase, newPassphrase)`: verifies the current passphrase against the stored `verifier` (rejects with `VaultCryptoError('wrong_passphrase')` otherwise), decrypts the payload, re-seals with the **new** passphrase under a **fresh salt** while preserving `kdf_iterations`/`kdf_digest`, and updates the vault row. Items are untouched.
- `useVaultSession.changePassphrase` calls the repo then updates the in-memory passphrase so subsequent edits re-encrypt with the new one.
- `LockListModal` gained a `mode: 'lock' | 'change'` prop (reused, not duplicated): change mode adds a *Current passphrase* field, uses the change title/confirm (`list_change_passphrase_confirm` = "Change"/"Cambiar"), and surfaces `vault_wrong_current` inline on a wrong current passphrase or other errors generically.
- `ListDetailScreen`: header now hides the clipboard copy actions for a locked list and shows the change action; a transient *Passphrase changed* label (`COPY_FEEDBACK_MS`) confirms success. New `ERROR_SCOPE.changePassphrase`.
- i18n en/es: `list_change_passphrase`, `list_change_passphrase_title`, `list_change_passphrase_confirm`, `vault_current_passphrase_label`, `vault_wrong_current`, `vault_passphrase_changed`.
- Tests: `vaultRepo.test.ts` +3 (old fails/new works/items intact, wrong current rejected + vault usable, fresh salt + preserved iterations/digest), `LockListModal.test.tsx` +2 (change mode requires current; confirms with new+current), `ListDetailScreen.test.tsx` +2 (Change shown not Lock on a locked list; change flow calls `changePassphrase`). `npm run test:all` green (59 files, 528 tests); typecheck + lint clean.
- Verified on web at 375px: unlocked "Secrets" shows *Change passphrase* (copy buttons hidden), modal requires the current passphrase (wrong → "Current passphrase is incorrect"), correct change closes the modal, re-locks on leaving, and the **new** passphrase unlocks while the old no longer does. 0 console errors.
- Docs: 027 `1-spec.md` (change-passphrase section + 2 criteria), roadmap 027 note, `docs/harnesses.md` baseline (528 tests).

[2026-09-29] fix | ListlyApp/src/screens/ListDetailScreen.tsx
- Fix: the *Change passphrase* key button only appeared when the locked list had at least one item, so an **empty** locked list had no way to change its passphrase. The header `trailing` block was gated on `items.length > 0`; changed the outer condition to `locked || items.length > 0` and the clipboard-copy group to `!locked && items.length > 0`.
- Result: a locked list always shows *Change passphrase* (items or not); copy actions keep their `items > 0` requirement; a normal empty list is unchanged.
- Test: `ListDetailScreen.test.tsx` +1 ("shows Change passphrase for a locked list with no items"). `npm run test:all` green (59 files, 529 tests).
- Verified on web at 375px: unlocked "Secrets", deleted its only item (0/0), the key button remained and opened the change-passphrase modal. 0 console errors.
- Docs: 027 `1-spec.md` change-passphrase criterion notes it is shown even when empty; `docs/harnesses.md` baseline (529 tests).

[2026-09-29] fix | ListlyApp/src/screens/ListDetailScreen.tsx, spec/features/027-locked-lists/1-spec.md
- Fix: the *Lock list* action (lock icon) only appeared when the list had at least one item, because the header `trailing` group was gated on `locked || items.length > 0`. Now the header action group always renders: any non-locked list shows *Lock list* (with or without items) and any locked list shows *Change passphrase*; the clipboard-copy actions keep their `!locked && items.length > 0` requirement.
- Enables the "lock first, then fill" flow: a list can be locked while empty (its vault seals an empty payload), then unlocked to add items (encrypted), change passphrase, etc. The photos guard and cross-list guards are unchanged.
- Spec: 027 `1-spec.md` §1 now states the *Lock list* action is available for any list (not only ones with items); acceptance criterion updated; roadmap 027 note updated.
- Test: `ListDetailScreen.test.tsx` +1 ("shows a lock action for a list with no items"). `npm run test:all` green (59 files, 530 tests).
- Verified on web at 375px: an empty list shows the lock icon, locking works, and after unlocking an item can be added. 0 console errors.
- Docs: `docs/harnesses.md` baseline (530 tests).

[2026-09-29] fix | ListlyApp/src/utils/vaultCrypto.native.ts, ListlyApp/src/utils/vaultCrypto.ts, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/database/quickCryptoMock.ts
- Fix: the app crashed in **Expo Go** with `TurboModuleRegistry.getEnforcing(...): 'QuickBase64' could not be found` because `vaultCrypto.native.ts` imported `react-native-quick-crypto` at module top-level, and the startup graph (`App → AppContext → database → vaultRepo → vaultCrypto`) evaluated it. Expo Go ships no quick-crypto native module, so locked lists cannot work there — but the app must not crash.
- `vaultCrypto.native.ts` now loads quick-crypto **lazily** (`require` inside the platform methods, cached) and exposes `isVaultAvailable()`; vault operations throw `VaultCryptoError('unsupported')` when the module is absent. `vaultCryptoCore` `VaultCryptoError` gained the `'unsupported'` code; the web module (`vaultCrypto.ts`) returns `isVaultAvailable() === true`.
- `ListDetailScreen`: a `vaultReady = isVaultAvailable()` flag. When unavailable, the *Lock list* / *Change passphrase* action stays visible and opens a new **`InfoModal`** ("Locked lists need a development build"), and a previously locked list shows an explanatory `EmptyState` instead of the passphrase prompt. All other features work unchanged. New i18n en/es `vault_unsupported_title` / `vault_unsupported_message`; new `src/components/InfoModal.tsx`.
- Tests: the global `tests/database/quickCryptoMock.ts` now also injects its mock via a `globalThis`-backed test seam (`__setQuickCryptoModuleForTests`) so repo tests survive `vi.resetModules()`; `ListDetailScreen.test.tsx` +2 (lock action explains when the vault is unavailable; locked list shows the unsupported view). Suite: 59 files, 532 tests; typecheck + lint clean.
- Docs: new `docs/locked-lists.md` (crypto, platform support matrix web / dev build / Expo Go, graceful degradation, how to test); `spec/constitution/7-platform-differences.md` + `027/1-spec.md` updated; `docs/harnesses.md` baseline (532 tests).
- Verified on web at 375px: app boots, locked lists still show the normal unlock screen (`crypto.subtle`), 0 console errors. Expo Go now boots and shows the explanatory message on the lock action (developer to confirm on device).

[2026-09-29] fix | ListlyApp/src/utils/vaultCrypto.native.ts
- Fix: opening a list in **Expo Go** still raised `TurboModuleRegistry.getEnforcing(...): 'QuickBase64' could not be found` from `isVaultAvailable()`, even though the `require('react-native-quick-crypto')` was wrapped in `try/catch`. Cause: Metro's `guardedLoadModule` calls `ErrorUtils.reportFatalError(e)` when a module factory throws, so the red screen is raised *before* the catch runs — swallowing the rethrow is too late.
- `vaultCrypto.native.ts` now **probes** the native module first with the non-throwing `TurboModuleRegistry.get('QuickBase64')` (accessed via `require('react-native')`, not a static named import) and only then `require`s quick-crypto. Where the module is absent (Expo Go) the require is skipped entirely, so no fatal report; `isVaultAvailable()` returns `false` and the existing InfoModal / unsupported view handle it.
- Note: the probe keys on `QuickBase64` (the module `react-native-quick-base64` resolves); documented in a comment and in `docs/locked-lists.md`.
- Tests: new `tests/utils/vaultCryptoNative.test.ts` (+2: `isVaultAvailable()` true with the module, and false + `VaultCryptoError('unsupported')` when the override is null). Suite: 60 files, 534 tests; typecheck + lint clean.
- Docs: `docs/locked-lists.md` (probe + Metro fatal-report rationale), `docs/harnesses.md` baseline (534 tests).
- Verified on web at 375px (unchanged path, 0 console errors); Expo Go to be re-confirmed on device.

[2026-09-29] ~ | ListlyApp/src/utils/vaultCryptoCore.ts, vaultCrypto.ts, vaultCrypto.native.ts, vaultRepo.ts, useVaultSession.ts, LockListModal.tsx
- Refactor (behavior-preserving) of the vault constants/codes flagged in review:
  - `vaultCryptoCore.ts` is the single source for the crypto parameters: added `AES_IV_BYTES = 12` and `AES_TAG_BYTES = 16` (the duplicated `IV_BYTES` in `vaultCrypto.ts`/`vaultCrypto.native.ts` and the magic `TAG_BYTES` are gone); web now passes `tagLength: AES_TAG_BYTES * 8` explicitly.
  - Error codes are a typed const map (house pattern, mirrors `ERROR_SCOPE`): `VAULT_ERROR = { wrongPassphrase, tampered, unsupported } as const` + `type VaultErrorCode`. `VaultCryptoError` takes `VaultErrorCode`; all literals replaced in `vaultCryptoCore`, `vaultCrypto.native`, `vaultRepo`, `useVaultSession`, `LockListModal` and the two tests.
  - Minor: `VERIFIER_LABEL` constant for the verifier input separator; `webCryptoHashName` uses a `WEB_CRYPTO_DIGEST` map instead of inline literals; `vaultRepo` invariant messages extracted (`VAULT_NOT_FOUND`, `VAULT_PAYLOAD_INVALID`).
  - Native-only constants kept local but clarified: `QUICK_CRYPTO_MODULE` (canary) and `QUICK_CRYPTO_OVERRIDE_KEY` (test-only global, documented).
- No behavior or public-API change beyond a few additional named exports from `vaultCryptoCore`. `npm run test:all` green (60 files, 534 tests); typecheck + lint clean. No spec change.

[2026-09-29] ~ | ListlyApp/src/hooks/useRequiredContext.ts, src/context/{AppContext,ConfigContext,ToastContext}.tsx
- Refactor (behavior-preserving): new `useRequiredContext(context, hookName, providerName)` helper DRYs the repeated "must be used within provider" guard; `useApp` / `useConfig` / `useToast` now delegate to it, keeping their exact error messages and return types. Removed the now-unused `useContext` imports from the three contexts.
- `npm run test:all` green (60 files, 534 tests); typecheck + lint clean. No spec change.

[2026-09-29] fix | ListlyApp/tests/database/itemRepo.test.ts
- Fix a **flaky** test: `itemRepo.updated_at` compared values written at operation time against a fresh `dbTimestamp()` at assertion time, and `dbTimestamp()` has second granularity, so crossing a second boundary made it fail intermittently (CI saw `12:32:28` vs `12:32:29`). The failure was timing-only and unrelated to the vault/context refactor.
- Replaced the 6 exact `toBe(dbTimestamp())` assertions (create, update/toggle/reorder/setAllChecked, duplicateItems) with a new `expectStamped(value, before, after)` helper that brackets each write and asserts the stamp lies within `[before, after]` (lexicographic compare on the sortable `YYYY-MM-DD HH:MM:SS` format). Test-only; no production code change.
- `npm run test:all` green (60 files, 534 tests); the itemRepo file passed across repeated runs.

[2026-09-29] + | ListlyApp/modules/listly-share/, src/utils/backupIO.ts, src/utils/backupIO.web.ts, src/constants/shareResult.ts, src/utils/platform.ts
- Ported Finly's Data export UX: new local Expo module `listly-share` (`ListlyShare`) — `shareFileAsync` (FileProvider + chooser; iOS reports the true outcome via `completionWithItemsHandler`, Android resolves `saved` on activity return) and `saveToDownloadsAsync` (Android `MediaStore.Downloads`, API 29+, `IS_PENDING`). Includes `expo-module.config.json`, `package.json`, `src/index.ts` (lazy `requireNativeModule`, never crashes at startup), `android/build.gradle`, Android manifest (FileProvider `${applicationId}.listlyshare.fileprovider` + SEND query), `listly_share_paths.xml`, `ListlyShareModule.kt`, `ListlyShareModule.swift`.
- `src/constants/shareResult.ts` (`ShareResult` + `ShareResultValue`); `src/utils/platform.ts` gains `isAndroid` + `isAndroidPlatform()`.
- `backupIO.ts`: `saveBackupFile` returns `ShareResultValue` (writes the file, shares via the module after the `expo-sharing` availability gate) and new `saveBackupToDownloads` (Android-only); `backupIO.web.ts` returns `saved` and adds `saveBackupToDownloads`. `.gitignore` ignores `modules/**/android/build/`.

[2026-09-29] + | ListlyApp/src/screens/settings/DataScreen.tsx
- Data export switched to the Finly flow: Android first saves to the public Downloads folder and shows a *saved* `Alert` with **Share** / **Done** (optional share, fire-and-forget; falls back to the share sheet when the Downloads write returns `false`); otherwise it shares and shows success only when the share completed (`dismissed` shows nothing). Import/delete-all/factory-reset now use native `Alert`s instead of the inline status message (removed the inline `status` state, `Text`/`useFontSize`/`StyleSheet` usage).
- i18n en/es: `backup_dialog_title`, `settings_export_downloaded_title`, `settings_export_downloaded_message`, `settings_export_share_action`, `settings_export_done_action` (to be translated in the pending 9-language pass).
- Tests: rewrote `tests/screens/settings/DataScreen.test.tsx` for `Alert` + the Android flow (success only on saved, dismissed = no feedback, Downloads alert with Share triggering the share, fallback when unsupported, failure → error); new `tests/utils/backupIO.test.ts` (saved-when-unavailable, delegates to `shareFileAsync`, Downloads Android-only + delegation) and `tests/utils/platform.test.ts`. `npm run test:all` green (62 files, 544 tests); typecheck + lint clean.
- Docs: `spec/features/005-settings-screen/1-spec.md` (§5/§6 + acceptance criteria: Android Downloads + share, success only on real completion, feedback native-only), `spec/constitution/7-platform-differences.md`, `spec/constitution/3-roadmap.md`, `docs/harnesses.md`.
- Note: the local native module requires a development/release build (not Expo Go); export/import feedback (Alert) is not checkable in the web loop.

[2026-09-29] fix | ListlyApp/src/utils/vaultCrypto.native.ts, src/screens/ListDetailScreen.tsx, tests/database/quickCryptoMock.ts
- Fix: locking a list on a native build failed with the generic "Something went wrong. Please try again." Root cause: `vaultCrypto.native.ts` used the **global** `Buffer` in `encrypt`/`decrypt`, but `react-native-quick-crypto` only sets `global.Buffer` when `install()` is called (we don't), so the runtime threw `ReferenceError: Buffer is not defined` (dev builds masked it via a dev-only polyfill). Now uses the module's own `crypto.Buffer` (`quick().Buffer`), so no global is required.
- Added error logging to the vault entry points so failures are no longer swallowed: the lock/change `onConfirm`, `onUnlock` and `onRemoveLock` now `logError(ERROR_SCOPE.lockList|changePassphrase|unlockList|removeLock, error)` and rethrow (the user still sees the generic message; the real error reaches the toast/console).
- `tests/database/quickCryptoMock.ts` mock gained `Buffer`. `npm run test:all` green (62 files, 544 tests); typecheck + lint clean.

[2026-09-29] ~ | ListlyApp/src/i18n/en.ts, src/i18n/es.ts, src/screens/settings/DataScreen.tsx, tests/screens/settings/DataScreen.test.tsx
- Aligned the Settings > Data export/import feedback with Finly (en/es): every result is now a **title + message** `Alert` instead of a single-line message.
  - `settings_export_success_title/_message` ("Export complete" / "Your data has been saved to a backup file."), `settings_export_error_title/_message` ("Export failed" / "Could not export your data.").
  - `settings_import_confirm_title/_message` ("Import data?" / "This will replace all current lists, collections, items, and settings with the contents of the backup. This cannot be undone.").
  - `settings_import_success_title/_message`, `settings_import_error_title/_message`, `settings_import_invalid_title/_message` ("Invalid backup"), `settings_import_newer_title/_message` ("Newer backup" / "…Update the app to import it.").
  - `backup_dialog_title` → "Listly backup" / "Copia de seguridad Listly"; Downloads alert ES title "Copia guardada" and done action "Listo".
- `DataScreen` now calls `Alert.alert(title, message)` for all export/import outcomes. Tests updated to the new title+message calls. `npm run test:all` green (62 files, 544 tests); typecheck + lint clean.
- Note: the new/aligned keys must be carried into the pending 9-language pass.

[2026-09-29] ~ | spec/constitution/2-tech-stack.md, docs/programming-concepts.md
- Docs sync: refreshed `2-tech-stack.md` — tech list now includes `react-native-quick-crypto` (+ `react-native-nitro-modules`) and the local `listly-share` module, with a note that both require a development/release build (not Expo Go); rewrote the file-structure tree to match the current `src/` (vault, numeric, sort, error bus, all hooks/components/repos, `modules/listly-share/`).
- `programming-concepts.md`: added learning entries for the recent commits — **Cryptography** (encryption at rest, AES-GCM, PBKDF2 + salt/iterations, verifier, key zeroization), **Native modules** (local Expo module, lazy loading, probing a TurboModule before requiring it + not relying on optional-library globals, dev build vs Expo Go graceful degradation, FileProvider/MediaStore Downloads, iOS share result), **Money** (integer minor units), **Concurrency** (serialized async transactions), and **TypeScript** (`as const` maps for typed codes).
- Docs only; no code change.

[2026-09-29] fix | ListlyApp/src/database/sqliteWeb.ts, src/database/storage/indexedDb.ts, src/database/engine.web.ts, src/utils/errors.ts
- Fix (Tier 0): web persistence failures were silently swallowed — `indexedDb.set`/`get` resolved on error and `SqlJsDatabase.persistIfCommitted` caught with `console.error`, so writes reported success even when the IndexedDB persist failed (data lost on reload).
- `indexedDb.ts`: open/read/write now **reject** on error (returns `null` only when `indexedDB` is unavailable).
- `sqliteWeb.ts`: `persistIfCommitted` now **propagates** the failure (while keeping the serialized queue alive) and notifies a new `onPersistenceError` listener; `engine.web.ts` subscribes it to `logError(ERROR_SCOPE.saveDatabase, error)` (new scope) so the existing toast surfaces "unsaved" states.
- Tests: new `tests/database/sqliteWeb.test.ts` (persist failure rejects + notifies; nested transaction rejected).

[2026-09-29] fix | ListlyApp/src/database/transaction.ts, src/database/drizzle/engine.ts, src/database/database.ts, src/database/backup.ts, src/database/sqliteWeb.ts
- Fix (Tier 0): a **single transaction authority**. Writes now all go through `runExclusive(handle, task)` in the new `src/database/transaction.ts`, which chains every transaction onto the previous one. `drizzle/engine.ts`'s `withTransaction` delegates to it, and `database.ts` (`migrate`, `clearDataKeepSettings`, `resetDatabase`) and `backup.ts` (`applyBackup`) no longer call `handle.withTransactionAsync` directly — removing the two-authority race that could nest `BEGIN` on web.
- `sqliteWeb.ts` `withTransactionAsync` now throws a clear error on a nested transaction (defensive guard).
- Tests: new `tests/database/transaction.test.ts` (serializes concurrent transactions; propagates errors and keeps the chain usable). `npm run test:all` green (64 files, 548 tests); typecheck + lint clean.

[2026-09-29] ~ | ListlyApp/src/hooks/useItemStore.ts, src/hooks/useItemEditing.ts, src/hooks/useBatchItemActions.ts, src/hooks/useVaultSession.ts, src/screens/ListDetailScreen.tsx
- Refactor (Tier 1, behavior-preserving): new `useItemStore({ listId, repoItems, refresh, vault })` exposes one item API (`items`, `add`, `update`, `remove`, `removeMany`, `toggle`, `setAllChecked`, `deleteCompleted`, `reorder`) that dispatches to the vault session when unlocked (re-encrypting writes) or to `itemRepo` + `refresh` otherwise, keeping the existing `ERROR_SCOPE`s. Removes the **9** `if (vault.unlocked)` branches and the six screen-level `handle*` wrappers from `ListDetailScreen` (which no longer imports `itemRepo`, `runSafelyAsync` or `serializeItemPhotos`).
- `useItemEditing` and `useBatchItemActions` became dependency-injected state controllers (`useItemEditing({ items, update, remove })`, `useBatchItemActions({ setAllChecked, deleteCompleted })`) with no repo calls or logging of their own (the store owns it); `useSelectMode` unchanged.
- Folded Tier 2 cleanups: removed the dead `VaultSessionState` export and the module-level `tempIdCounter` (now derived per-add); fixed the `done`/`total` single-line artifact in `ListDetailScreen`.
- Fix: vault temp-id collision — a new item's id is now derived below the smallest existing id (`min(ids, 0) - 1`), so a fresh session can't reuse a negative id already persisted in the vault (previously showed a React duplicate-key warning when adding items to a previously-locked list).
- Tests: new `tests/hooks/useItemStore.test.ts` (repo vs vault dispatch, `add` position, logging), `tests/hooks/useVaultSession.test.ts` (new id below existing). `npm run test:all` green (66 files, 554 tests); typecheck + lint clean.
- Verified on web at 375px: normal list add/toggle/clear-completed; locked list lock → unlock → add two items (no duplicate-key error, 3 rows, 0/3). 0 console errors.

[2026-09-29] fix | ListlyApp/src/hooks/useVaultSession.ts, src/screens/ListDetailScreen.tsx, src/components/VaultUnlockView.tsx
- Fix: **"Remove lock" with a wrong passphrase** on the lock screen no longer shows the generic error toast. `useVaultSession.removeLock` now mirrors `unlock`: on `VaultCryptoError(wrong_passphrase)` it sets `wrongPassphrase` and resolves `false` (no throw); it resolves `true` on success (relock). The screen only calls `refresh()` when it returns `true`, and `VaultUnlockView` already renders `vault_wrong_passphrase` ("Wrong passphrase" / "Contraseña incorrecta").
- `VaultUnlockView.run` gained a `catch` so an already-logged failure can't surface as an unhandled promise rejection (it was `void run(...)` with `try/finally` only).
- Tests: `tests/hooks/useVaultSession.test.ts` (wrong passphrase → `false` + flag, correct → `true` + relock), `tests/screens/ListDetailScreen.test.tsx` (Remove lock with a bad passphrase shows "Wrong passphrase"). `npm run test:all` green (66 files, 557 tests); typecheck + lint clean.

[2026-09-29] fix | ListlyApp/src/utils/vaultCryptoCore.ts, src/screens/ListDetailScreen.tsx, src/components/LockListModal.tsx, src/hooks/useVaultSession.ts
- Fix: a **wrong current passphrase** when changing a list's passphrase is no longer logged as a failure. `ListDetailScreen`'s change-passphrase catch only calls `logError` for unexpected errors now; previously it logged `Failed to change passphrase: [VaultCryptoError: wrong_passphrase]` **and** triggered the generic error toast (`ToastContext` subscribes to `logError`) on top of the correct inline "Current passphrase is incorrect". Coding the wrong current passphrase is an expected user error, not a system failure.
- New helper `isWrongPassphrase(error)` in `vaultCryptoCore.ts` (re-exported by `vaultCrypto`), replacing the repeated `error instanceof VaultCryptoError && error.code === VAULT_ERROR.wrongPassphrase` predicate at all four call sites (`LockListModal`, `useVaultSession.unlock` / `removeLock`, `ListDetailScreen`).
- Tests: `tests/utils/vaultCrypto.test.ts` (helper classification), `tests/screens/ListDetailScreen.test.tsx` (wrong current → inline message and no `change passphrase` log; unexpected failure → generic message and logs). `npm run test:all` green (66 files, 560 tests); typecheck + lint clean.

[2026-09-29] ~ | ListlyApp/src/components/EntityTile.tsx, src/components/ListsView.tsx, src/components/{ListCard,ListRow,CollectionCard,CollectionRow}.tsx
- Refactor (Tier 1, behavior-preserving): the four near-identical tiles (`ListCard`, `ListRow`, `CollectionCard`, `CollectionRow`) collapse into one `EntityTile` driven by a normalized `TileEntity` (`kind`, `name/color/icon/pinned`, `completed/total`, optional `locked` + `collection`) and a `layout: 'card' | 'row'`. It composes the same `Tile` primitives (`TileShell/TileName/TileProgress/TileLocked/TileIcon/TileBadge/TileCollection`) + `SelectionCheck`/`TypeBadge` and keeps the exact card/row structure, collection accent bar, pinned star, locked label, drop-target hint, and select-mode checkbox role/label. `ListsView` (the sole consumer) builds the entity models and picks card/row via the existing layout variants.
- Removed the four component files and their three test files; replaced with `tests/components/EntityTile.test.tsx` covering list/collection × card/row, press, icon color, collection line shown/hidden in select mode, pin star, locked label, drop hint, and select-mode role.
- Docs: `spec/constitution/2-tech-stack.md` structure tree + `docs/harnesses.md`. `npm run test:all` green (64 files, 556 tests); typecheck + lint clean.

[2026-09-29] ~ | ListlyApp/src/hooks/useItemDraft.ts, src/components/{ItemFields,ItemPhotosField,AddItemBar,ItemFormModal,ItemRow}.tsx
- Refactor (Tier 1, behavior-preserving): item name/amount/quantity/note/photo field state and markup are now shared between the add bar and the edit modal.
  - New `useItemDraft({ existingNames, numeric, validateOnChange })` owns `name/note/amount/quantity/error` + `useItemPhotos`, `validate()`, `buildPayload()` (numeric vs standard), `applySeed(seed)` and `reset()`; it replaces the duplicated local state and submit/validation logic in `AddItemBar` and `ItemFormModal`.
  - New `ItemFields.tsx` exports `ItemNameField` (input + `CharCounter`), `ItemAmountField` (sanitized decimal input), `ItemQuantityField` (`QuantityStepper` + labels), `ItemNoteField` (multiline + counter) and `ItemLineTotal` (formatted `amount × quantity` with the labelled total); `ItemPhotosField.tsx` wraps `PhotoSection` over the draft's photo handlers. Consumers pass a `style` so the bar (`c.surface`, fixed height) and modal (`c.background`, `FormField`) looks are unchanged.
  - `AddItemBar` and `ItemFormModal` are rewired onto the draft + fields (`ItemFormModal` keeps its seed-once-on-open effect so a parent re-render never resets typed input); `ItemRow` uses `ItemLineTotal` for its numeric total.
  - `ItemPhotosField` is a separate module (not part of the `ItemFields` barrel) so `ItemRow`, which only needs the line total, does not pull `PhotoSection`/`expo-image-picker` into its import graph.
- Tests: new `tests/hooks/useItemDraft.test.ts` (validate on demand + live, duplicate, numeric/standard payload, amount sanitize, seed/reset) and `tests/components/ItemFields.test.tsx` (counters, placeholders, stepper labels, line total); existing `ItemFormModal`/`ItemRow`/`ListDetailScreen` suites unchanged. `npm run test:all` green (66 files, 567 tests); typecheck + lint clean.
- Verified on web at 375px (0 console errors): standard add clears the bar, edit modal seeds name/note, numeric add shows a live total (`1.50 × 2` → `3.00`) and updates the header Total, numeric edit modal seeds Amount/Quantity.

[2026-09-29] fix | ListlyApp/src/components/AddItemBar.tsx
- Fix: the list-detail **add bar ignored the Personalization "Notes" / "Photos" toggles**. `showNotes` / `showPhotos` hid the note/photo UI in the item rows and edit modal but the add bar rendered its "toggle details" chevron, note field and photo section unconditionally, so hiding either toggle had no effect when adding an item (most noticeable on numeric lists, where the always-on details block stacked under the amount/quantity row).
- `AddItemBar` now reads `config`: each field follows its own toggle and the details chevron is hidden when **both** are off (`canAddDetails = showNotes || showPhotos`), with an effect collapsing the expanded block if the toggles change to "both off" mid-open. Amount/quantity/line total on numeric lists are unchanged.
- Spec: clarifying requirement added to `spec/features/005-settings-screen/1-spec.md` (§4) and `spec/features/015-settings-sections/1-spec.md` (§7) — the item-form scope explicitly includes the add bar.
- Tests: new `tests/components/AddItemBar.test.tsx` (default details, notes-only, photos-only, both-off chevron, numeric unaffected). `npm run test:all` green (67 files, 573 tests); typecheck + lint clean.
- Verified on web at 375px, 0 console errors: English + Spanish; standard list (Notes off → no note field, Photos on; both off → no chevron) and numeric list (both off → no chevron while Amount/Quantity/Total stay).

[2026-09-29] fix | ListlyApp/vitest.config.mts
- Fix (test harness): `test-renderer` was resolved to **two different builds** — Node's `require` picked `main` (`dist/index.cjs`) while Vite picked `module` (`dist/index.js`) — so `@testing-library/react-native`'s module-level cleanup queue existed twice and `vitest-native` warned on every run ("resolves to two different files"). `vitest.config.mts` now pins `resolve.mainFields` (`module` → … → `main`) and aliases `test-renderer` to its CJS entry so both resolvers agree on one file; the warning is gone.
- No app code changed. `npm run test:all` green (67 files, 573 tests) and stable across three consecutive runs; typecheck + lint clean. Spot-runs of the component/hook/screen suites individually also pass.

[2026-09-29] + | ListlyApp/src/hooks/useItemDisplayFlags.ts, src/database/{schemas,configDefaults}.ts, src/screens/settings/PersonalizationScreen.tsx, src/components/{ItemRow,AddItemBar,ItemFormModal}.tsx
- Feature (028, per-kind optional fields): the Notes / Photos optional-field options are now configurable **independently for standard and numeric lists**. `Config` gains `showNotesNumeric` / `showPhotosNumeric` / `editShowNotesNumeric` / `editShowPhotosNumeric` (default `true`, DB keys `*_numeric`); the existing four keys stay the standard-list flags, so standard behavior is unchanged and no schema-version bump is needed (row-per-key config, lenient read → existing installs and legacy backups fill the new keys with the defaults).
- New `useItemDisplayFlags(numeric)` resolves the effective `{ showNotes, showPhotos, editShowNotes, editShowPhotos }` pair; `ItemRow`, `AddItemBar` and `ItemFormModal` read through it (each already receives the list's `numeric`; the add bar keeps sharing the *Item display* flags with the rows).
- Personalization: the optional-field cards are grouped under **Standard lists** and **Numeric lists** headings (Item display + Edit item each) — eight checkboxes total; new i18n `settings_standard_lists` / `settings_numeric_lists` (en/es).
- Tests: `tests/hooks/useItemDisplayFlags.test.ts`, `tests/components/ItemRow.perKind.test.tsx` (new), plus kind-aware cases in `AddItemBar`/`ItemFormModal`, `PersonalizationScreen` (8 toggles), `schemas`/`dbDrift`/`backup` (round-trip + legacy defaults) and the config stub. `npm run test:all` green (69 files, 584 tests); typecheck + lint clean.
- Spec: new `spec/features/028-per-kind-optional-fields/` (1-spec / 2-plan / 3-tasks), roadmap 028 entry, and a clarifying bullet in 015's 1-spec.

[2026-09-30] ~ | ListlyApp/src/database/access.ts, repositories/{listRepo,itemRepo,collectionRepo,configRepo,vaultRepo,appData}.ts, src/context/AppContext.tsx
- Refactor (Tier 1, behavior-preserving): the database access boundary is consolidated. New `src/database/access.ts` exports `read(task)` (resolves the Drizzle handle) and `write(task)` (runs `withTransaction`); every repository method now opens with `read(async db => …)` / `write(async db => …)` instead of the repeated `const db = await getDrizzle()` (24 sites) and `withTransaction(async db => …)` boilerplate. Identical SQL, queries and transaction scope — only the handle acquisition is centralized. `getDrizzle`/`withTransaction` (and their singleton/serialization semantics) are unchanged.
- New `repositories/appData.ts` `loadAppData()` returns `{ lists, itemsByListId, collections, listsByCollectionId, baseLists, lockedListIds }`, moving the derive/grouping logic out of `AppContext` (which now calls the one loader for both the initial load and `refresh`).
- Fixed the `vaultRepo.removeLock` signature/multi-statement formatting artifact.
- Tests: existing repos/backup/contract/screen suites unchanged and green; new `tests/database/access.test.ts` (read passes the db through; write delegates to `withTransaction`). `npm run test:all` green (70 files, 586 tests); typecheck + lint clean.
- Verified on web at 375px (0 console errors): Home loads collections + standalone lists with counts and the locked badge; add item → progress updates; delete item → progress reverts. Release APK rebuilt and smoke-tested on device.
- Docs: `spec/constitution/2-tech-stack.md` tree (`access.ts`, `appData`) + `docs/harnesses.md`.

[2026-09-30] ~ | ListlyApp/src/hooks/{useListsViewData,useListsSelection,useListsDrag}.ts, src/components/ListsView.tsx
- Refactor (Tier 1, behavior-preserving): `ListsView`'s logic is extracted into three hooks, leaving the component as wiring + JSX (474 → ~360 lines incl. JSX).
  - `useListsViewData({ mode, collectionId, query, lists, collections, listsByCollectionId, baseLists, itemsByListId, refresh })` owns the per-mode list scoping, the list/collection query filters, and the collections `useDragOrder` (+ `collectionRepo.reorder` / `ERROR_SCOPE.reorderCollections`).
  - `useListsSelection({ lists, collections, selectedIds, selectedCollectionIds, refresh })` owns the selected-item derivation, the all-pinned check, and `handlePinPress` (the `listRepo`/`collectionRepo.setPinned` loop with the pin/unpin scope).
  - `useListsDrag({ refresh, inCollectionDetail, filteredLists })` pairs `useCollectionDropZones` with the lists `useDragOrder`, returning the drop-zone state/handlers plus the optimistic list order.
- `ListsScreenBase` / `CollectionDetailScreen` / `HomeScreen` / `ListsScreen` / `CollectionsScreen` unchanged; the 19-prop API is kept (the prop-object consolidation stays deferred to a later Tier-2 item). `useCollectionDropZones` itself is unmodified.
- Tests: new `tests/hooks/useListsViewData.test.ts` (6), `useListsSelection.test.ts` (5), `useListsDrag.test.ts` (4); the existing `ListsView`/screen suites pass unchanged as the end-to-end guard. `npm run test:all` green (73 files, 601 tests); typecheck + lint clean.
- Verified on web at 375px (0 console errors): Home (collections + lists sections), search filter, select mode (tiles → checkboxes, Pin/Unpin a mixed list+collection selection), Collections screen, and Collection detail (empty state + remove target). Release APK rebuilt.

[2026-09-30] ~ | ListlyApp/src/utils/vaultCryptoCore.ts, src/context/ToastContext.tsx, src/i18n/{en,es}.ts, + narrowed exports
- Refactor (Tier 2, dead code): removed the unused `hexToBytes` helper (`vaultCryptoCore.ts`) and the unused `useToast` context hook (`ToastContext.tsx` — the toast is driven by `subscribeToErrors`; the context/provider stay).
- Removed 4 unused i18n keys from `en`/`es`: `list_locked_badge`, `list_remove_lock_title`, `list_remove_lock_message`, `list_remove_lock_confirm` (verified unreferenced, incl. dynamic `labels[...]` paths).
- Dropped the `export` keyword on same-file-only symbols (kept as locals): `ItemDraftPayload`, `ItemDisplayFlags`, `ItemSortKey`, `ListNameError`, `CollectionNameError`, `NewCollection`, `nextPositionSql`, `BackupValidationCode`, `SqliteProxyCallback`, `initSqlJsEngine`, `ZERO_SALT_BYTES`, `VaultErrorCode`, `EntityKind`, `EntityLayout`, `SECTION_TITLE_STYLE`, `SECTION_SUBTITLE_STYLE`.
- No behavior change. `npm run test:all` green (73 files, 601 tests); typecheck + lint clean.

[2026-09-30] ~ | ListlyApp/src/constants/types.ts, src/utils/errors.ts, src/screens/settings/DataScreen.tsx, App.tsx, src/components/{LockListModal,EntityForm}.tsx, src/hooks/useItemSort.tsx, src/screens/ListsScreenBase.tsx, src/utils/vaultCryptoCore.ts
- Refactor (Tier 2, consistency): constants and error handling unified. Added `MIN_PASSPHRASE_LENGTH` (6) and `TOAST_DURATION_MS` (3000) to `constants/types.ts`, replacing the inline `6` in `LockListModal` and the local `TOAST_DURATION_MS` in `ToastContext`.
- Error bus: added `ERROR_SCOPE` entries `initDatabase`, `saveEntity`, `exportBackup`, `importBackup`, `deleteAllData`, `factoryReset`. `DataScreen`'s 6 `console.error` calls now route through `logError` (user-facing `Alert`s unchanged); `App.tsx`'s init failure uses `logError(initDatabase)`; `EntityForm.submit` gained a `catch` + `logError(saveEntity)` so a rejecting `onSubmit` (invoked via `void submit()`) is logged instead of becoming an unhandled rejection.
- Cleanups: `useItemSort` self-import (`'../hooks/useLabels'` → `'./useLabels'`), dropped a redundant `ids as number[]` cast in `ListsScreenBase`, reflowed `utf8Decode`'s body off the signature line.
- No user-visible behavior change. `npm run test:all` green (73 files, 601 tests); typecheck + lint clean. Verified on web at 375px (0 console errors): app load, lock modal, Settings > Data export (backup downloads). Release APK rebuilt.

[2026-09-30] ~ | ListlyApp/src/database/index.ts, +18 consumers, repositories/shared.ts, +13 test files
- Refactor (Tier 2, repo ergonomics): `src/database/index.ts` now re-exports the repositories under their **canonical** names (`listRepo`, `itemRepo`, `collectionRepo`, `configRepo`, `vaultRepo`) instead of the `*Repository` aliases, and the 18 consumer modules import them directly (dropping every `listX as listRepo` alias). No behavior change; the alias layer that forced a rename-then-alias round trip is gone.
- `repositories/shared.ts` `reorderPositions` now uses the `write()` access helper instead of importing `withTransaction` directly (consistent with every other repo).
- Tests: the `vi.mock('../../src/database', …)` object keys in 13 test files were updated to the canonical names (local `*RepositoryMock` variable names kept); `ListsView.test` updates its imported symbols accordingly. `npm run test:all` green (73 files, 601 tests) and stable across two runs; typecheck + lint clean. Grep guard: no `*Repository` references remain outside the mock variable names.
- Verified on web at 375px (0 console errors): Home loads lists + collections, list item add/delete via the renamed repos. Release APK rebuilt.

[2026-09-30] + | ListlyApp/assets/*, scripts/gen-assets.mjs, app.json, docs/assets.md
- Feature (assets): replaced the placeholder Expo "A" icon with a **Listly brand mark** — three list rows (bullet + bar), the middle row checked, in the light-theme cyan gradient (`#0891B2`→`#22D3EE`) with dark-slate (`#1E293B`) bars on a **white** background (Finly-style). Regenerated all six Expo assets at 1024×1024: `icon.png` + `favicon.png` (white square), `android-icon-foreground.png` (transparent, inside the 675 safe zone), `android-icon-background.png` (flat white), `android-icon-monochrome.png` (white silhouette with the check masked out), `splash-icon.png` (transparent, inside the 288 safe zone).
- `app.json`: Android adaptive icon `backgroundColor` `#0F172A` → `#FFFFFF` (matches the white icon background). Splash background stays `#0F172A`.
- New `scripts/gen-assets.mjs` regenerates every file from the SVG mark (`sharp` intentionally not a project dependency); `docs/assets.md` documents the mark + generator.
- Release APK rebuilt with the new icon; web dev server verified (0 console errors).

[2026-09-30] + | ListlyApp/src/navigation/AppNavigator.tsx
- Feature (drawer): the drawer header now shows the **Listly icon next to the app name** (`assets/icon.png` 36×36, rounded 8) beside the primary-colored `Listly` title — Finly parity. Added the `Image` import and `drawerLogo` style; the header becomes a row (`gap: 12`). Verified on web at 375px, 0 console errors.

[2026-09-30] docs | AGENTS.md, docs/harnesses.md
- Documented the **generated-native-project gotcha**: `android/` is gitignored and Expo bakes `assets/*` + the `app.json` icon/splash into native resources only during `expo prebuild`, so changing assets requires `npx expo prebuild --platform android` before `gradlew assembleRelease` (otherwise the APK keeps stale icons/splash). Also noted the web favicon is only injected by `npx expo export --platform web`, and that the icon artwork lives in `scripts/gen-assets.mjs`. No code change.

[2026-09-30] ~ | ListlyApp/package.json, package-lock.json
- Chore (deps): bumped `expo` `~57.0.25` → `~57.0.26` and `expo-document-picker` `~57.0.2` → `~57.0.3` to the SDK 57 expected versions (`npx expo install --check` now reports "Dependencies are up to date"). Patch bumps only; no app code change.
- `npm run test:all` green (73 files, 601 tests); native project regenerated via `npx expo prebuild --platform android` and the release APK rebuilt.

[2026-10-01] fix | ListlyApp/src/hooks/useKeyboardHeight.ts, src/screens/ListDetailScreen.tsx, src/components/{EntityForm,SortablePressable}.tsx, src/hooks/useDragOrder.ts
- Fix: on Android the software keyboard **covered the List detail add-item bar**, so the typed text was invisible. New `useKeyboardHeight()` hook (Android-only; `keyboardDidShow`/`keyboardDidHide` via `Keyboard.addListener`, `0` when hidden / on iOS+web). `ListDetailScreen` wraps the scroll + bottom bar in a `flex:1` body and applies `paddingBottom: keyboardHeight` (gap opens with the keyboard, closes when it hides); the `ScrollView` gains `flex:1` + `keyboardShouldPersistTaps="handled"`. `EntityForm` (Create/Edit List & Collection) `ScrollView` gains `flex:1` so its submit button stays reachable under `adjustResize`.
- Fix: a **fast tap on a list/collection card could leave it stuck at the pressed opacity** (looked "selected"), when the sortable drag gesture stole the touch and `onTouchesUp` never fired. `SortablePressable` now always clears the pressed state: reset on `onTap`/`onLongPress` plus a `PRESSED_MAX_MS` (600ms) safety timeout, with cleanup on unmount.
- Fix: after **dragging lists into a collection**, returning to Home left a large **empty gap** where the lists used to be. `useDragOrder` kept a stale optimistic order after items left the visible set; it now drops the order whenever the item set changes (added/removed/moved out), so `display` falls back to the canonical order and the sortable grid re-lays-out.
- Tests: new `tests/hooks/useKeyboardHeight.test.ts` and `tests/components/SortablePressable.test.tsx`; `useDragOrder.test.ts` gains the "item leaves the set" regression; `ListDetailScreen.test.tsx` asserts the keyboard gap; `EntityTile.test.tsx` asserts the pressed opacity clears. `npm run test:all` green (75 files, 612 tests); typecheck + lint clean.
- Verified on device (Android): keyboard gap works; release APK rebuilt.

[2026-10-01] + | ListlyApp/src/components/NumericBadge.tsx, src/components/{EntityTile,Tile}.tsx, src/constants/icons.ts, src/components/ListsView.tsx
- Feature (026 numeric lists, indicator): numeric lists are now **visually distinguishable on tiles** (Home, Lists, Collection detail). New `NumericBadge` (22px circle, `calculator-outline` in the primary color, accessible label `list_kind_numeric`) renders next to the type badge on list cards and rows; `TileEntity` gains `listKind` (fed from `ListWithCounts.kind` in `ListsView`). Standard lists and collections show no badge. `Tile`'s `typeBadge` style became a row so the two badges sit side by side.
- Tests: `EntityTile.test.tsx` (numeric badge on card + row; absent on standard/collection) and `ListsView.test.tsx` (numeric list passes its kind through). `npm run test:all` green (75 files, 616 tests); typecheck + lint clean.
- Spec: requirement + acceptance criterion added to `spec/features/026-numeric-lists/1-spec.md`; roadmap 026 bullet. Verified on web at 375px, en + es, grid + list layouts (0 console errors).

[2026-10-01] fix | ListlyApp/src/components/ListsView.tsx
- Fix: right after **creating a list** (e.g. via the color picker), its new card could land in the **wrong grid cell** (a lone card offset in the second column) until the next `refresh()` re-laid it out. The `react-native-sortables` grid kept a stale measured container size when the item set grew, so its absolutely-positioned items used old coordinates. The lists and collections `Sortable.Grid`s now get a `key` derived from the **sorted item ids**, so the grid remounts and re-measures whenever the item set changes (add/remove/move-out); a pure reorder keeps the same id set, so there is no remount/flicker on drag.
- `npm run test:all` green (75 files, 616 tests); typecheck + lint clean. Verified on device (Android): the created list's card flows into the grid immediately, no manual refresh needed.

[2026-10-01] fix | ListlyApp/src/hooks/useCollectionDropZones.ts, src/hooks/useListsDrag.ts, src/components/ListsView.tsx
- Fix: on Collection detail the **"Remove from collection" target stayed visible** when a member list was long-pressed and released **without** a completed reorder — `Sortable.Grid`'s `onDragEnd` does not fire on that release path. `useCollectionDropZones` now exposes `resetDragState()` and `handleActiveItemDropped` (wired to the grid's `onActiveItemDropped`), which clears the target + hover state; `ListsView` also resets on `ScrollView` scroll-begin and on screen blur (safety net). Also clears a stuck hovered zone on drag end (feature 018 symmetry). Spec 019 already requires the target to hide when the drag ends, so no spec change.
- Tests: `useCollectionDropZones.test.ts` (drop without reorder clears the target/hover, no reorder) and `ListsView.test.tsx` (target hides on release without a drop). `npm run test:all` green (75 files, 618 tests); typecheck + lint clean.

[2026-10-01] fix | ListlyApp/src/components/{AddItemBar,ItemFormModal,LockListModal}.tsx, src/screens/ListDetailScreen.tsx
- Fix: the "no photos in locked lists (v1)" rule was enforced only at lock time, so photos could enter a locked list (lock first → unlock → add an item with a photo), after which lock/change-passphrase got blocked — leaving an incoherent state.
- `AddItemBar` and `ItemFormModal` gain a `photosAllowed` prop; `ListDetailScreen` passes `photosAllowed={!locked}`, so the photo affordance is hidden (and photos are stripped from the payload) whenever the list is locked — even in an unlocked session. Photos can no longer enter a locked list.
- `LockListModal`: the photos block now applies to **lock** mode only (`blockedByPhotos = hasPhotos && mode === 'lock'`); *Change passphrase* is never photo-blocked, so an already-locked list (including a legacy locked-with-photos one) can always rotate its passphrase.
- Spec 027: requirement + acceptance criteria clarified (rule enforced at add/edit; change-passphrase not photo-blocked); roadmap note. Pre-existing locked-with-photos data is left as-is (no migration).
- Tests: `AddItemBar`/`ItemFormModal` hide photos when `photosAllowed=false` (and save none); `LockListModal` change mode not blocked by photos; `ListDetailScreen` hides the add-bar photo affordance in an unlocked locked list. `npm run test:all` green (75 files, 623 tests); typecheck + lint clean.
[2026-10-01] + | ListlyApp/src/i18n/{ca,gl,eu,fr,de,pt,it}.ts, src/constants/languages.ts, src/database/schemas.ts, src/components/settings/{FlagIcon,FlagIcon.web}.tsx, src/constants/flagColors.ts, src/screens/settings/RegionalScreen.tsx
- Feature (029 more languages): the app now ships in the same **nine languages as Finly** (`en, es, ca, gl, eu, fr, de, pt, it`), in the same picker order with the same flags.
- `LANGUAGES` gains the seven new ids; the `language` Zod enum and the `i18n/index` registry include all nine. New translation files `ca/gl/eu/fr/de/pt/it` are typed against `en`'s `Translations`, so key parity is enforced at typecheck.
- Text source: strings shared with Finly are ported from its reviewed translations (settings, themes, errors, backups); the Listly-only strings (collections, items, lists, vault/locked lists, numeric lists, select mode) are translated for each language, plus the nine `lang_*` self-names.
- Flags: native shows emoji for en/es/fr/de/pt/it and a neutral glyph for ca/gl/eu (no emoji flag exists); web renders SVG flags for all nine (Senyera, Galician, Basque added). Regional lists all nine options in order.
- Tests: new `tests/i18n/parity.test.ts` (every language has exactly the same keys as `en`, matching function arity, no empty strings, registry matches `LANGUAGES`); `useLabels` covers a new language. `npm run test:all` green (76 files, 651 tests); typecheck + lint clean.
- Docs: `spec/constitution/2-tech-stack.md` i18n tree; roadmap `029-more-languages`. Per-language README is a later, separate change.

[2026-10-01] fix | ListlyApp/src/screens/settings/DataScreen.tsx, src/components/settings/ConfirmWithTextModal.tsx, src/constants/types.ts
- Fix: *Delete all lists* now uses the same **two-step safeguard** as *Factory reset* — a plain confirmation followed by a modal that requires typing `DELETE` before Delete enables. Previously only factory reset was guarded, so wiping every list took a single tap.
- The typed-confirmation input in `ConfirmWithTextModal` is now **left-aligned** (was centered), matching the app's other inputs and Finly.
- Renamed `FACTORY_RESET_CONFIRMATION` to a generic `DESTRUCTIVE_CONFIRMATION` (both actions share the same `DELETE` token). No i18n changes (the `settings_factory_reset_confirm_hint("DELETE")` copy is reused).
- Tests: `DataScreen.test.tsx` delete-all now asserts the typed modal is required (and cancel skips it). `npm run test:all` green (76 files, 652 tests); typecheck + lint clean.
- Spec 005: Data section bullet + acceptance criterion updated.

[2026-10-01] + | ListlyApp/src/navigation/AppNavigator.tsx, ListlyApp/package.json, README.md + README.{es,ca,gl,eu,fr,de,pt,it}.md, images/screenshots/*
- Docs/release: added the full **multilingual README** (English + 8 translations, nine files total mirroring Finly) with a language bar, an info table, a feature list (features 001-029), a screenshot gallery, a tech-stack table, and Development/Testing/Database/Android-build/Methodology sections. All screenshots are real 375x812 captures of the web build in **dark mode** under `images/screenshots/`.
- App (small, for the screenshot + Finly parity): the drawer now shows the app version (`v{Constants.expoConfig?.version}` = `v1.0.0`) right-aligned at the bottom, mirroring Finly. Added the `expo-constants` dependency to read the version.
- No behavior change beyond the drawer version label; docs-only otherwise. `npm run test:all` green (76 files, 652 tests); typecheck + lint clean.

[2026-10-01] chore | ListlyApp/app.json, ListlyApp/eas.json (new), .easignore (new), .github/workflows/ci.yml, AGENTS.md, docs/harnesses.md, README.md
- Release v1.0.0 scaffolding (mirrors Finly). `app.json`: added `android.versionCode: 1` and `ios.buildNumber: "1.0.0"` (both read by EAS via `cli.appVersionSource: "local"`); `android.adaptiveIcon.backgroundColor` `#FFFFFF` -> `#E6F4FE` (splash stays `#0F172A`).
- Added `ListlyApp/eas.json` (development/preview/production profiles, `appVersionSource: local`, production = store AAB) and root `.easignore` (keystores, generated `android/`+`ios/`, dev artifacts excluded).
- Signing: the official artifact is an **EAS Build** — EAS generates and stores the Android release keystore for the project `projectId`, so future versions share one signature and update in place (no uninstall). Back it up once with `eas credentials`; never commit a keystore (`.gitignore`/`.easignore` already exclude them). The local `gradlew assembleRelease` path stays for smoke tests but is debug-signed. Run `npx eas-cli init` once to create Listly's own `extra.eas.projectId`.
- CI simplified to Finly parity: `ci.yml` drops the scaffold-era "Check app exists" guard and just runs `npm ci` + `npm run test:all`.
- Docs: AGENTS.md gains an EAS release section (official vs local build, versionCode bump rule, key backup, debug-vs-EAS signature) and the I18N section is refreshed to the nine languages; `docs/harnesses.md` documents the official EAS commands + a release-signing note; README build section rewritten to EAS profiles.
- Config/docs only, no app behavior change. `npm run test:all` green (76 files, 652 tests); typecheck + lint clean.

[2026-10-01] fix | ListlyApp/package.json, ListlyApp/app.json (EAS project link), spec/features/031-release-pipeline/*
- Fix: the first EAS build failed `expo doctor` with "Missing peer dependency: expo-font (required by @expo/vector-icons)" - `expo-font` resolved only transitively via `expo`, which works in Expo Go but can crash a standalone/release build. Declared it explicitly (`expo-font ~57.0.4`, mirrors Finly) so all 21 doctor checks pass.
- `eas init` linked the project to Expo (`@alfonfdez/listly`, `extra.eas.projectId` + `owner` in `app.json`); the failed first build was canceled.
- Docs: roadmap 031 + the 031 spec/plan/tasks note the doctor gate and the expo-font requirement. `npx expo-doctor` now reports 21/21; `npm run test:all` green (76 files, 652 tests).

[2026-10-01] feat | ListlyApp/src/utils/copyList.ts, src/hooks/useClipboardCopy.ts, tests/utils/copyList.test.ts
- Feature (032 numeric copy amounts): copying a **numeric** list now includes each item’s amount, quantity and line total, plus a footer with the list **Total** and **Done** sums — e.g. `Milk — 1.20 × 2 = 2.40`, ending with `\n\nTotal: 22.93\nDone: 3.20`. Lines always show `amount × quantity = total` (even for quantity 1); a null amount renders `0.00`; checked items keep the `✅` marker; notes (with `Copy list with notes`) are appended after the numeric segment.
- `buildListCopyText` now takes `{ withNotes, numeric?, labels? }` and stays pure — localized `Total`/`Done` labels are injected by `useClipboardCopy` via `useLabels`, reusing the existing `list_total_label` / `list_done_total_label` (no new i18n keys). Empty numeric lists omit the footer; standard lists are unchanged.
- Tests: `copyList.test.ts` gains numeric cases (qty>1, qty=1, null amount, checked, with-notes, Done-only-checked, empty list, position order) plus a standard-list regression and a standard-ignores-numeric guard. `npm run test:all` green (76 files, 660 tests); typecheck + lint clean.
[2026-10-01] feat | ListlyApp/src/hooks/useItemDraft.ts, src/components/ItemFields.tsx, src/components/ItemFormModal.tsx, src/components/AddItemBar.tsx, tests/hooks/useItemDraft.test.ts, tests/components/ItemFormModal.test.tsx
- Feature (033 amount blank on focus): tapping the **Amount** field of a numeric item no longer forces deleting a pre-filled `0.00`. When the field is empty or parses to `0`, focusing it clears the text so a new amount can be typed immediately; a non-zero amount is left unchanged so it can be edited in place.
- Blurring an untouched (cleared) field restores the previous text (a `0` amount stays `0`, a `null` amount stays empty); typing keeps the typed value and saving persists it. There is still no way to clear an amount to "no amount".
- Logic lives in `useItemDraft` (`onAmountFocus` / `onAmountBlur` + touched/pristine tracking), shared by the edit modal and the add bar; `ItemAmountField` just forwards `onFocus`/`onBlur`. The quantity stepper is unchanged.
- Tests: `useItemDraft` focus/blur cases (blank-when-zero, empty/null, keep-non-zero, restore-untouched, typed-persists) + `ItemFormModal` integration (blank on focus, keep non-zero, restore on blur, typed amount saved). `npm run test:all` green (76 files, 670 tests); typecheck + lint clean.
[2026-10-02] docs | docs/harnesses.md, docs/programming-concepts.md, spec/constitution/2-tech-stack.md
- Docs sync before the v1.0.0 EAS build. `harnesses.md`: suite baseline corrected (76 files / 670 tests) and the 032/033 test coverage added to the `copyList` / `useItemDraft` / `ItemFormModal` descriptions; new "Gradle deprecation warnings (expected - no action)" note (~33 Gradle-10 deprecations from the generated `android/` project and AGP/Kotlin plugins; non-fatal, documented not patched).
- `programming-concepts.md`: added `useRef`, `useEffect`, typed translation packs (key-parity), `Keyboard avoidance`, `Debounce`, `Set`, `Array.prototype.reduce`, `Regular expressions`, and a new **Release and build (EAS)** section (EAS Build, CNG/`expo prebuild`, debug vs release signing, `versionCode` vs `versionName`, build profiles, `expo doctor`); refreshed the i18n entry for the nine languages.
- `2-tech-stack.md`: `@expo/vector-icons` notes the explicit `expo-font` peer dependency; `expo-clipboard` notes numeric-copy amounts/totals; new "Release" section (EAS profiles, version metadata, CNG, `expo-doctor`).
- Docs only, no code change. `npm run test:all` green (76 files, 670 tests). Verified on web at 375px: numeric copy (032) with localized footer, amount blank-on-focus + save (033), locked-list screen, and language switch (es -> en), 0 console errors.

[2026-10-02] fix | ListlyApp/scripts/gen-assets.mjs, ListlyApp/assets/{splash-icon,icon,favicon,android-icon-foreground,android-icon-monochrome}.png
- Fix: the **splash screen icon looked tiny**. The splash PNG rendered the mark at `scale(0.42)`, so the logo filled only **23%** of the 1024 canvas (Finly's splash fills ~54%). Bumped the splash scale to `1.0` so the mark now fills **~55%** of the canvas width, matching Finly's weight; same filename and 1024x1024 canvas, so no `app.json`/config change.
- Also fixed mark **centering**: the mark was authored ~43px left of the canvas center; the `dotX` anchor is now derived so the content midpoint sits exactly on `cx`. The splash is now `L232 R232 T298 B298` (was `L189 R276`).
- Regenerated the five mark-bearing assets via `gen-assets.mjs` (splash-icon 12.0 KB -> 23.4 KB; icon/favicon/foreground/monochrome recentered). `android-icon-background.png` (flat color) is unchanged.
- Assets + generation script only, no app code. `npm run test:all` green (76 files, 670 tests). Local release APK rebuilt (prebuild + assembleRelease) to verify the new splash on device.

[2026-10-03] chore | scripts/append-changelog.mjs, .agents/skills/changelog/SKILL.md, AGENTS.md
- Added `scripts/append-changelog.mjs`: a deterministic appender for `docs/changelog.md` (blank line between entries, CRLF, single trailing newline, and a guard that refuses to write when the existing tail looks truncated).
- Rewrote the `changelog` skill and added an AGENTS.md CHANGELOG section to always use the script instead of hand-editing (the hand-edit approach had produced a missing blank line and a lost trailing period).

[2026-10-03] chore | scripts/append-changelog.mjs, .agents/skills/changelog/SKILL.md
- Made the appender shell-safe: added `--bullets-file <path>` and `--stdin` so bullets with backticks, `$`, or quotes pass through verbatim instead of being mangled by PowerShell quoting; `--stdin` accepts a full entry (`[date] type | files` header + bullets) or bullets-only paired with `--type`/`--files`.
- Verified all three modes (repeated `--bullet`, `--bullets-file`, `--stdin`), plus `--dry-run` and the truncated-tail guard. Documented the shell-safe usage in the `changelog` skill.

[2026-10-03] docs | docs/assets.md, spec/constitution/3-roadmap.md, README.md, README.es.md, README.ca.md, README.gl.md, README.eu.md, README.fr.md, README.de.md, README.pt.md, README.it.md
- Documentation sync before the v1.0.0 release. `docs/assets.md`: the `app.json` snippet now matches reality (`adaptiveIcon.backgroundColor` `#E6F4FE`, plus `backgroundImage`/`monochromeImage` and the `react-native-quick-crypto` plugin), and the splash row reflects the new larger/centered mark (~55% of the canvas) instead of the old 288x288 safe-zone note.
- `spec/constitution/3-roadmap.md`: fixed `010` status `complete.` -> `done.`; corrected the `030` and `031` "not a feature folder" sentences to point at their real `spec/features/030-multilingual-readme/` and `spec/features/031-release-pipeline/` folders.
- `README.md` + the eight translations: the numeric-lists bullet notes the amount field clears on focus when empty/`0.00` (033), and the copy/duplicate bullet notes numeric copy includes amount x quantity = line total plus the Total/Done sums (032). Nine-language parity maintained.

[2026-10-03] fix | ListlyApp/src/components/ListsView.tsx, ListlyApp/src/hooks/useDragOrder.ts, ListlyApp/src/hooks/useCollectionDropZones.ts, ListlyApp/src/hooks/useFrozenKey.ts, ListlyApp/src/hooks/useListsDrag.ts, ListlyApp/tests/hooks/useDragOrder.test.ts, ListlyApp/tests/hooks/useFrozenKey.test.ts, ListlyApp/tests/hooks/useCollectionDropZones.test.ts, ListlyApp/tests/components/ListsView.test.tsx
- Fix: pinning/unpinning a list or collection in select mode reordered the data but the sortable grid kept its **stale measured positions**, so the pinned cards rendered at the old slots and **overlapped** the others (e.g. 4 lists drawn in 2 rows). The lists/collections grids were keyed on the sorted **id set**, which does not change on an order-only change. They are now keyed on the **ordered** ids so any sequence change re-measures the grid; the key is **frozen during an active drag** (new `useFrozenKey` hook) so an in-flight reorder never forces a mid-drag remount/flicker.
- `useDragOrder` now invalidates its optimistic order when the incoming items sequence differs from it (previously only when the id **set** changed), so an external reorder (pin) falls back to the canonical order instead of a stale one. `useCollectionDropZones` exposes a reactive `isDragging` used by the grids. Applies to Home, Lists (grid + list layouts), Collections, and Collection detail (lists and collections).
- Tests: `useDragOrder` external-reorder case; new `useFrozenKey` hook test; `useCollectionDropZones` `isDragging` lifecycle; `ListsView` pin-reflow regression (grid data follows the pinned-first order after refresh). Docs: 021/009/016 specs, `6-screens.md`, a new `programming-concepts.md` entry (remount-to-remeasure), `harnesses.md`. `npm run test:all` green (77 files, 676 tests).

[2026-10-03] feat | ListlyApp/src/utils/pinDrop.ts, ListlyApp/src/database/repositories/listRepo.ts, ListlyApp/src/database/repositories/collectionRepo.ts, ListlyApp/src/hooks/useCollectionDropZones.ts, ListlyApp/src/hooks/useListsDrag.ts, ListlyApp/src/hooks/useListsViewData.ts, ListlyApp/src/hooks/useDragOrder.ts, ListlyApp/src/components/ListsView.tsx, ListlyApp/src/components/EntityTile.tsx
- Feature (021 pin A2): dragging a **single** list/collection across the pinned boundary now **toggles its pin** — drop at/above the pinned block **pins** it, drop below **unpins** it — and keeps the dropped position instead of silently reverting. Applied atomically (position + `pinned`) and refreshed, so the result is **deterministic** (the earlier optimistic-order/`isDragging` race is gone: `isDragging` clears only after reorder + refresh).
- New pure `resolvePinOnDrop` helper; new `listRepo.reorderFromDrag` / `collectionRepo.reorderFromDrag` (transactional); `useCollectionDropZones` computes the pin from the sortable `DragEndParams` (`fromIndex`/`toIndex`/`key`), exposes a reactive `draggingId`, and falls back to a plain reorder without drag metadata; `useListsViewData` handles the collections twin. Group drags fall back to a plain reorder (no pin toggle).
- UI: while a **non-pinned** card is dragged, the pinned block shows a faint accent tint/border (`EntityTile` `pinZoneHint`) hinting that dropping there pins it. Applies to Home, Lists (grid + list), Collections, and Collection detail.
- Tests: `pinDrop` helper; `reorderFromDrag` repo cases; `useCollectionDropZones` pin/fallback/`draggingId`; `EntityTile` `pinZoneHint`; `useDragOrder` updated for the new callback arity. Docs: 021/009/016 specs, `6-screens.md`, `programming-concepts.md`, `harnesses.md`, roadmap. `npm run test:all` green (78 files, 691 tests).

[2026-10-03] refactor | ListlyApp/src/utils/dragParams.ts, ListlyApp/src/utils/pinDrop.ts, ListlyApp/src/database/repositories/shared.ts, ListlyApp/src/database/repositories/listRepo.ts, ListlyApp/src/database/repositories/collectionRepo.ts, ListlyApp/src/hooks/useCollectionDropZones.ts, ListlyApp/src/hooks/useListsViewData.ts, ListlyApp/src/components/ListsView.tsx, ListlyApp/src/components/EntityTile.tsx, ListlyApp/src/components/componentStyles.ts
- Refactor (behavior-preserving): extracted the duplicated drag-metadata check into a pure `readDragMeta` helper (`src/utils/dragParams.ts`), used by `useCollectionDropZones` and `useListsViewData`.
- Added a shared `reorderWithPin` helper in the repository `shared.ts` (atomic position + pin in one transaction); `listRepo.reorderFromDrag` / `collectionRepo.reorderFromDrag` are now thin wrappers over it. Reused the `Flag` type instead of inline `0 | 1`; extracted the pinned-block hint predicate into `shouldShowPinHint` (pure, tested); moved the hint alpha to `componentStyles` as `ALPHA_PIN_HINT`. No behavior change.
- Tests: new `dragParams` helper test; `pinDrop` gains `shouldShowPinHint` cases and an index matrix locking the fromIndex/toIndex semantics. `npm run test:all` green (79 files, 698 tests); typecheck + lint clean.

[2026-10-03] feat | ListlyApp/src/utils/numeric.ts, ListlyApp/src/components/DetailHeader.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/i18n/en.ts, ListlyApp/src/i18n/es.ts, ListlyApp/src/i18n/ca.ts, ListlyApp/src/i18n/gl.ts, ListlyApp/src/i18n/eu.ts, ListlyApp/src/i18n/fr.ts, ListlyApp/src/i18n/de.ts, ListlyApp/src/i18n/pt.ts, ListlyApp/src/i18n/it.ts
- Feature (034 value progress bar): numeric list headers gain a **second progress bar** below the item-count bar showing value-weighted progress (`doneValue / totalValue`), with the numbers (`3.20 / 22.93`) and a right-aligned percentage to two decimals (e.g. `13.96 %`, dot separator, no currency symbol).
- Shown only when the list is numeric and both the total and done values are > 0; hidden otherwise (non-numeric, total 0, or done 0). On numeric lists the slot is **space-reserved** so toggling items never reflows the header. Standard lists are unchanged. a11y label `list_value_progress_label` (added in all nine languages).
- Pure helpers `valueProgressPercent` / `formatPercent2` in `src/utils/numeric.ts`; `DetailHeader` gains a `valueProgress` prop; no DB/repo changes. Tests: numeric helpers + `DetailHeader` + `ListDetailScreen`. `npm run test:all` green (80 files, 705 tests).

[2026-10-03] docs | README.md, README.es.md, README.ca.md, README.gl.md, README.eu.md, README.fr.md, README.de.md, README.pt.md, README.it.md, images/screenshots/06-numeric-list-v2.png, spec/features/026-numeric-lists/1-spec.md
- Docs: refreshed the numeric-list screenshot for the new value progress bar (spec 034) as `images/screenshots/06-numeric-list-v2.png` (375x812, dark mode); the previous PNG is kept so GitHub shows the updated image (a new filename is required to bust its cache).
- Updated the nine READMEs: the screenshot filename now points to `-v2`, the caption mentions the value progress bar, and the numeric-lists feature bullet notes it. `spec/features/026-numeric-lists/1-spec.md` §3 references the value bar added by 034.

[2026-10-03] docs | README.es.md, README.ca.md, README.gl.md, README.eu.md, README.fr.md, README.de.md, README.pt.md, README.it.md, AGENTS.md, spec/constitution/3-roadmap.md
- Docs (pre-release sync): the eight translated READMEs (`es/ca/gl/eu/fr/de/pt/it`) now document the **EAS Build** workflow (profiles table, `appVersionSource: local`, versionCode/keystore notes, and the debug-signed local smoke test), matching the English README and `AGENTS.md` instead of the old `gradlew`-only instructions.
- `AGENTS.md`: refreshed stale lines — branch example now Listly-domain, repositories list includes collection/vault, `i18n/` shows the nine languages, `utils/` no longer lists the removed `language.ts`, and the project structure adds `hooks/`.
- `spec/constitution/3-roadmap.md`: the `026-numeric-lists` header bullet notes the value progress bar added by 034.

[2026-10-04] feat | ListlyApp/src/utils/copyList.ts, ListlyApp/tests/utils/copyList.test.ts, ListlyApp/scripts/gen-assets.mjs, ListlyApp/assets/android-icon-foreground.png, ListlyApp/assets/android-icon-monochrome.png
- Feature: copied lists now separate the title from the items with a **blank line** (`buildListCopyText`), so pasting shows the list name as a heading followed by the items. Applies to both copy actions and both list kinds; an empty list stays the bare name.
- Feature: enlarged the **Android adaptive app icon**. The adaptive foreground (and its monochrome twin) now renders at `scale(1.0)` so the mark fills ~55% of the canvas width (was ~34% at `scale(0.62)`), leaving comfortable padding inside the Android 66% safe zone (a first pass at `scale(1.2)` made it touch the edges, so it was dialled back). Regenerated via `gen-assets.mjs`; requires a new prebuild/EAS build to appear on device.
- Spec 017 gains the blank-line criterion; `docs/assets.md` notes the new foreground scale. `npm run test:all` green (80 files, 705 tests).

[2026-10-04] ~ | ListlyApp/scripts/gen-assets.mjs, ListlyApp/assets/android-icon-foreground.png, ListlyApp/assets/android-icon-monochrome.png, docs/assets.md
- Reduced the Android adaptive icon: the foreground and its monochrome twin now render at `scale(0.9)` (mark fills ~49% of the canvas width, was ~55% at `scale(1.0)`), leaving more padding inside the Android 66% safe zone. Regenerated via `gen-assets.mjs`; requires a new `expo prebuild`/EAS build to appear on device.
- `docs/assets.md`: the foreground/monochrome rows now document `scale(0.9)` / ~49% canvas width.

[2026-10-04] refactor | ListlyApp/src/components/EntityForm.tsx, ListlyApp/src/components/ListForm.tsx, ListlyApp/src/screens/EditListScreen.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/hooks/useMergeFlow.ts, ListlyApp/src/hooks/useMergeNotice.ts, ListlyApp/tests/screens/EditListScreen.test.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx
- Moved the *Merge into…* action from the list-detail toolbar to **Edit List**, as the second button of the bottom stack (order: Delete → Merge → Duplicate → Save). Merge now reuses the shared flow via an injected `onMerged` callback and resets the navigation stack to the target (Home → ListDetail) with the *Merged into* notice, so the deleted source's screen is no longer behind it.
- `EntityForm` now takes an ordered `secondaryActions` list (per-action `primary`/`warning` tone) instead of the single `middleLabel`; `ListForm` forwards it. `ListDetailScreen` drops the merge chip/picker/confirm; its transient notice moved to the new `useMergeNotice` hook.
- Removed the toolbar's first-row merge chip so the batch toolbar is left with the sort pill; updated ListDetail/EditList tests (merge flow moved to `EditListScreen`) and spec docs 013/025 + roadmap.
- `npm run test:all` green (80 files, 704 tests).

[2026-10-04] refactor | ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/hooks/useItemSort.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx
- Made the List-detail sort pill **icon-only** (`swap-vertical` + direction arrow + `chevron-down`, no mode word). The full mode/direction moved into its accessibility label (`"Sort items: Name Ascending"`), so the sort stays discoverable to screen readers and the picker while the toolbar fits one line at 375px in all nine languages (the previous chip showed "Manual"/"Created"/"Erstellt"… and forced a wrap in eu/de/it/es/gl/pt). Removed the now-unused `sortModeLabel` return from `useItemSort`.
- Updated the ListDetail tests (assert the pill hides the mode word + keeps the a11y label) and spec 022 + roadmap.
- `npm run test:all` green (80 files, 704 tests).

[2026-10-04] refactor | ListlyApp/src/screens/ListDetailScreen.tsx
- Forced the List-detail batch toolbar onto a **single line**: the sort pill + All/None/Clear now render in one non-wrapping row (`batchRowSingle`, `flexWrap: 'nowrap'`, gap 6), the compact sort chip keeps its natural width, and the three label pills share the remaining width evenly (`batchButtonFill` → `flex: 1`, `minWidth: 0`) with `numberOfLines={1}` + `flexShrink`, so the row no longer spills to a second line at 375px in any language. Replaces the previous two-row wrap layout (`020`/`022`).
- `npm run test:all` green (80 files, 704 tests).

[2026-10-04] feat | ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/components/DetailHeader.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, ListlyApp/tests/components/DetailHeader.test.tsx
- List detail top area is now **sticky**: the header (icon/name/buttons + count bar + numeric value bar), the transient notices, and the batch toolbar stay fixed above the scrolling items, and above the pinned add bar while the Android keyboard is open (the body keeps `paddingBottom = keyboard height`).
- Numeric lists: removed the redundant **Total**/**Done** text rows — the value progress bar now carries those numbers and is **always shown** (including the zero state `0.00 / 0.00 · 0.00 %`), with a combined a11y label `Value progress: <done> / <total>, <percent> %`. `DetailHeader` drops the `totals` prop; `valueProgress` is now the single numeric input.
- Updated `DetailHeader`/`ListDetailScreen` tests, specs 003/026/034 + roadmap.
- `npm run test:all` green (80 files, 704 tests).

[2026-10-04] docs | README.md, README.es.md, README.ca.md, README.gl.md, README.eu.md, README.fr.md, README.de.md, README.pt.md, README.it.md, images/screenshots/05-list-detail-v2.png, images/screenshots/06-numeric-list-v3.png, images/screenshots/07-add-item-expanded-v2.png, images/screenshots/08-item-edit-v2.png, images/screenshots/05b-edit-list.png, images/screenshots/12-lock-list-v2.png, images/screenshots/13-select-mode-v2.png
- Refreshed the README screenshot gallery (375x812, dark mode) for the recent UI changes: list detail (`05-list-detail-v2.png`, sticky header + single-line sort/All/None/Clear), numeric list (`06-numeric-list-v3.png`, value bar only — Total/Done rows dropped), add-item expanded (`07-add-item-expanded-v2.png`), item edit (`08-item-edit-v2.png`), lock list (`12-lock-list-v2.png`), select mode (`13-select-mode-v2.png`). New filenames bust GitHub's image cache; old PNGs are kept.
- Added a new **Edit list** screenshot (`05b-edit-list.png`) placed after the numeric list, with a description in all nine READMEs.
- Corrected the README text that recent commits invalidated: the numeric-lists feature bullet and caption no longer mention the removed Total/Done rows and now describe the always-visible value bar; the list-detail caption mentions the pinned header. Applied to `README.md` + the eight translations.

[2026-10-04] docs | spec/constitution/3-roadmap.md, spec/constitution/6-screens.md, spec/constitution/4-design-system.md, spec/constitution/2-tech-stack.md, docs/harnesses.md, docs/assets.md
- Pre-release docs accuracy pass for v1.0: `spec/constitution/3-roadmap.md` 026 note now says the value bar (034) carries the Total/Done sums (the standalone rows were removed); `6-screens.md` §4 documents the sticky top area, the single-row icon-only sort + All/None/Clear toolbar, the numeric value bar, and adds 022/034 to the feature tag list; `docs/harnesses.md` marks CI "In use" and replaces the obsolete "guarded / no-op until package-lock.json" note with the current unconditional `npm ci` + `test:all` behavior; `docs/assets.md` splash width corrected to ~54%; `4-design-system.md` refresh of the `warning` token usage comment; `2-tech-stack.md` hooks list refreshed to the current 25 hooks.
- Docs-only; `npm run test:all` green (80 files, 705 tests).

[2026-11-26] fix | ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/components/ListsView.tsx, ListlyApp/src/constants/types.ts, ListlyApp/tests/mocks/react-native-sortables.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, ListlyApp/tests/components/ListsView.test.tsx, spec/features/009-reorder-lists/1-spec.md, spec/features/012-reorder-items/1-spec.md, spec/constitution/3-roadmap.md, docs/programming-concepts.md
- Enabled **drag auto-scroll** in List detail and on Home/Lists/Collections: the item and list sortable grids now receive a `scrollableRef` pointing at an `Animated.ScrollView`, so dragging near the top/bottom edge scrolls continuously. A long shopping list can now be dragged to position #1 in one gesture instead of repeated small drags. Tuned to 90 px activation offset / 1400 px/s.
- Converted the items/lists `ScrollView` to reanimated's `Animated.ScrollView`; added `AUTO_SCROLL_ACTIVATION_OFFSET` / `AUTO_SCROLL_MAX_VELOCITY` constants; regression tests assert the grids are wired to the scroll ref; specs 009/012 + roadmap + `docs/programming-concepts.md` updated.
- `npm run test:all` green (80 files, 707 tests).

[2026-11-26] feat | ListlyApp/src/components/ItemRow.tsx, ListlyApp/src/components/Tile.tsx, ListlyApp/src/components/EntityTile.tsx, ListlyApp/tests/components/ItemRow.test.tsx, ListlyApp/tests/components/EntityTile.test.tsx, spec/features/003-list-detail-screen/1-spec.md, spec/features/016-collections/1-spec.md, spec/constitution/3-roadmap.md
- Long names now wrap to **2 lines** instead of a single ellipsized line: item names in list rows, and list/collection names on tiles (grid cards and list rows).
- Tiles **reserve two lines of name height** regardless of the actual length (explicit `lineHeight` + `minHeight`), so every card and row keeps the same height whether the name is one or two lines; the Lists-screen collection line is reserved on every row so member and standalone rows also match. Detail header stays single-line; the add-item input stays single-line (Enter still submits).
- Added `TILE_NAME_MAX_LINES` / `TILE_NAME_LINE_HEIGHT_RATIO` constants, `tile-name`/`tile-collection` testIDs, and tests for the 2-line wrap + reserved height (item rows and tiles).
- Specs 003/016 + roadmap updated; `npm run test:all` green (80 files, 710 tests).

[2026-11-26] feat | ListlyApp/src/components/ItemRow.tsx, ListlyApp/src/components/FullscreenViewer.tsx, ListlyApp/tests/components/ItemRow.test.tsx, ListlyApp/tests/components/FullscreenViewer.test.tsx, spec/features/003-list-detail-screen/1-spec.md, spec/features/011-item-pictures/1-spec.md, spec/constitution/3-roadmap.md
- Note previews in item rows now show up to **3 lines** (was 2) before ellipsizing; tapping still opens the full note viewer.
- The shared fullscreen viewer (photo + note) now closes by **tapping outside the content** (a backdrop press), in addition to the existing X button — no more having to hit the exact X. Taps on the photo/note itself don't close it (the backdrop is a sibling behind the content), and scrolling a long note still works. Form/picker modals are unchanged (X/button-only close).
- Added tests for the 3-line preview and for backdrop-close vs content-tap; specs 003/011 + roadmap updated.
- `npm run test:all` green (80 files, 712 tests).

[2026-11-26] feat | ListlyApp/src/components/ItemFields.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/constants/types.ts, ListlyApp/tests/components/ItemFields.test.tsx, ListlyApp/tests/components/ItemFormModal.test.tsx, spec/features/003-list-detail-screen/1-spec.md, spec/features/018-drag-list-into-collection/1-spec.md, spec/constitution/3-roadmap.md
- Edit-item modal: the **name** is now a 2-line multiline field (was a single horizontally-scrolling line) and the **note** area shows **5 lines** (was 3), both fixed-height with internal vertical scroll. The field area scrolls while the Delete/Cancel/Save actions stay fixed, so the bigger form stays usable on small screens / with the keyboard. The add-item bar keeps its single-line name (Enter still submits).
- Added `EDIT_ITEM_NAME_LINES` / `EDIT_ITEM_NOTE_LINES` / line-height and padding constants; tests for the multiline name and the 5-line note.
- Documented the Home drag-into-collection ↔ auto-scroll known limitation in `spec/features/018-drag-list-into-collection/1-spec.md` (workaround + deferred fix options).
- `npm run test:all` green (80 files, 714 tests).

[2026-11-26] chore | ListlyApp/scripts/i18n.mjs, ListlyApp/tests/tooling/i18n.test.ts, ListlyApp/tests/i18n/encoding.test.ts, ListlyApp/package.json, AGENTS.md, docs/harnesses.md
- Added the **i18n helper** (`scripts/i18n.mjs`, `npm run i18n`): `list`/`add`/`set`/`remove` keys across all nine language files, with parity/arity checks, `--values-file` (for function values and anything with quotes/backticks/`$`), all-or-nothing writes, CRLF/comments preserved. Ported `tests/tooling/i18n.test.ts`.
- Added the **encoding guard** `tests/i18n/encoding.test.ts` (no replacement characters, no UTF-8-as-Latin-1 mojibake, no `?` inside words; `?` parity with English). The guard immediately caught a false positive on the valid Portuguese `Âmbar`, so the mojibake heuristic now flags only `Ã`/`Â` followed by a high Latin-1 char/whitespace plus the `â€` prefix.
- Fixed `AGENTS.md`: i18n keys are `snake_case` (not `lowercase.with.dots`); added the "never write non-ASCII through the shell" rule and the `npm run i18n` commands. `docs/harnesses.md`: i18n row + suite baseline 82 files / 754 tests.
- `npm run test:all` green (82 files, 754 tests).

[2026-11-26] chore | ListlyApp/eslint.config.mjs, .editorconfig, ListlyApp/package.json, ListlyApp/package-lock.json, AGENTS.md, docs/assets.md, docs/harnesses.md, ListlyApp/src (formatting pass), ListlyApp/tests (formatting pass)
- Adopted Finly-grade **lint + formatting**: `eslint.config.mjs` with `@stylistic` (2-space indent, single quotes, double JSX quotes, semicolons, trailing commas, no trailing spaces, final newline, no BOM). The deprecated `object-curly-spacing` + `array-bracket-spacing` pair became one `list-style` rule (no plugin deprecation warnings; it also normalized lone closing brackets in 16 files). `eslint-plugin-boundaries` enforces the layer import policies, adapted to Listly (constants/utils/i18n/database/context/hooks/components/screens/navigation), plus Node globals for scripts and the test-only React override.
- `npm run lint` now lints **src + tests + scripts + configs** with `--max-warnings 0`; added `npm run lint:fix` and a root `.editorconfig` mirroring the rules. New devDependencies: `@stylistic/eslint-plugin`, `eslint-plugin-boundaries`, `globals`, `sharp` (so `scripts/gen-assets.mjs` runs directly instead of borrowing Finly's install).
- Ran the formatting pass across the app and fixed the remaining lint errors/warnings (test unused vars, duplicate imports, `import/first`, `gen-assets` `sharp`/`Buffer`), plus three Listly-specific boundary allowances. `docs/assets.md` no longer says sharp is not a dependency; `AGENTS.md` gained the LINT/FORMATTING section; `docs/harnesses.md` lint row updated.
- `npm run test:all` green (82 files, 754 tests).

[2026-11-26] fix | ListlyApp/src/database/migrations/index.ts, ListlyApp/src/database/migrations/003_list_position.ts, ListlyApp/src/database/migrations/004_item_pictures.ts, ListlyApp/src/database/database.ts, ListlyApp/tests/database/migrations.test.ts, ListlyApp/tests/database/upgrade.test.ts, ListlyApp/tests/fixtures/upgrade/v1.0.0.sql, ListlyApp/tests/database/dbDrift.test.ts, ListlyApp/tests/database/listRepo.test.ts, ListlyApp/tests/database/listContract.test.ts, ListlyApp/tests/database/collectionRepo.test.ts, AGENTS.md, docs/upgrade-testing.md, docs/harnesses.md
- Added the versioned migration chain in `src/database/migrations/index.ts` (`SCHEMA_VERSION` 9, `RELEASED_BASELINE` 9, ordered `MIGRATIONS`, `migrateDatabase`): a fresh database runs the chain, a v1.0.0 database runs only the missing steps, and anything at or above the released baseline is never dropped. Only pre-release databases (1-8) are rebuilt, with a warning. This closes the latent data loss where the next `SCHEMA_VERSION` bump would have dropped every table on every 1.0.0 install.
- Rebuilt `src/database/database.ts` on `migrateDatabase`; `getDatabase` / `initDatabase` now clear their cached promise after a failure so the app retry path works.
- Added the frozen `tests/fixtures/upgrade/v1.0.0.sql` snapshot and `tests/database/upgrade.test.ts` (every row survives the upgrade, twice), plus `tests/database/migrations.test.ts` (chain guard: bumping `SCHEMA_VERSION` without a step fails CI; a future 9 -> 10 step keeps the data; a newer database is untouched).
- Removed the dead `003_list_position.ts` / `004_item_pictures.ts` migrations (their columns are part of the canonical schema) and pointed the repo tests and `dbDrift.test.ts` at `migrateDatabase`.
- Docs: new `docs/upgrade-testing.md` (what CI checks, fixture rules, manual device upgrade procedure, how to add the next migration), `AGENTS.md` DATABASE rules and `docs/harnesses.md` upgrade row + baseline (84 files, 767 tests).
- `npm run test:all` green (84 files, 767 tests).

[2026-11-27] feat | ListlyApp/scripts/screenshots/capture.mjs, ListlyApp/scripts/screenshots/manifest.mjs, ListlyApp/scripts/screenshots/fixture.json, ListlyApp/tests/tooling/screenshots.test.ts, ListlyApp/src/navigation/AppNavigator.tsx, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/app.json, ListlyApp/package.json, ListlyApp/package-lock.json, README.md, README.es.md, README.ca.md, README.gl.md, README.eu.md, README.fr.md, README.de.md, README.pt.md, README.it.md, images/screenshots/v1.1.0-*.png, AGENTS.md, docs/screenshots.md, docs/harnesses.md
- Added the release screenshot harness: `npm run screenshots` (`scripts/screenshots/{capture.mjs,manifest.mjs,fixture.json}`) drives the web app with `playwright-core`, imports a committed schema-9 backup through Settings -> Data -> Import, and writes 21 `v1.1.0-*` PNGs at 375x812 (English, dark), failing on console errors; it starts and stops Expo web (with `--clear`) itself.
- Fixed a web overflow in the numeric add bar (`minWidth: 0` on the flexed amount input) that clipped the line total at 375px.
- The drawer footer now reads the version from `app.json` (`appConfig.expo.version`), so it always matches the release config instead of a stale web manifest.
- Bumped to **1.1.0** before capturing: `app.json` (`version` / `ios.buildNumber` / `android.versionCode` 2), `package.json` and the version row in all 9 READMEs.
- Added `tests/tooling/screenshots.test.ts` (the fixture parses as a schema-9 backup with consistent ids/FKs/config keys, and the 9 READMEs reference the exact ordered `v1.1.0-*` set with every file present), the `playwright-core` devDependency, the `screenshots` script and `docs/screenshots.md`; `AGENTS.md` gained the SCREENSHOTS section and `docs/harnesses.md` the harness row.
- `npm run test:all` green (86 files, 776 tests).

[2026-11-27] fix | ListlyApp/src/components/CharCounter.tsx, ListlyApp/src/components/FormField.tsx, ListlyApp/src/components/FormHint.tsx, ListlyApp/src/components/EntityForm.tsx, ListlyApp/tests/components/CharCounter.test.tsx, ListlyApp/tests/screens/CreateListScreen.test.tsx, ListlyApp/tests/screens/EditListScreen.test.tsx, ListlyApp/tests/screens/EditCollectionScreen.test.tsx, spec/features/035-form-name-feedback/1-spec.md, spec/features/035-form-name-feedback/2-plan.md, spec/features/035-form-name-feedback/3-tasks.md, spec/constitution/3-roadmap.md
- The Create/Edit list and collection name field is no longer flagged before interaction: `touched` is set on change or blur, the red border and the "why you can't save" hint only appear afterwards, and the hint moved from under the input to a reserved two-line band above the submit button.
- Added a live `current/max` name counter to the "Name" label row (new `FormField` right slot); `CharCounter` now turns red **and bold** at the limit (item name/note counters included), and the new `FormHint` band announces changes to screen readers.
- Added `spec/features/035-form-name-feedback/` (1-spec, 2-plan, 3-tasks) plus the roadmap entry; tests for `CharCounter` and the create/edit list and collection screens.
- `npm run test:all` green (86 files, 776 tests).

[2026-11-27] fix | ListlyApp/app.json, AGENTS.md, spec/constitution/7-platform-differences.md, spec/features/005-settings-screen/1-spec.md, spec/constitution/3-roadmap.md
- Disabled Android OS auto-backup (`expo.android.allowBackup: false` in `app.json`): the app-private SQLite database was being copied by Android's cloud backup and **restored on reinstall**, so a fresh install came back with a previous install's data (seen while testing v1.1.0, and previously fixed in Finly). With the flag off, `android:allowBackup="false"` in the packaged manifest disables cloud backup/restore (and `adb backup`), so a reinstall starts empty and data moves only through Settings -> Data -> Export/Import.
- Documented the behaviour in `AGENTS.md` (Android release section), `spec/constitution/7-platform-differences.md` (platform table) and the backup spec (`spec/features/005-settings-screen/` incl. a new acceptance criterion); roadmap entry added.
- `npm run test:all` green (86 files, 776 tests).

[2026-11-27] fix | ListlyApp/src/components/PhotoSection.tsx, ListlyApp/src/components/ItemPhotosField.tsx, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/constants/types.ts, ListlyApp/tests/components/PhotoSection.test.tsx, ListlyApp/tests/components/AddItemBar.test.tsx, images/screenshots/v1.1.0-06-a-add-item-expanded.png, spec/features/011-item-pictures/1-spec.md, spec/constitution/3-roadmap.md
- The inline add bar's expanded details area is now compact: photo tiles shrink to 56x56 (20px "+" icon, 18px remove badge, tighter label/gaps) while the edit modal keeps its 80x80 tiles; `PhotoSection`/`ItemPhotosField` take an opt-in `compact` prop.
- The add-bar note input now reserves 3 lines by default (`ADD_ITEM_NOTE_LINES`, height from the edit-modal line-height/padding tokens) and scrolls longer text inside the field.
- Tests cover both tile sizes (`PhotoSection`) and the 3-line note/compact tiles (`AddItemBar`); `v1.1.0-06-a-add-item-expanded.png` re-captured; spec 011 + roadmap updated.
- `npm run test:all` green (86 files, 779 tests).

[2026-11-27] refactor | ListlyApp/src/constants/types.ts, ListlyApp/src/components/PhotoSection.tsx, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/FormHint.tsx, ListlyApp/src/components/CharCounter.tsx, ListlyApp/tests/components/PhotoSection.test.tsx, ListlyApp/tests/components/AddItemBar.test.tsx, ListlyApp/scripts/screenshots/manifest.mjs, ListlyApp/scripts/screenshots/capture.mjs, docs/harnesses.md
- Extracted the compact add-bar values into named tokens: `PHOTO_METRICS` (`regular` / `compact`: tile size, "+" and badge icons, badge offset, title size/margin, row gap, section margin) in `src/constants/types.ts`, consumed by `PhotoSection`; the add-bar note padding now derives from `EDIT_ITEM_FIELD_VERTICAL_PADDING` instead of literals, and the hint/counter components use named size/margin constants.
- Named the screenshot harness constants: `LOCK_PASSPHRASE` in `manifest.mjs` and `VIEWPORT` / `LOCALE` / `TIMEZONE` / `COLOR_SCHEME` in `capture.mjs`.
- Tests import `PHOTO_METRICS`/`ADD_ITEM_NOTE_LINES` instead of hardcoding sizes, and a new `AddItemBar` case proves the compact details (3-line note, 56px tile) also apply to numeric lists. No visual change.
- `npm run test:all` green (86 files, 780 tests).

[2026-11-27] fix | ListlyApp/src/components/PhotoSection.tsx, ListlyApp/src/constants/types.ts, ListlyApp/tests/components/PhotoSection.test.tsx, ListlyApp/scripts/screenshots/manifest.mjs, images/screenshots/v1.1.0-06-a-add-item-expanded-v2.png, images/screenshots/v1.1.0-06-a-add-item-expanded.png, README.md, README.es.md, README.ca.md, README.gl.md, README.eu.md, README.fr.md, README.de.md, README.pt.md, README.it.md, spec/features/011-item-pictures/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Renamed the updated add-bar screenshot to `v1.1.0-06-a-add-item-expanded-v2.png` (new filename so GitHub's README image cache serves the new layout) and updated the reference in all 9 READMEs; the old PNG was removed.
- The compact photo section no longer renders the "Photos" title (it wasted vertical space): the dashed add tile now uses the image icon (`images-outline`) instead of "+", while the edit modal keeps the title and "+" tile. `PHOTO_METRICS` carries the icon names; `PhotoSection` tests cover the hidden title.
- Spec 011 + roadmap updated; `npm run test:all` green (86 files, 781 tests).

[2026-11-27] fix | ListlyApp/src/components/ListsView.tsx, ListlyApp/src/screens/ListsScreenBase.tsx, ListlyApp/src/components/ScreenShell.tsx, ListlyApp/src/components/componentStyles.ts, ListlyApp/tests/screens/HomeScreen.test.tsx, ListlyApp/tests/screens/CollectionDetailScreen.test.tsx, spec/constitution/7-platform-differences.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Standardised the FAB position: `ListsView` no longer renders its own `ScreenShell`; `ListsScreenBase` and `CollectionDetailScreen` own exactly one, so Home, Lists, Collections and Collection detail all apply the bottom safe-area inset once (Collection detail was nesting two and pushing the FAB up on devices with a home indicator/gesture bar).
- Kept the shared `Fab` at `FAB_BOTTOM_OFFSET = 56` (Finly parity) and added `LIST_BOTTOM_FAB_PADDING` (= offset + size + 16) for the list scroll padding so the last row clears the FAB.
- `ScreenShell` exposes `testID="screen-shell"`; Home and Collection detail tests assert exactly one shell. Documented the rule in the platform-differences constitution; roadmap entry added.
- `npm run test:all` green (86 files, 783 tests).

[2026-11-27] feat | ListlyApp/src/components/ItemFields.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/LockListModal.tsx, ListlyApp/src/constants/types.ts, ListlyApp/tests/components/ItemFields.test.tsx, ListlyApp/tests/components/ItemFormModal.test.tsx, ListlyApp/tests/components/LockListModal.test.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, spec/features/036-form-feedback-standard/1-spec.md, spec/features/036-form-feedback-standard/2-plan.md, spec/features/036-form-feedback-standard/3-tasks.md, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Standardised form feedback. Character counters now sit in the label row when the field has one: the item edit modal's Name/Note counters moved out of the inputs into `FormField right` (the label-less add bar keeps its counters underneath), matching the list/collection forms and Finly.
- Every invalid field now gets a red border: item edit modal (empty/duplicate name), add bar, and the lock-list modal (only the field that needs fixing: passphrase, confirm or current). Full-screen forms keep the touch-gated hint band above Save; modals keep the message inline because the keyboard covers the footer.
- Used the saved room in the edit-item modal: Name 3 lines, Note 7 lines, photo tiles 64x64 (from 80) with the same `images-outline` icon as the compact add bar, and reduced photo/button gaps.
- Added `spec/features/036-form-feedback-standard/`, a Forms section in `spec/constitution/4-design-system.md` and a roadmap entry. The `06-b-item-edit` screenshot refresh is deferred to the next UI batch.
- `npm run test:all` green (86 files, 785 tests).

[2026-11-27] fix | ListlyApp/src/components/EntityForm.tsx, ListlyApp/src/components/FormHint.tsx, ListlyApp/src/components/FormField.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/constants/types.ts, spec/features/035-form-name-feedback/1-spec.md, spec/features/036-form-feedback-standard/1-spec.md, spec/features/036-form-feedback-standard/2-plan.md, spec/features/036-form-feedback-standard/3-tasks.md, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md
- Moved the Create/Edit list and collection name hint back **inline under the field** (touch-gated) and deleted the `FormHint` band: with the keyboard open the band above Save sat below the fold, so the message is now always visible next to the input. `FormField`'s error text announces itself as an alert; the red border rule is unchanged. This makes every form use the same rule: inline message under the invalid field + red border.
- Reduced the edit-item modal photo→buttons gap to a single 8px (`PHOTO_METRICS.regular.bottomMargin` 8→0, button row margin 8→0).
- Specs updated: 035 (superseded note), 036, design-system (inline everywhere) and roadmap; `03-create-list`, `05-edit-list` and `06-b-item-edit` screenshots are due for the deferred `-v2` refresh.
- `npm run test:all` green (86 files, 785 tests).

[2026-11-27] refactor | ListlyApp/src/components/FieldError.tsx, ListlyApp/src/components/componentStyles.ts, ListlyApp/src/components/FormField.tsx, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/LockListModal.tsx, ListlyApp/src/components/VaultUnlockView.tsx, ListlyApp/src/components/EntityForm.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/components/PhotoSection.tsx, ListlyApp/src/components/ItemFields.tsx, ListlyApp/src/components/EntityTile.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/hooks/useClipboardCopy.ts, ListlyApp/src/database/backup.ts, ListlyApp/src/constants/layout.ts, ListlyApp/src/constants/types.ts, ListlyApp/tests/components/AddItemBar.test.tsx, ListlyApp/tests/components/ItemFields.test.tsx, ListlyApp/tests/components/ItemFormModal.test.tsx, ListlyApp/tests/components/PhotoSection.test.tsx, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md
- Added a single inline error renderer: new `FieldError` (red, 12px, `role="alert"` + polite live region) is now used by `FormField`, `AddItemBar`, `LockListModal` and `VaultUnlockView`, and the repeated red-border logic became `fieldBorderColor(colors, invalid)` in `componentStyles` (used by the entity/item forms, add bar, lock modal and unlock view).
- Replaced the remaining `'numeric'` / `'standard'` literals with `LIST_KINDS` in `EntityTile`, `ListDetailScreen`, `useClipboardCopy` and the backup Zod enum.
- Moved the UI layout tokens to `src/constants/layout.ts` (`PHOTO_METRICS`, `EDIT_ITEM_*`, `ADD_ITEM_NOTE_LINES`); `constants/types.ts` keeps behavioural constants and types. Imports/tests updated.
- Documented the error primitives in the design system and added a roadmap entry; no behaviour or pixel changes, so no screenshot refresh. Deferred the bigger splits (`ListDetailScreen`, `ListsView`, shared input/typography tokens) to after 1.1.0.
- `npm run test:all` green (86 files, 785 tests).

[2026-11-27] refactor | ListlyApp/tests/helpers/style.ts, ListlyApp/tests/helpers/colors.ts, ListlyApp/tests/components/AddItemBar.test.tsx, ListlyApp/tests/components/CharCounter.test.tsx, ListlyApp/tests/components/ColorGrid.test.tsx, ListlyApp/tests/components/EntityTile.test.tsx, ListlyApp/tests/components/ItemFormModal.test.tsx, ListlyApp/tests/components/ItemRow.test.tsx, ListlyApp/tests/components/LockListModal.test.tsx, ListlyApp/tests/components/PhotoSection.test.tsx, ListlyApp/tests/screens/CreateListScreen.test.tsx, ListlyApp/tests/screens/EditListScreen.test.tsx, ListlyApp/tests/screens/HomeScreen.test.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, ListlyApp/tests/screens/ListsScreen.test.tsx
- De-duplicated the test helpers: `flattenStyle` was copy-pasted in 12 test files and `colorLabel` in 3. They now live in `tests/helpers/style.ts` and `tests/helpers/colors.ts`, and the local copies (plus the imports they made unused) were removed.
- Test-only change, no runtime or pixel impact. `npm run test:all` green (86 files, 785 tests).

[2026-11-27] docs | ListlyApp/scripts/screenshots/manifest.mjs, images/screenshots/v1.1.0-03-create-list-v2.png, images/screenshots/v1.1.0-05-edit-list-v2.png, images/screenshots/v1.1.0-06-b-item-edit-v2.png, images/screenshots/v1.1.0-03-create-list.png, images/screenshots/v1.1.0-05-edit-list.png, images/screenshots/v1.1.0-06-b-item-edit.png, README.md, README.es.md, README.ca.md, README.gl.md, README.eu.md, README.fr.md, README.de.md, README.pt.md, README.it.md
- Refreshed the three v1.1.0 screenshots whose UI changed after the first capture: `03-create-list` and `05-edit-list` (no hint band above the submit button) and `06-b-item-edit` (counters in the label rows, 3 name / 7 note lines, 64x64 photo tile with the image icon, 8px gap to the buttons).
- Renamed them to `v1.1.0-*-v2.png` (new filenames so GitHub's README image cache serves the new layout), updated the manifest keys, removed the old PNGs and pointed all 9 READMEs at the new files. The other 18 screenshots are unchanged (web pixels, insets 0).
- `npm run test:all` green (86 files, 785 tests).

[2026-11-27] chore | ListlyApp/package.json, ListlyApp/package-lock.json
- Updated the Expo dependency set to the SDK 57 patch versions `expo-doctor` expects: `expo` 57.0.26 -> 57.0.34, `expo-constants` 57.0.20 -> 57.0.25, `expo-image-picker` 57.0.20 -> 57.0.22, `expo-sharing` 57.0.22 -> 57.0.27, `expo-splash-screen` 57.0.9 -> 57.0.12 and `expo-sqlite` 57.0.3 -> 57.0.7 (via `npx expo install`).
- `npx expo-doctor` is back to 21/21 and `npm run test:all` stays green (86 files, 785 tests).

[2026-11-27] docs | docs/upgrade-testing.md, AGENTS.md
- Recorded the 1.1.0 in-place upgrade verification in `docs/upgrade-testing.md`: EAS 1.0.0 -> EAS 1.1.0 preview (versionCode 2, build 91cb518d-d0bd-4ee3-bf28-2e833c8925d7, commit 7f5ef41) without uninstalling; the app works, data/settings preserved and the drawer shows v1.1.0. iOS simulator build deferred to 1.1.1.
- `AGENTS.md`: no Google Play production AAB unless explicitly asked - the GitHub release APK (EAS preview) is the distribution path.

[2026-11-27] chore | ListlyApp/eas.json, AGENTS.md, docs/harnesses.md
- Added the `preview-simulator` EAS profile (`extends: preview`, `ios.simulator: true`), matching Finly, so the iOS Simulator artifact is built with `npx eas-cli build --platform ios --profile preview-simulator` (a `.tar.gz` for compile verification, not device-signed).
- Documented the four profiles and the simulator command in `AGENTS.md` and `docs/harnesses.md`.

[2026-11-27] ~ | ListlyApp/src/constants/layout.ts, ListlyApp/src/components/ItemFields.tsx, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/components/ItemRow.tsx, ListlyApp/tests/components/ItemFields.test.tsx, ListlyApp/tests/components/AddItemBar.test.tsx, ListlyApp/tests/components/ItemFormModal.test.tsx, spec/features/026-numeric-lists/1-spec.md, spec/constitution/3-roadmap.md
- Numeric line totals render in a fixed, right-aligned slot that fits the clamped maximum (999999.99) plus a 16px right gap reserved for a future currency symbol, so a long total no longer squeezes the Amount/Quantity fields (add bar, item rows and edit modal).
- The Edit item modal shows a read-only live Total under Amount/Quantity; the item-row detail can shrink to one line while the total keeps its slot.
- Added tests for the fixed slot, the clamped maximum and the live modal total; web 375px verified with 0 console errors.

[2026-11-28] ~ | ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/components/QuantityStepper.tsx, ListlyApp/src/components/ItemFields.tsx, ListlyApp/src/constants/layout.ts, ListlyApp/tests/components/ItemFormModal.test.tsx, spec/features/026-numeric-lists/1-spec.md, spec/constitution/3-roadmap.md
- Moved the edit-modal Total into the same row as Amount and Quantity: it is now a read-only bordered field to the right of Quantity, with the same 40px height and label row, while keeping the fixed right-aligned slot and 16px currency gap.
- Fitted the three controls at 375px: narrower total slot (78px content), compact quantity stepper (26px buttons, 42px value), 6px gaps and a tighter amount input padding; 2-3 digit and 5-digit quantities no longer resize the row.

[2026-11-28] ~ | ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/tests/components/ItemFormModal.test.tsx, spec/features/026-numeric-lists/1-spec.md, spec/constitution/3-roadmap.md
- The edit-modal Total is now plain right-aligned text with no input border/background (same as the compact add bar), still in the Amount/Quantity row with the same 40px cell height and the 16px currency gap.

[2026-11-28] feat | ListlyApp/src/constants/currencies.ts, ListlyApp/src/constants/types.ts, ListlyApp/src/constants/layout.ts, ListlyApp/src/database/schemas.ts, ListlyApp/src/database/configDefaults.ts, ListlyApp/src/utils/numeric.ts, ListlyApp/src/utils/copyList.ts, ListlyApp/src/hooks/useAmountFormat.ts, ListlyApp/src/hooks/useItemDraft.ts, ListlyApp/src/hooks/useClipboardCopy.ts, ListlyApp/src/components/ItemFields.tsx, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/components/ItemRow.tsx, ListlyApp/src/components/DetailHeader.tsx, ListlyApp/src/components/settings/OptionPickerModal.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/screens/settings/RegionalScreen.tsx, ListlyApp/src/i18n, spec/features/037-currency-format, spec/constitution/3-roadmap.md
- Added Settings -> Regional -> Money format: currency (None + 30, searchable) and Plain / Dot / Comma number formatting, stored in config and defaulting to None + Plain.
- Added formatAmount/toDisplayAmount/formatAmountInput and separator-aware parsing; amounts, line totals, value bar, edit Total, clipboard and percentages now use the configured symbol and separator, and the amount input displays comma when selected.
- Line totals reserve the active currency suffix (3-letter codes move to the edit-modal Total label) without shifting the Amount/Quantity fields.
- Added 9-language currency/format keys, test coverage and 375px verification with EUR and CHF; per-list overrides remain for PR 2.

[2026-11-28] fix | ListlyApp/src/constants/layout.ts, ListlyApp/src/components/ItemFields.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/tests/components/ItemFields.test.tsx, spec/features/037-currency-format/1-spec.md, spec/features/026-numeric-lists/1-spec.md, spec/constitution/3-roadmap.md
- Fixed the edit-modal Total ellipsis with grouped values: the fixed slot now fits the grouped maximum (999.999,99 / 999,999.99) and scales with the OS font scale, so Android font scaling cannot truncate it.
- The Amount input gives up the extra width (still scrolls internally at the maximum) and the total cell no longer flex-shrinks.

[2026-11-28] style | ListlyApp/src/screens/settings/RegionalScreen.tsx, spec/features/037-currency-format/1-spec.md, spec/features/037-currency-format/2-plan.md, spec/constitution/3-roadmap.md
- Reordered the Decimal separator options to Plain, Comma, Dot (matching Finly's Comma/Dot order) in the Regional money picker.

[2026-11-28] feat | ListlyApp/src/database/migrations/010_list_amount_format.ts, ListlyApp/src/database/migrations/index.ts, ListlyApp/src/database/schemas.ts, ListlyApp/src/database/drizzle/schema.ts, ListlyApp/src/database/types.ts, ListlyApp/src/database/backup.ts, ListlyApp/src/database/repositories/listRepo.ts, ListlyApp/src/utils/numeric.ts, ListlyApp/src/hooks/useClipboardCopy.ts, ListlyApp/src/components/ItemRow.tsx, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/components/NumericListFormatFields.tsx, ListlyApp/src/screens/CreateListScreen.tsx, ListlyApp/src/screens/EditListScreen.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/i18n, spec/features/037-currency-format, spec/constitution/3-roadmap.md
- Added per-list numeric format overrides: nullable lists.currency / lists.amount_format (null = inherit, none = no symbol), with Use global (…) / None / currency and Use global (…) / Plain / Comma / Dot selectors in Create/Edit list for numeric lists.
- Added SCHEMA_VERSION 10 with an idempotent migration, Zod/Drizzle/listRepo/backup support, duplicate carry-over, and schema-9 backups importing as inherit; per-list formats now drive every numeric surface and clipboard.
- Added tests for the migration, repos, backup/legacy import, resolver, list forms and a per-list detail screen; docs/roadmap updated.

[2026-11-28] docs | AGENTS.md, docs/upgrade-testing.md
- Updated the database notes for schema 10: AGENTS.md records the new SCHEMA_VERSION (9 was v1.0.0) and docs/upgrade-testing.md describes the 9→10 migration (new nullable per-list format columns).

[2026-11-28] fix | ListlyApp/src/constants/currencies.ts, ListlyApp/src/utils/numeric.ts, ListlyApp/src/utils/copyList.ts, ListlyApp/tests/utils/copyList.test.ts, ListlyApp/tests/utils/numeric.test.ts, spec/features/032-numeric-copy-amounts/1-spec.md, spec/features/037-currency-format/1-spec.md, spec/constitution/3-roadmap.md
- Clipboard copies of numeric lists now use ISO currency codes (USD, EUR) instead of symbols, so a `$...$` pair no longer makes Samsung Notes paste the line as a formula; the UI keeps the symbols.
- Added tests for USD (no `$`), EUR and no-currency copy text; spec 032/037 and roadmap updated.

[2026-11-28] style | ListlyApp/src/components/DetailHeader.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/components/DetailHeader.test.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, spec/features/003-list-detail-screen/1-spec.md, spec/features/020-complete-all-and-clear-completed/1-spec.md, spec/constitution/3-roadmap.md
- List-detail header: the name now takes its own row (one line, tail ellipsis) with the edit pencil, and the count plus copy/copy-with-notes/copy-to-list/lock actions moved to a second row; the copied feedback shrinks instead of pushing the count.
- The list name and header action icons use the theme text color instead of the list color (icon badge and bars keep the list color).
- The batch None action now uses the primary color when enabled (matching All) and the secondary text color when disabled.

[2026-11-28] style | ListlyApp/src/components/DetailHeader.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/components/DetailHeader.test.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, spec/features/003-list-detail-screen/1-spec.md, spec/constitution/3-roadmap.md
- List-detail header: the name now uses up to two lines with tail ellipsis, the copy/lock actions moved to their own right-aligned row, and the count row gained a right-aligned percentage (2 decimals, list separator) aligned with the numeric amount percentage.
- The item count and amount counters now share the same full-width left edge; the count row uses the same font size as the value row.

[2026-11-28] style | ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/PhotoSection.tsx, ListlyApp/src/components/QuantityStepper.tsx, ListlyApp/tests/components/AddItemBar.test.tsx, ListlyApp/tests/components/PhotoSection.test.tsx, spec/features/003-list-detail-screen/1-spec.md, spec/constitution/3-roadmap.md
- The list-detail add bar now uses the card surface with a 1px top border, matching the select-mode action bar, so the bottom composer is visually separate from the list.
- Its inputs, details toggle, quantity stepper and compact photo tiles switch to the screen background; the edit modal keeps its regular surface tiles.

[2026-11-28] style | ListlyApp/src/components/DetailHeader.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, spec/features/003-list-detail-screen/1-spec.md, spec/constitution/3-roadmap.md
- List-detail top area: reordered to title, item/value counters and bars, then the copy/lock actions, with the batch toolbar last; the whole sticky area now uses the card surface with a 1px bottom border, mirroring the bottom composer.
- The batch toolbar gap was tightened so the surface border sits closer to the chips.

[2026-11-28] style | ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, spec/features/003-list-detail-screen/1-spec.md, spec/constitution/3-roadmap.md
- Split the list header card (title, counters, bars, copy/lock actions) from the item batch toolbar, which now sits outside it on the screen background.
- Keep the 1px bottom border on the header card as the only divider, and align the batch chips with the card content.

[2026-11-28] fix | ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/DetailHeader.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/constants/layout.ts, ListlyApp/tests/components/AddItemBar.test.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, spec/features/003-list-detail-screen/1-spec.md, spec/constitution/3-roadmap.md
- Make the add-bar note start at the top-left: its own style overrides the shared centered input, with 8px vertical padding.
- Tighten the composer (8px amount gap, 48px compact photo tiles, 6px gap, padding 6/8) and the header (18px action icons, gap 6, card padding 10).
- Hide the copy/lock actions row and the item batch toolbar while the keyboard is open so all composer rows fit above it.

[2026-11-28] fix | ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/ItemFields.tsx, ListlyApp/src/components/DetailHeader.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/i18n/en.ts, ListlyApp/src/i18n/es.ts, ListlyApp/src/i18n/ca.ts, ListlyApp/src/i18n/gl.ts, ListlyApp/src/i18n/eu.ts, ListlyApp/src/i18n/fr.ts, ListlyApp/src/i18n/de.ts, ListlyApp/src/i18n/pt.ts, ListlyApp/src/i18n/it.ts, ListlyApp/tests/components/AddItemBar.test.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, spec/features/003-list-detail-screen/1-spec.md, spec/constitution/3-roadmap.md
- Hide the add composer char counters and turn the field border red at the max length, with an accessibility hint/announcement instead of an extra row.
- Restore the 20px copy/lock icons, widen their spacing to 8px, and trim the header-to-batch gap.
- Add the item_max_length_reached string in all nine languages.

[2026-11-28] fix | ListlyApp/src/components/DetailHeader.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/components/DetailHeader.test.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, spec/features/003-list-detail-screen/1-spec.md, spec/constitution/3-roadmap.md
- Move the copy confirmation into a fixed-height slot under the actions row so the buttons no longer shift sideways when it appears.
- Reserve the slot's height and match its line height, so showing and clearing the message moves nothing.

[2026-11-28] fix | ListlyApp/src/components/AddItemBar.tsx, ListlyApp/tests/components/AddItemBar.test.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, spec/features/003-list-detail-screen/1-spec.md, spec/constitution/3-roadmap.md
- Stop turning the add-field border red at the maximum length: the value is valid and the item can still be added, so red wrongly read as an error. Keep the accessibility hint and announcement.

[2026-11-28] style | ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, spec/features/003-list-detail-screen/1-spec.md, spec/constitution/3-roadmap.md
- Fill the sort chip with the card surface and switch it to the primary tint when a non-manual order is active, so it reads as a setting next to the three outline bulk pills.

[2026-11-28] fix | ListlyApp/src/utils/validation.ts, ListlyApp/src/components/EntityForm.tsx, ListlyApp/src/components/ItemFields.tsx, ListlyApp/tests/utils/validation.test.ts, ListlyApp/tests/screens/CreateListScreen.test.tsx, ListlyApp/tests/components/AddItemBar.test.tsx, spec/features/003-list-detail-screen/1-spec.md, spec/features/004-create-list-screen/1-spec.md, spec/features/016-collections/1-spec.md, spec/constitution/3-roadmap.md
- Add toSingleLine(): pasted line breaks, tabs and their indentation become spaces in name inputs, so lists, collections and items keep valid single-line names.
- Give the shared EntityForm name input a fixed height so pasted text can no longer grow the field.

[2026-11-28] refactor | ListlyApp/src/constants/layout.ts, ListlyApp/src/constants/icons.ts, ListlyApp/src/constants/types.ts, ListlyApp/src/utils/text.ts, ListlyApp/src/hooks/useLimitAnnouncement.ts, ListlyApp/src/hooks/useItemDraft.ts, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/DetailHeader.tsx, ListlyApp/src/components/EntityForm.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/components/QuantityStepper.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/utils/text.test.ts, ListlyApp/tests/utils/validation.test.ts, ListlyApp/tests/components/AddItemBar.test.tsx, spec/constitution/3-roadmap.md
- Add FORM_INPUT_HEIGHT, FEEDBACK_LINE_HEIGHT and FIELD_HEIGHT; rename the edit-item field tokens to ITEM_FIELD_* now that the composer shares them.
- Centralize copy/batch icon names in ICONS and clipboard action values in COPY_ACTIONS; move toSingleLine to utils/text.ts and normalize seeded names.
- Extract useLimitAnnouncement, drop a redundant text alignment and an unused test ID, and merge the batch row style.

[2026-11-28] refactor | ListlyApp/src/components/ListHeaderActions.tsx, ListlyApp/src/components/BatchToolbar.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, spec/constitution/3-roadmap.md
- Extract CopyActions/CopyFeedback and BatchToolbar, each rendering from one spec array, so the active-icon, tint and disabled logic lives in one place.
- Map the transient list notices instead of duplicating the Text blocks; ListDetailScreen drops from 720 to 539 lines with no behavior change.

[2026-11-28] refactor | ListlyApp/src/components/settings/regionalOptions.tsx, ListlyApp/src/components/NumericListFormatFields.tsx, ListlyApp/src/screens/settings/RegionalScreen.tsx, ListlyApp/tests/screens/CreateListScreen.test.tsx, ListlyApp/tests/screens/EditListScreen.test.tsx, spec/features/037-currency-format/1-spec.md, spec/constitution/3-roadmap.md
- Share the currency/separator option builders between Settings and the per-list numeric fields, so the list pickers show currency symbols and worked separator examples instead of bare names.

[2026-11-28] refactor | ListlyApp/src/components/ItemList.tsx, ListlyApp/src/components/ListDetailModals.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/database/schemas.ts, ListlyApp/tests/database/schemas.test.ts, spec/constitution/3-roadmap.md
- Extract ItemList and ListDetailModals from ListDetailScreen (539 to 457 lines), keeping the same test IDs and DOM order.
- Normalize list/collection/item names at the schema boundary so imported backups cannot reintroduce line breaks.

[2026-11-28] refactor | ListlyApp/src/components/componentStyles.ts, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/components/QuantityStepper.tsx, ListlyApp/src/components/PhotoSection.tsx, ListlyApp/src/components/AddChooserModal.tsx, ListlyApp/src/components/CollectionDeleteModal.tsx, ListlyApp/src/components/CollectionSelectRow.tsx, ListlyApp/src/components/ModalFooter.tsx, ListlyApp/src/components/settings/ConfirmWithTextModal.tsx, spec/constitution/3-roadmap.md
- Add fieldSurface(colors, invalid?) and use it for inputs and secondary buttons, replacing repeated inline background/border objects; move the modal cancel border into the StyleSheet.

[2026-11-29] chore | ListlyApp/app.json, ListlyApp/package.json, ListlyApp/package-lock.json, ListlyApp/scripts/screenshots/manifest.mjs, ListlyApp/scripts/screenshots/fixture.json, ListlyApp/tests/tooling/screenshots.test.ts, README.md, README.es.md, README.ca.md, README.gl.md, README.eu.md, README.fr.md, README.de.md, README.pt.md, README.it.md, images/screenshots/v1.2.0-*.png, docs/screenshots.md, docs/harnesses.md, docs/upgrade-testing.md, AGENTS.md, spec/constitution/3-roadmap.md
- Bump to 1.2.0 (versionCode 3, buildNumber 1.2.0) across app.json, package.json/lock, the 9 READMEs and the screenshot SET.
- Re-capture the 21 screenshots as v1.2.0 from a schema-10 fixture with a EUR + comma numeric list; remove the v1.1.0 set and update the screenshot docs.

[2026-11-29] docs | ListlyApp/scripts/screenshots/manifest.mjs, ListlyApp/tests/tooling/screenshots.test.ts, README.md, README.es.md, README.ca.md, README.gl.md, README.eu.md, README.fr.md, README.de.md, README.pt.md, README.it.md, images/screenshots/v1.2.0-10-g-currency-picker.png, docs/screenshots.md, AGENTS.md, spec/constitution/3-roadmap.md
- Add the currency picker as the 22nd v1.2.0 screenshot (symbols + search), with translated README captions and the updated screen counts.

[2026-11-29] chore | ListlyApp/eslint.config.mjs, ListlyApp/tests/tooling/noBom.test.ts, AGENTS.md
- Reject UTF-8 BOMs: ESLint unicode-bom for linted files and tests/tooling/noBom.test.ts for source/config/docs, after PowerShell Set-Content -Encoding utf8 broke app.json/package.json for Expo.

[2026-11-29] docs | ListlyApp/scripts/screenshots/manifest.mjs, README.md, README.es.md, README.ca.md, README.gl.md, README.eu.md, README.fr.md, README.de.md, README.pt.md, README.it.md, images/screenshots/v1.2.0-10-e-currency-picker.png, images/screenshots/v1.2.0-10-f-personalization.png, images/screenshots/v1.2.0-10-g-data.png
- Move the currency picker to 10-e (right after the language picker) and shift Personalization to 10-f and Data to 10-g in the manifest, READMEs and files, so the letter order matches the screen order.

[2026-11-29] fix | ListlyApp/src/hooks/useKeyboardInset.ts, ListlyApp/src/components/ModalShell.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/components/ItemFields.tsx, ListlyApp/tests/components/ModalShell.test.tsx, spec/features/003-list-detail-screen/1-spec.md, spec/features/015-settings-sections/1-spec.md, spec/constitution/3-roadmap.md
- Lift every modal above the keyboard with a measured inset and clamp its card to the visible area, so the Data DELETE/factory-reset input and buttons stay visible.
- Scroll the item edit modal to the note on focus so the whole 7-line field is visible; correct the stale 2/5-line docs to the actual 3/7 lines.

[2026-11-29] fix | ListlyApp/src/components/ModalShell.tsx, ListlyApp/tests/components/ModalShell.test.tsx, spec/constitution/3-roadmap.md
- Include the Android navigation-bar inset in the modal keyboard lift: RN's keyboard height excludes it, so the bottom button row stayed half covered even with the keyboard open.

[2026-11-29] fix | ListlyApp/src/components/ModalFooter.tsx, ListlyApp/src/components/ConfirmModal.tsx, ListlyApp/src/components/settings/ConfirmWithTextModal.tsx, ListlyApp/src/screens/settings/DataScreen.tsx, ListlyApp/src/i18n/en.ts, ListlyApp/src/i18n/es.ts, ListlyApp/src/i18n/ca.ts, ListlyApp/src/i18n/gl.ts, ListlyApp/src/i18n/eu.ts, ListlyApp/src/i18n/fr.ts, ListlyApp/src/i18n/de.ts, ListlyApp/src/i18n/pt.ts, ListlyApp/src/i18n/it.ts, ListlyApp/tests/screens/settings/DataScreen.test.tsx, spec/features/015-settings-sections/1-spec.md, spec/constitution/3-roadmap.md
- Buffer destructive data actions: the confirm button shows a spinner, Cancel is disabled, the modal cannot be dismissed and the typed input is read-only while deleting/resetting/importing.
- Drop the post-delete/-reset success alerts (and their i18n keys): the emptied data is the feedback and the dialog fought the keyboard dismissal.

[2026-11-29] fix | ListlyApp/src/database/wipe.ts, ListlyApp/src/database/database.ts, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/components/ListDetailModals.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/database/wipe.test.ts, ListlyApp/tests/components/AddItemBar.test.tsx, ListlyApp/tests/components/ItemFormModal.test.tsx, spec/features/003-list-detail-screen/1-spec.md, spec/features/015-settings-sections/1-spec.md, spec/constitution/3-roadmap.md
- Move the wipes to src/database/wipe.ts and delete the item photo files only after the row deletion commits, so a failed delete-all/reset cannot leave rows pointing at missing files.
- Ignore a second Add press while the insert runs (ref + disabled button) and the same for the edit-item save, so a double tap no longer creates the item twice.

[2026-11-29] fix | ListlyApp/src/context/AppContext.tsx, ListlyApp/src/context/ConfigContext.tsx, ListlyApp/src/screens/settings/DataScreen.tsx, ListlyApp/src/hooks/useClipboardCopy.ts, ListlyApp/src/hooks/useCollectionDropZones.ts, ListlyApp/src/hooks/useItemStore.ts, ListlyApp/src/hooks/useListsDrag.ts, ListlyApp/src/hooks/useListsSelection.ts, ListlyApp/src/hooks/useListsViewData.ts, ListlyApp/src/hooks/useMergeFlow.ts, ListlyApp/src/hooks/useSelectMode.ts, ListlyApp/src/i18n/en.ts, ListlyApp/src/i18n/es.ts, ListlyApp/src/i18n/ca.ts, ListlyApp/src/i18n/gl.ts, ListlyApp/src/i18n/eu.ts, ListlyApp/src/i18n/fr.ts, ListlyApp/src/i18n/de.ts, ListlyApp/src/i18n/pt.ts, ListlyApp/src/i18n/it.ts, ListlyApp/tests/helpers/appStub.ts, ListlyApp/tests/helpers/configStub.ts, ListlyApp/tests/screens/settings/DataScreen.test.tsx, spec/features/015-settings-sections/1-spec.md, spec/constitution/3-roadmap.md
- refresh()/reload() now report success, and an import whose post-import refresh fails shows a dedicated 'import finished, could not refresh' dialog instead of claiming a clean import (which invited a duplicating retry).

[2026-11-29] fix | ListlyApp/src/utils/photoUri.ts, ListlyApp/src/utils/itemPhotos.ts, ListlyApp/src/hooks/useItemPhotos.ts, ListlyApp/src/hooks/useItemDraft.ts, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/database/backup.ts, ListlyApp/tests/utils/photoUri.test.ts, ListlyApp/tests/utils/itemPhotos.test.ts, ListlyApp/tests/hooks/useItemPhotos.test.ts, ListlyApp/tests/hooks/useItemDraft.test.ts, ListlyApp/tests/components/AddItemBar.test.tsx, ListlyApp/tests/components/ItemFormModal.test.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, ListlyApp/tests/database/backup.test.ts, spec/features/011-item-pictures/1-spec.md, spec/constitution/3-roadmap.md
- Keep saved photos until the edit commits: removing one only marks it, finalizePhotos() deletes it after the save, and cancelling or unmounting drops only the files that were never saved, so a cancel can no longer leave a broken thumbnail or leak files from the add composer.
- Delete only app-owned photo files (isAppPhotoUri) and validate imported pictures (data URI or app file name, max 3, 8 MB) so a hand-edited backup cannot point the app at arbitrary files.

[2026-11-29] fix | ListlyApp/src/screens/settings/DataScreen.tsx, ListlyApp/src/i18n/en.ts, ListlyApp/src/i18n/es.ts, ListlyApp/src/i18n/ca.ts, ListlyApp/src/i18n/gl.ts, ListlyApp/src/i18n/eu.ts, ListlyApp/src/i18n/fr.ts, ListlyApp/src/i18n/de.ts, ListlyApp/src/i18n/pt.ts, ListlyApp/src/i18n/it.ts, ListlyApp/tests/screens/settings/DataScreen.test.tsx, spec/features/015-settings-sections/1-spec.md, spec/constitution/3-roadmap.md
- Delete all lists and factory reset report a failed refresh/reload with one generic 'Change saved' dialog (settings_refresh_error_*, replacing the import-only keys), so a wipe that lands but cannot reload no longer leaves a silently stale screen; a wipe that throws keeps its own error.

[2026-11-29] docs | docs/upgrade-testing.md, spec/constitution/3-roadmap.md
- Record the 1.2.0 verification: Android preview build 1335b16c (versionCode 3, commit 72bca07, APK SHA-256), the iOS simulator build 1ea6ec6e, and the in-place upgrade over 1.1.0 with data, photos and settings preserved.
- Mark Release 1.2.0 as released in the roadmap with the real gate (91 files / 871 tests), the fixes added before the tag and both artifact IDs.

[2026-12-03] fix | ListlyApp/src/database/repositories/shared.ts, ListlyApp/src/database/repositories/listRepo.ts, ListlyApp/src/database/repositories/collectionRepo.ts, ListlyApp/src/database/repositories/itemRepo.ts, ListlyApp/src/database/repositories/vaultRepo.ts, ListlyApp/src/utils/itemPhotos.ts, ListlyApp/src/utils/errors.ts, ListlyApp/tests/tooling/noWritesInRead.test.ts, ListlyApp/tests/database/itemRepo.test.ts, ListlyApp/tests/utils/itemPhotos.test.ts, spec/features/002-db-design/1-spec.md, spec/constitution/3-roadmap.md
- Run every repository mutation through write()/withTransaction (create computes the position and inserts atomically) and add a tooling test that fails when insert/update/delete appears inside read().
- Delete item photo files only after the transaction commits (writeDeletingPhotos) and stop duplicating a photo by sharing the original file when the copy fails.

[2026-12-03] docs | AGENTS.md
- Document the post-implementation handoff in COMMIT CONVENTION: inspect the work with read-only git status/diff and reply with the suggested branch name plus a Conventional Commit whose body is a bullet list of the real changes, naming untracked files and anything already staged.

[2026-12-03] fix | ListlyApp/src/database/sqliteWeb.ts, ListlyApp/src/database/engine.web.ts, ListlyApp/tests/database/sqliteWeb.test.ts, spec/features/002-db-design/1-spec.md, spec/constitution/3-roadmap.md
- Coalesce web persistence: a burst of statements produces one IndexedDB snapshot instead of a full export per write, transactions persist once after COMMIT, and a rollback persists nothing.
- Never fail a committed statement when the snapshot fails (retry once, report once per session), run BEGIN before the transaction counter, uncache a rejected sql.js load, and flush on visibilitychange/pagehide.

[2026-12-03] fix | ListlyApp/src/database/backup.ts, ListlyApp/src/database/backupService.ts, ListlyApp/src/database/wipe.ts, ListlyApp/src/constants/types.ts, ListlyApp/src/utils/errors.ts, ListlyApp/src/utils/backupIO.ts, ListlyApp/src/utils/backupIO.web.ts, ListlyApp/src/screens/settings/DataScreen.tsx, ListlyApp/src/i18n/en.ts, ListlyApp/src/i18n/es.ts, ListlyApp/src/i18n/ca.ts, ListlyApp/src/i18n/gl.ts, ListlyApp/src/i18n/eu.ts, ListlyApp/src/i18n/fr.ts, ListlyApp/src/i18n/de.ts, ListlyApp/src/i18n/pt.ts, ListlyApp/src/i18n/it.ts, ListlyApp/tests/database/backup.test.ts, ListlyApp/tests/database/backupService.test.ts, ListlyApp/tests/screens/settings/DataScreen.test.tsx, ListlyApp/tests/utils/errors.test.ts, spec/features/005-settings-screen/1-spec.md, spec/features/015-settings-sections/1-spec.md, spec/constitution/3-roadmap.md
- Cap and validate imports before they touch the data: 50 MB / 250k rows, duplicate ids, dangling collection/list/vault references and duplicate config keys, with a dedicated too-large message and a picker that refuses oversized files before reading them.
- Export inside one transaction, run import through initDatabase, and delete the previous photo files the snapshot no longer references after it commits; log Drizzle failures through the cause chain.

[2026-12-03] fix | ListlyApp/src/database/configDefaults.ts, ListlyApp/src/database/repositories/configRepo.ts, ListlyApp/src/context/ConfigContext.tsx, ListlyApp/tests/database/configRepo.test.ts, ListlyApp/tests/database/schemas.test.ts, spec/features/002-db-design/1-spec.md, spec/constitution/3-roadmap.md
- Decode and validate each config key on its own: a corrupt value resets only that setting, unknown storage keys are ignored, and booleans accept only true/1 and false/0.
- Type the storage key map (satisfies Record<keyof Config, string>) and sanitize partial updates before saving, so an invalid value is never persisted.

[2026-12-03] feat | ListlyApp/src/utils/order.ts, ListlyApp/src/components/Tile.tsx, ListlyApp/src/components/EntityTile.tsx, ListlyApp/src/components/ListsView.tsx, ListlyApp/src/hooks/useCollectionDropZones.ts, ListlyApp/src/hooks/useListsViewData.ts, ListlyApp/src/i18n/en.ts, ListlyApp/src/i18n/es.ts, ListlyApp/src/i18n/ca.ts, ListlyApp/src/i18n/gl.ts, ListlyApp/src/i18n/eu.ts, ListlyApp/src/i18n/fr.ts, ListlyApp/src/i18n/de.ts, ListlyApp/src/i18n/pt.ts, ListlyApp/src/i18n/it.ts, ListlyApp/tests/utils/order.test.ts, ListlyApp/tests/components/EntityTile.test.tsx, ListlyApp/tests/components/ListsView.test.tsx, ListlyApp/tests/components/ListsViewReorder.test.tsx, ListlyApp/tests/hooks/useCollectionDropZones.test.ts, spec/features/021-pin-favorites/1-spec.md, spec/constitution/3-roadmap.md
- Expose Move up / Move down accessibility actions on every list and collection tile, so reordering no longer requires the drag gesture; each action persists through the same reorderFromDrag + pin-boundary path as a drag.
- Add moveWithinOrder (pure order helper) and handleListMove/moveCollectionBy, plus localized labels in the nine packs.

[2026-12-03] feat | ListlyApp/src/components/ListHeaderActions.tsx, ListlyApp/src/components/ListDetailModals.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/i18n/en.ts, ListlyApp/src/i18n/es.ts, ListlyApp/src/i18n/ca.ts, ListlyApp/src/i18n/gl.ts, ListlyApp/src/i18n/eu.ts, ListlyApp/src/i18n/fr.ts, ListlyApp/src/i18n/de.ts, ListlyApp/src/i18n/pt.ts, ListlyApp/src/i18n/it.ts, ListlyApp/tests/screens/ListDetailScreen.test.tsx, spec/features/016-collections/1-spec.md, spec/constitution/3-roadmap.md, AGENTS.md
- Add a Move to collection action to the list detail header, hidden when the list is standalone and no collections exist.
- Persist the move through listRepo.moveToCollection / removeFromCollection, then refresh and go back; choosing the current collection is a no-op.
- Reuse CollectionPickerModal from ListDetailModals, localize the label in the nine packs, and document the prebuild step a local version bump needs.

[2026-12-03] fix | ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/components/ListHeaderActions.tsx, ListlyApp/src/i18n/en.ts, ListlyApp/src/i18n/es.ts, ListlyApp/src/i18n/ca.ts, ListlyApp/src/i18n/gl.ts, ListlyApp/src/i18n/eu.ts, ListlyApp/src/i18n/fr.ts, ListlyApp/src/i18n/de.ts, ListlyApp/src/i18n/pt.ts, ListlyApp/src/i18n/it.ts, ListlyApp/tests/screens/ListDetailScreen.test.tsx, spec/features/016-collections/1-spec.md, spec/constitution/3-roadmap.md
- Keep the list detail open after moving a list to another collection or to standalone, instead of going back to a screen where the list just disappeared.
- Confirm the move with a transient line in the header feedback slot (Moved to <collection> / Moved to Lists) that reuses the reserved height and clears after the copy-feedback delay.
- Update the move tests to assert no navigation, the confirmation text, and the between-collections case; refresh the collections spec and roadmap.

[2026-12-03] refactor | ListlyApp/src/components/ListActionsModal.tsx, ListlyApp/src/components/ListHeaderActions.tsx, ListlyApp/src/components/ListDetailModals.tsx, ListlyApp/src/components/PickerModal.tsx, ListlyApp/src/components/CollectionSelectRow.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/screens/EditListScreen.tsx, ListlyApp/src/constants/icons.ts, ListlyApp/src/i18n/en.ts, ListlyApp/src/i18n/es.ts, ListlyApp/src/i18n/ca.ts, ListlyApp/src/i18n/gl.ts, ListlyApp/src/i18n/eu.ts, ListlyApp/src/i18n/fr.ts, ListlyApp/src/i18n/de.ts, ListlyApp/src/i18n/pt.ts, ListlyApp/src/i18n/it.ts, ListlyApp/tests/screens/ListDetailScreen.test.tsx, ListlyApp/tests/screens/EditListScreen.test.tsx, spec/features/016-collections/1-spec.md, spec/constitution/3-roadmap.md
- Add a More actions button to the list detail header opening a menu with Merge into, Duplicate list and Delete list, each with a one-line description in the nine packs.
- Move merge/duplicate/delete out of Edit List: it is now a pure form with Save only, and the unused CollectionSelectRow is removed.
- Wire delete to listRepo.delete + refresh + popToTop, duplicate to CreateList with duplicateFromListId, and merge to the shared useMergeFlow reset.
- Extend PickerRow with a description and destructive tone; add merge/delete/more icons; update the list detail and edit list tests and the collections spec/roadmap.

[2026-12-03] fix | ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, spec/features/016-collections/1-spec.md, spec/constitution/3-roadmap.md
- Show the merge and passphrase-changed confirmations in the reserved header feedback slot, right-aligned and one line, instead of a centered notice line that changed the header height.
- Drop the centered notices block and its style now that every transient confirmation shares the copy-feedback slot and timeout; add tests for both messages.

[2026-12-03] refactor | ListlyApp/src/components/ListActionsModal.tsx, ListlyApp/src/components/ListDetailModals.tsx, ListlyApp/src/components/ListHeaderActions.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/i18n/en.ts, ListlyApp/src/i18n/es.ts, ListlyApp/src/i18n/ca.ts, ListlyApp/src/i18n/gl.ts, ListlyApp/src/i18n/eu.ts, ListlyApp/src/i18n/fr.ts, ListlyApp/src/i18n/de.ts, ListlyApp/src/i18n/pt.ts, ListlyApp/src/i18n/it.ts, ListlyApp/tests/screens/ListDetailScreen.test.tsx, spec/features/016-collections/1-spec.md, spec/constitution/3-roadmap.md
- Move the Move to collection action from the list header into the More actions menu as its first row, with a description, leaving the header at five icons.
- Hide the move row when the list is standalone and no collections exist; keep the move flow (picker, persistence, stay on the list, confirmation) unchanged.
- Add the list_move_description label to the nine packs and update the move tests to open the menu first.

[2026-12-03] refactor | ListlyApp/src/components/ListActionsModal.tsx, ListlyApp/src/components/ListDetailModals.tsx, ListlyApp/src/components/ListHeaderActions.tsx, ListlyApp/src/constants/icons.ts, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/i18n/en.ts, ListlyApp/src/i18n/es.ts, ListlyApp/src/i18n/ca.ts, ListlyApp/src/i18n/gl.ts, ListlyApp/src/i18n/eu.ts, ListlyApp/src/i18n/fr.ts, ListlyApp/src/i18n/de.ts, ListlyApp/src/i18n/pt.ts, ListlyApp/src/i18n/it.ts, ListlyApp/tests/screens/ListDetailScreen.test.tsx, spec/features/003-list-detail-screen/1-spec.md, spec/features/016-collections/1-spec.md, spec/features/023-copy-lists/1-spec.md, spec/constitution/3-roadmap.md, spec/constitution/6-screens.md
- Move Copy items to another list into the More actions menu as its first row, with a description; the header keeps only the clipboard copies, the lock and the menu.
- Show the copy row only when the list has items and another list exists; the picker keeps its title but drops the subtitle, and the copy feedback stays in the reserved header slot.
- Add a distinct documents-outline icon for Duplicate list, add list_copy_description in the nine packs, and remove the now-unused list_picker_hint and list_copy_picker_subtitle keys.
- Update the copy-to-list tests to open the menu first and refresh the list-detail, copy-lists, collections and screens specs.

[2026-12-03] style | ListlyApp/src/components/ListActionsModal.tsx, spec/features/016-collections/1-spec.md, spec/constitution/3-roadmap.md
- Reorder More actions to Move, Copy, Duplicate, Merge, Delete so reversible actions come first and destructive ones last.
- Give every row a distinct tone: move neutral, copy primary, duplicate accent, merge warning, delete red.

[2026-12-03] refactor | ListlyApp/src/components/ModalHeader.tsx, ListlyApp/src/components/ModalFooter.tsx, ListlyApp/src/components/PickerModal.tsx, ListlyApp/src/components/ConfirmModal.tsx, ListlyApp/src/components/InfoModal.tsx, ListlyApp/src/components/AddChooserModal.tsx, ListlyApp/src/components/CollectionDeleteModal.tsx, ListlyApp/src/components/ColorPickerModal.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/components/LockListModal.tsx, ListlyApp/src/components/PhotoSection.tsx, ListlyApp/src/components/ListPickerModal.tsx, ListlyApp/src/components/CollectionPickerModal.tsx, ListlyApp/src/components/ListDetailModals.tsx, ListlyApp/src/components/settings/OptionPickerModal.tsx, ListlyApp/src/components/settings/ConfirmWithTextModal.tsx, ListlyApp/src/screens/settings/RegionalScreen.tsx, ListlyApp/src/components/NumericListFormatFields.tsx, ListlyApp/src/constants/icons.ts, ListlyApp/tests/components/ModalHeader.test.tsx, ListlyApp/tests/components/ModalFooter.test.tsx, spec/constitution/4-design-system.md, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md
- Add ModalHeader: tinted icon badge plus a centered title and optional subtitle, badge top-aligned for two-line titles and hidden from screen readers; every dialog adopts it with a context icon.
- Extend ModalFooter with a neutral single-action close and a left-aligned tertiary action; single-action dialogs no longer look like primary actions, and Item Form / photo source use the shared footer.
- Document the action-button rules (header icons, More actions order/tones, footer hierarchy) and the modal standard (primitives, header, icon map, geometry, viewers) in the design system.
- Tests: ModalHeader tone/centering and ModalFooter close/tertiary.

[2026-12-03] fix | ListlyApp/src/components/ModalHeader.tsx, ListlyApp/tests/components/ModalHeader.test.tsx, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md
- Center the modal header title vertically with the icon badge; it was top-aligned, so the 18px title line sat above the badge's centre.
- Add a title testID for geometry checks; the design system and roadmap now describe the badge as centred with the title block (two-line titles included).

[2026-12-03] feat | ListlyApp/src/utils/color.ts, ListlyApp/src/components/EntityIconBadge.tsx, ListlyApp/src/components/Tile.tsx, ListlyApp/src/components/EntityTile.tsx, ListlyApp/src/components/DetailHeader.tsx, ListlyApp/src/components/ListPickerModal.tsx, ListlyApp/src/components/CollectionPickerModal.tsx, ListlyApp/src/components/IconGrid.tsx, ListlyApp/src/components/EntityForm.tsx, ListlyApp/src/components/ColorGrid.tsx, ListlyApp/tests/utils/color.test.ts, ListlyApp/tests/components/EntityTile.test.tsx, ListlyApp/tests/components/IconGrid.test.tsx, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md
- Add contrastInk (WCAG) and EntityIconBadge: entity icons sit in a solid colour circle with a white or near-black glyph, readable in both themes for every chosen colour.
- Use the solid badge in grid cards (same 40px circle as rows), detail headers, list/collection pickers and the collection delete rows; colour-swatch checks follow the same ink rule.
- Preview the chosen colour in the create/edit icon grid (selected tile) and add a 40px preview badge next to the Icon label.

[2026-12-03] fix | ListlyApp/src/components/CollectionDeleteModal.tsx, ListlyApp/tests/components/CollectionDeleteModal.test.tsx, spec/constitution/3-roadmap.md
- Make collection delete rows readable: names use theme ink and each row gets a 28px solid colour badge; action icons sit in neutral circles.
- Size the scroll list to exactly four 40px rows (184px) and show the scroll indicator only when more than four collections are selected.

[2026-12-03] fix | ListlyApp/src/components/ItemList.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, spec/constitution/3-roadmap.md
- Add the batch toolbar's 8px top gap to the item list in select mode, so the first item no longer touches the header.

[2026-12-03] refactor | ListlyApp/src/components/EntityForm.tsx, spec/constitution/3-roadmap.md
- Remove the redundant icon preview badge next to the Icon label; the selected icon tile already previews the chosen colour with the contrast ink.

[2026-12-03] style | ListlyApp/src/components/ModalFooter.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/tests/components/ModalFooter.test.tsx, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md
- Replace the plain red Delete text in the Edit item modal with an outlined red third footer button (Delete item / Cancel / Save).
- ModalFooter: new dangerAction prop rendered as a bordered red button; drop the text-only tertiary action; the final delete confirmation keeps the filled red button.
- Design system: destructive triggers are outlined red buttons, confirmations filled red, never plain text; audit found no other plain-text action inside modals.
- Tests: ModalFooter asserts the outlined destructive button border and ink; roadmap entry added.

[2026-12-03] fix | ListlyApp/src/components/ItemFormModal.tsx, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md
- Fix the web focus ring in the Edit item modal: the fields are as wide as the modal ScrollView, whose horizontal clip cut the ring's left and right sides.
- ScrollView gets marginHorizontal -4 and its content the same padding, so name/note/amount keep their exact position and width while the ring has room on every side.
- Design system documents the 4px room rule for horizontally clipping containers around full-width fields; roadmap entry added.

[2026-12-03] refactor | ListlyApp/src/components/ListsView.tsx, ListlyApp/src/components/ListsSections.tsx, ListlyApp/src/components/ListsActions.tsx, ListlyApp/src/components/ListsEmptyState.tsx, ListlyApp/src/hooks/useListsDrag.ts, spec/constitution/3-roadmap.md
- Split ListsView (517 lines) into ListsSections (grids, keys, tile renderers, remove target), ListsActions (FAB or selection bar plus add chooser and delete confirm) and ListsEmptyState (search/mode placeholder); ListsView is now a 192-line composition.
- Move column count, frozen sortable keys and screen-reader move actions into ListsSections; useListsDrag exports the ListsDragHandlers type passed as one prop.
- No behaviour change; ListsView, reorder and Home tests pass unchanged (100 files / 932 tests).

[2026-12-03] perf | ListlyApp/src/database/repositories/itemRepo.ts, ListlyApp/src/database/repositories/appData.ts, ListlyApp/src/database/schemas.ts, ListlyApp/src/database/types.ts, ListlyApp/src/context/AppContext.tsx, ListlyApp/src/hooks/useListsViewData.ts, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/utils/errors.ts, ListlyApp/src/utils/search.ts, ListlyApp/tests/database/appData.test.ts, ListlyApp/tests/database/itemRepo.test.ts, ListlyApp/tests/helpers/appStub.ts, ListlyApp/tests/hooks/useListsViewData.test.ts, ListlyApp/tests/utils/search.test.ts, spec/constitution/3-roadmap.md
- loadAppData stops reading every item (and its base64 photos): search uses itemRepo.searchNames (list_id + name, itemSearchRowSchema) and the context exposes itemNamesByListId.
- AppContext keeps itemsByListId as a per-list cache filled by ensureListItems(listId); dataVersion re-fetches the open list after refresh, and ListDetailScreen ensures its list on mount with a spinner only until the first read.
- Search filters lists by their item-name index instead of full Item rows; new loadItems error scope for the per-list read.
- Tests: appData suite (sections/names/locked ids, no listAll, failure propagation), searchNames projection, names-based search filtering; benchmark 300 items x 80 KB: 13.97 ms vs 0.12 ms, 24.6M vs 2.6K chars.

[2026-12-03] fix | ListlyApp/src/database/repositories/listRepo.ts, ListlyApp/src/database/repositories/shared.ts, ListlyApp/src/database/repositories/itemRepo.ts, ListlyApp/src/hooks/useItemStore.ts, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/database/listRepo.test.ts, ListlyApp/tests/database/itemRepo.test.ts, ListlyApp/tests/hooks/useItemStore.test.ts, ListlyApp/tests/components/AddItemBar.test.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, spec/features/002-db-design/1-spec.md, spec/features/003-list-detail-screen/1-spec.md, spec/features/009-reorder-lists/1-spec.md, spec/constitution/3-roadmap.md
- listRepo.reorder and reorderFromDrag now number positions per container (collection_id, standalone lists as their own), so a mixed Lists-tab order keeps each container's 0..n sequence; pin logic unchanged.
- itemRepo.create computes the next position inside the write when the caller omits it; useItemStore, AddItemBar and ListDetailScreen no longer compute max+1 (the AddItemBar position prop is gone).
- Collection drops keep appending by design (a collection card is a container target, not a slot); documented with the repo call.
- Tests: per-container reorder and reorderFromDrag+pin, create append/per-list/explicit position, composer/store assertions; specs 002/003/009 updated.

[2026-12-03] refactor | ListlyApp/src/hooks/useDragSession.ts, ListlyApp/src/hooks/useListsDrag.ts, ListlyApp/tests/hooks/useDragSession.test.ts, spec/constitution/2-tech-stack.md, spec/constitution/3-roadmap.md
- Replace useCollectionDropZones (five refs, two drop signals) with useDragSession: a useReducer state machine (idle -> dragging -> dropping) with a typed action list and pure dragSessionReducer.
- Keep the same handler surface so ListsSections/ListsView are untouched; persistence and refresh stay in the hook, and one synchronous state mirror preserves onItemDrop -> onDragEnd ordering.
- Tests: reducer transition suite plus the migrated 20-case behaviour suite; useListsDrag and ListsView integration tests unchanged. Tech-stack hook list and roadmap updated.

[2026-12-03] refactor | ListlyApp/src/constants/typography.ts, ListlyApp/src/components/componentStyles.ts, ListlyApp/src/components/ModalShell.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/components/ConfirmModal.tsx, ListlyApp/src/components/InfoModal.tsx, ListlyApp/src/components/LockListModal.tsx, ListlyApp/src/components/PickerModal.tsx, ListlyApp/src/components/ColorPickerModal.tsx, ListlyApp/src/utils/numeric.ts, ListlyApp/tests/tooling/typeScale.test.ts, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Add TYPE_SCALE (micro 11 .. heading 18) and replace all 92 mapped fs() literals across 42 files; one-off icon sizes, line heights and slot widths stay literal.
- Add modal presets (MODAL_SIZES / MODAL_PADDING / MODAL_OVERLAY_PADDING / MODAL_MAX_HEIGHT) and use them in ModalShell plus the seven dialogs with explicit geometry, keeping every current value.
- Add MINOR_UNITS (100) and DECIMALS (2) to utils/numeric.ts for money parsing/formatting.
- Tooling test fails if a mapped fs() literal returns; design system, harness baseline, roadmap and changelog updated. Same values, no visual change.

[2026-12-03] refactor | ListlyApp/src/constants/types.ts, ListlyApp/src/constants/icons.ts, ListlyApp/src/constants/listColors.ts, ListlyApp/src/constants/flagColors.ts, ListlyApp/src/navigation/AppNavigator.tsx, ListlyApp/src/screens/SettingsScreen.tsx, ListlyApp/src/components/DrawerMenuButton.tsx, ListlyApp/src/components/ErrorBoundary.tsx, ListlyApp/src/components/SearchBar.tsx, ListlyApp/src/components/SelectionActionBar.tsx, ListlyApp/src/components/ListsActions.tsx, ListlyApp/src/components/settings/SettingsRow.tsx, ListlyApp/src/components/settings/SettingsPickerRow.tsx, ListlyApp/src/components/settings/CheckboxRow.tsx, ListlyApp/src/components/settings/FlagIcon.web.tsx, ListlyApp/tests/constants/vocabulary.test.ts, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md
- Add ROUTES derived from RootStackParamList and replace every navigate() literal plus the navigator screen/drawer names (Main stays literal: it is the drawer wrapper).
- Extend ICONS with the drawer/settings group and shared glyphs (chevrons, menu, alert, camera, images, search, close, star, check/box, checkbox); AppNavigator and SettingsScreen stop duplicating settings icons.
- Derive QUICK_COLORS / QUICK_COLOR_LABELS from one ordered definition and move the French/German/Portuguese/Italian flag triads into flagColors.
- Add a vocabulary test (route parity, icon shapes, quick-colour labels); design system, roadmap and changelog updated. Values unchanged.

[2026-12-03] refactor | ListlyApp/src/constants/types.ts, ListlyApp/src/components/EntityTile.tsx, ListlyApp/src/components/ListsSections.tsx, ListlyApp/src/hooks/useDragSession.ts, ListlyApp/src/components/LockListModal.tsx, ListlyApp/src/screens/settings/DataScreen.tsx, ListlyApp/src/database/repositories/listRepo.ts, ListlyApp/src/database/repositories/collectionRepo.ts, ListlyApp/src/database/repositories/itemRepo.ts, ListlyApp/src/database/repositories/shared.ts, ListlyApp/src/database/drizzle/schema.ts, ListlyApp/src/utils/pickDefined.ts, ListlyApp/tests/utils/pickDefined.test.ts, ListlyApp/tests/constants/vocabulary.test.ts, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md
- Add ENTITY_KINDS, TILE_LAYOUTS, VAULT_MODES and CONFIRM_ACTIONS and use them in EntityTile/ListsSections, useDragSession, LockListModal and the Data screen.
- Use LIST_KINDS.standard for the listRepo kind defaults and the Drizzle kind default (the frozen initial DDL is untouched).
- Route pinned/checked writes through toFlag and replace the repo update if-chains with pickDefined(), which drops only undefined.
- Tests: pickDefined behaviour plus enum parity in the vocabulary test; design system, roadmap and changelog updated.

[2026-12-04] test | ListlyApp/tests/context/AppContext.test.tsx, ListlyApp/tests/context/ConfigContext.test.tsx, ListlyApp/tests/context/ToastContext.test.tsx, ListlyApp/tests/screens/CreateCollectionScreen.test.tsx, ListlyApp/src/context/ToastContext.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Cover AppContext directly: initial load, refresh success/failure with dataVersion, ensureListItems cache and the stale-read guard.
- Cover the real ConfigContext (setup stub unmocked): defaults vs stored config, sanitized update + save, rollback on save failure, invalid patch ignored, reload true/false.
- Export useToast and cover the toast: show + auto-dismiss and the error subscription showing the generic message.
- Add CreateCollectionScreen tests: defaults, create + goBack, duplicate rejection, failed create stays with the error logged. Harness baseline and roadmap updated.

[2026-12-04] test | ListlyApp/tests/database/migrateTestDatabase.ts, ListlyApp/tests/database/listRepo.test.ts, ListlyApp/tests/database/itemRepo.test.ts, ListlyApp/tests/database/collectionRepo.test.ts, ListlyApp/tests/database/vaultRepo.test.ts, ListlyApp/tests/database/listContract.test.ts, ListlyApp/tests/screens/CollectionDetailScreen.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add migrateTestDatabase and run the five repo/contract suites through the real migration chain instead of hand-running createSchema + 010.
- Remove the duplicated CollectionDetailScreen single-column test; harness baseline is now 108 files / 970 tests.
- Roadmap updated; deferred shared sqlite/app mocks and an AppNavigator render test.

[2026-12-04] fix | ListlyApp/src/components/Tile.tsx, ListlyApp/src/components/EntityTile.tsx, ListlyApp/src/components/EntityForm.tsx, ListlyApp/src/components/ModalFooter.tsx, ListlyApp/src/constants/icons.ts, ListlyApp/src/i18n/*.ts, ListlyApp/tests/components/EntityTile.test.tsx, ListlyApp/tests/components/ModalFooter.test.tsx, ListlyApp/tests/screens/CreateListScreen.test.tsx, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Lists rows: show collection membership as a solid pill in the collection colour with contrastInk icon/name, so light collections stay readable over the tinted tile.
- Locked lists: replace the name lock and 'Locked' text with a 16px lock badge on the entity icon badge, hide the progress line (height kept) and announce the state in the tile label; drop list_locked_progress from the nine packs.
- EntityForm: derive required/max validation during render and key the debounced duplicate result to the checked name, removing the first-keystroke error flash and stale duplicate hints.
- ModalFooter: pin the inline destructive trigger (Edit item) to the left edge at content width, keeping Cancel/Save right; confirmations and the selection bar unchanged.
- Tests and docs: pill ink, lock badge/label, footer placement, first-keystroke and duplicate-clearing cases; design system, harness baseline and roadmap updated.

[2026-12-04] feat | ListlyApp/src/components/SelectionActionBar.tsx, ListlyApp/tests/components/SelectionActionBar.test.tsx, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Select-mode bar: split into a count row (left-aligned) and an actions row, with Delete filled red at the left and Pin/Cancel on the right.
- Add a measured compact fallback: when the natural button widths do not fit (narrow screen, large text, long translations), all buttons fill the row equally, Delete still first; seed from width < 360 or fontScale > 1.2.
- Tests for row structure, button order, disabled state and the compact/fit helpers; design system, harness (108 files / 980 tests), roadmap and changelog updated.

[2026-12-04] feat | ListlyApp/src/components/ModalFooter.tsx, ListlyApp/tests/components/ModalFooter.test.tsx, ListlyApp/tests/components/ItemFormModal.test.tsx, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Replace the labeled inline Delete trigger with a 46px icon-only outlined red bin pinned left; the localized label stays for screen readers and the icon is decorative.
- Free the language-dependent width in the Edit item footer (German was the tightest) and keep the explicit filled red labeled Delete in the confirmation.
- Tests: icon-only square/label/border/press and opening the confirmation; design system, harness (108 files / 981 tests), roadmap and changelog updated.

[2026-12-04] fix | ListlyApp/src/utils/color.ts, ListlyApp/src/components/DetailHeader.tsx, ListlyApp/tests/utils/color.test.ts, ListlyApp/tests/components/DetailHeader.test.tsx, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Add contrastRatio (exported) and ensureContrast: keep colours that reach 3:1 and otherwise move only lightness toward white/black, preserving the hue.
- List-detail header bars (count and numeric value) use the contrast-adjusted list colour for the fill on a neutral textSecondary track with a 1px border, 8px high; the icon badge and name keep the exact colour.
- Tests: ensureContrast cases and DetailHeader exact/adjusted fills plus the neutral track; design system, harness, roadmap and changelog updated.

[2026-12-04] fix | ListlyApp/src/components/EmptyState.tsx, ListlyApp/src/components/ItemList.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/components/EntityIconBadge.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, ListlyApp/tests/components/EntityTile.test.tsx, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- List detail empty state: paint the 64px icon with textSecondary instead of the list colour; EmptyState drops the color prop and ItemList/ListDetailScreen drop emptyColor.
- EntityIconBadge: add a 1px textSecondary 25% hairline so the circle stays visible when the entity colour matches the page; the glyph keeps contrastInk.
- Tests: empty icon uses theme ink; badge border; design system, roadmap, changelog and harness updated.

[2026-12-04] fix | ListlyApp/src/hooks/useVaultSession.ts, ListlyApp/src/hooks/useItemStore.ts, ListlyApp/src/database/repositories/vaultRepo.ts, ListlyApp/src/database/repositories/collectionRepo.ts, ListlyApp/src/database/backup.ts, ListlyApp/tests/hooks/useVaultSession.test.ts, ListlyApp/tests/hooks/useItemStore.test.ts, ListlyApp/tests/database/vaultRepo.test.ts, ListlyApp/tests/database/collectionRepo.test.ts, ListlyApp/tests/database/backup.test.ts, spec/constitution/3-roadmap.md
- Vault: mutations read a synchronous itemsRef and save through a promise queue, so overlapping toggles/adds keep every change and temp ids stay distinct; changePassphrase/removeLock flush the queue, and failed saves log saveLockedList instead of rejecting unhandled.
- Vault: removeLock gives negative vault-only ids fresh values (two vaults can both hold -1) and reorder keeps items missing from a partial order.
- Collections: move-mode delete (single and bulk) appends member lists to the standalone container with fresh positions.
- Backup import: reject out-of-range amounts/quantities, oversized names/notes and non-hex colours before writing.
- Tests for overlapping vault writes, negative-id restore, partial reorder, failed-save logging, move-mode positions and backup ranges.

[2026-12-04] refactor | ListlyApp/src/constants/icons.ts, ListlyApp/src/constants/layout.ts, ListlyApp/src/components/componentStyles.ts, ListlyApp/src/components/DetailHeader.tsx, ListlyApp/src/components/EntityIconBadge.tsx, ListlyApp/src/components/Tile.tsx, ListlyApp/src/components/TypeBadge.tsx, ListlyApp/src/components/EntityTile.tsx, ListlyApp/src/components/Fab.tsx, ListlyApp/src/components/QuantityStepper.tsx, ListlyApp/src/components/SelectionCheck.tsx, ListlyApp/src/components/FullscreenViewer.tsx, ListlyApp/src/components/PhotoSection.tsx, ListlyApp/src/components/ColorGrid.tsx, ListlyApp/src/components/CollectionPickerModal.tsx, ListlyApp/src/components/ItemList.tsx, ListlyApp/src/components/ListsEmptyState.tsx, ListlyApp/src/components/VaultUnlockView.tsx, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/BatchToolbar.tsx, ListlyApp/src/components/settings/OptionPickerModal.tsx, ListlyApp/src/screens/CreateListScreen.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/screens/settings/DataScreen.tsx, ListlyApp/src/navigation/AppNavigator.tsx, ListlyApp/src/utils/itemSort.ts, ListlyApp/src/hooks/useItemSort.tsx, ListlyApp/src/utils/search.ts, ListlyApp/src/utils/errors.ts, ListlyApp/src/i18n/*.ts, ListlyApp/src/database/repositories/shared.ts
- Extend ICONS with plus/minus/checkmark/searchFilled/closeFilled/share/download/refresh and replace the remaining raw Ionicons; PHOTO_METRICS uses ICONS.images.
- Use ROUTES in resets/replace, a DRAWER_ROUTE constant and a derived drawer type; entity kinds and sort keys/directions are constants, with a validated parseItemSortValue and a typed BatchToolbar direction.
- Remove the dead list_collection_label key and ALPHA_BADGE; add ALPHA_HAIRLINE/ALPHA_TRACK_BORDER tokens; drop the unused removePhoto scope.
- copyItemsInto returns void (it returned unused source ids); search parses the query terms once per filter.

[2026-12-04] fix | ListlyApp/src/components/ListDetailModals.tsx, ListlyApp/src/database/repositories/shared.ts, ListlyApp/src/hooks/useVaultSession.ts, ListlyApp/src/hooks/useItemStore.ts, ListlyApp/src/hooks/useItemEditing.ts, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/database/repositories/vaultRepo.ts, ListlyApp/src/utils/color.ts, ListlyApp/src/context/ConfigContext.tsx, ListlyApp/src/hooks/useClipboardCopy.ts, ListlyApp/src/utils/backupIO.ts, ListlyApp/src/utils/backupIO.web.ts, ListlyApp/src/context/AppContext.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, ListlyApp/tests/database/vaultRepo.test.ts, ListlyApp/tests/hooks/useVaultSession.test.ts, ListlyApp/tests/hooks/useItemStore.test.ts, ListlyApp/tests/components/ItemFormModal.test.tsx, ListlyApp/tests/context/ConfigContext.test.tsx, ListlyApp/tests/context/AppContext.test.tsx, ListlyApp/tests/utils/color.test.ts
- Locked lists can no longer be copy/merge targets: the pickers omit locked ids and copyItemsInto rejects any source or target with a vault row.
- Vault saves publish only after a successful seal (session-guarded), failed saves revert the pending snapshot, and add/update/remove propagate so forms keep their draft/modal; decrypted payloads are validated with Zod.
- Expand 3-digit hex in withAlpha; serialize config saves and roll back only failed keys; show copy feedback after success; delay the web blob revoke and delete native temp exports; prune deleted-list item caches.

[2026-12-04] refactor | ListlyApp/src/components/componentStyles.ts, ListlyApp/src/components/ModalFooter.tsx, ListlyApp/src/components/BatchToolbar.tsx, ListlyApp/src/components/Tile.tsx, ListlyApp/src/components/EmptyState.tsx, ListlyApp/src/components/ErrorBoundary.tsx, ListlyApp/src/constants/types.ts, ListlyApp/src/database/backup.ts, ListlyApp/src/utils/color.ts, ListlyApp/src/utils/backupIO.web.ts
- Add EMPTY_ICON_SIZE, PILL_RADIUS, MIN_TAP_TARGET and DANGER_BUTTON_SIZE tokens and use them in the empty/error states, pill chips, modals and selection bar.
- Add BACKUP_MIME and reuse the exported isValidHexColor in the backup schema instead of a duplicate regex; name the backup picker/revoke delays.

[2026-12-04] feat | ListlyApp/src/components/VaultUnlockView.tsx, ListlyApp/src/hooks/useRelockOnBackground.ts, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/components/VaultUnlockView.test.tsx, ListlyApp/tests/hooks/useRelockOnBackground.test.ts
- Disable Unlock and Remove lock while the passphrase is empty (dimmed + accessibility state).
- Relock an unlocked vault when the app goes to background; ignore the transient inactive state and leave normal lists untouched.
- Cover the vault buttons and background relock with component/hook tests; refresh the roadmap, spec 027 and harness baseline (110 files / 1012 tests).

[2026-12-05] fix | ListlyApp/src/context/AppContext.tsx, ListlyApp/src/screens/settings/DataScreen.tsx, ListlyApp/src/database/backup.ts, ListlyApp/src/database/repositories/shared.ts, ListlyApp/src/database/repositories/listRepo.ts, ListlyApp/src/database/repositories/itemRepo.ts, ListlyApp/src/database/repositories/collectionRepo.ts, ListlyApp/tests/context/AppContext.test.tsx, ListlyApp/tests/screens/settings/DataScreen.test.tsx, ListlyApp/tests/database/backup.test.ts, ListlyApp/tests/database/listRepo.test.ts, ListlyApp/tests/database/itemRepo.test.ts, ListlyApp/tests/database/collectionRepo.test.ts, ListlyApp/tests/utils/itemSort.test.ts, ListlyApp/tests/helpers/appStub.ts
- Clear the cached item rows after import, delete-all and factory reset so reused list ids cannot show stale items/photos.
- Reject backup config rows with an unknown key before import (known keys from DB_KEY_OF).
- Return the stored row from list/item/collection creates via INSERT ... RETURNING and Zod validation instead of JS timestamps.
- Strengthen the invalid-sort fallback test; refresh the roadmap and harness baseline (110 files / 1018 tests).

[2026-12-05] chore | ListlyApp/tests/database/backup.test.ts, ListlyApp/eslint.config.mjs, ListlyApp/src/components/Toast.tsx, ListlyApp/src/components/RemoveFromCollectionTarget.tsx, ListlyApp/src/components/settings/FlagIcon.web.tsx, AGENTS.md, docs/harnesses.md
- Replace the 18 deprecated toThrowError assertions with toThrow.
- Enable type-aware @typescript-eslint/no-deprecated for src and tests; verify toThrowError is reported.
- Move the deprecated pointerEvents prop into style (Toast, RemoveFromCollectionTarget) and ban the prop via no-restricted-syntax.
- Suppress the react-native-svg Rect x/y type collision in FlagIcon.web.tsx; document the guard in AGENTS and the harness.

[2026-12-05] refactor | ListlyApp/src/components/ProgressBar.tsx, ListlyApp/src/components/DetailHeader.tsx, ListlyApp/src/components/ListDetailHeader.tsx, ListlyApp/src/components/ListDetailLockGate.tsx, ListlyApp/src/components/ItemFormFields.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/components/EntityPickerModal.tsx, ListlyApp/src/components/ListPickerModal.tsx, ListlyApp/src/components/CollectionPickerModal.tsx, ListlyApp/src/hooks/useListDetailActions.ts, ListlyApp/src/hooks/useListDetailVault.ts, ListlyApp/src/hooks/useListDetailProgress.ts, ListlyApp/src/utils/listFilters.ts, ListlyApp/src/context/ToastContext.tsx, ListlyApp/src/constants/icons.ts, ListlyApp/src/constants/flagGeometry.ts, ListlyApp/src/constants/types.ts, ListlyApp/src/screens/ListDetailScreen.tsx
- Extract ProgressBar and split the list detail into actions/vault/progress hooks, header, lock gate and styles (579->451 lines, same behaviour).
- Extract ItemFormFields from ItemFormModal (388->211) and share one EntityPickerModal for the list/collection pickers.
- Share otherUnlockedLists and the caseInsensitiveEquals/inCollection repo helpers.
- Drop the unused useToast context; keep the error-driven ToastProvider.
- Name BACKUP_APP/BACKUP_KIND, KEYBOARD_SETTLE_MS/PRESSED_MAX_MS, flag geometry, the collection-delete height and the ICON_SIZES map (53 literals, values unchanged).

[2026-12-05] chore | ListlyApp/app.json, ListlyApp/package.json, ListlyApp/package-lock.json, ListlyApp/scripts/screenshots/manifest.mjs, ListlyApp/tests/tooling/screenshots.test.ts, images/screenshots, README.md, README.es.md, README.ca.md, README.gl.md, README.eu.md, README.fr.md, README.de.md, README.pt.md, README.it.md, docs/screenshots.md, AGENTS.md, spec/constitution/3-roadmap.md
- Bump the app to 1.3.0 (versionCode 4, iOS buildNumber 1.3.0) and align package.json/package-lock and the 9 README version rows.
- Recapture the screenshot set as v1.3.0 (23 screens), add 07-d-list-actions, fix the Edit-list caption and remove the v1.2.0 set.
- Update SET, the screenshot tooling test, docs/screenshots.md, AGENTS and the harness; add the Release 1.3.0 roadmap entry.

[2026-12-05] docs | docs/upgrade-testing.md, spec/constitution/3-roadmap.md
- Record the 1.3.0 EAS build IDs and SHA-256 hashes (Android preview versionCode 4, iOS simulator).
- Record the in-place 1.2.0 -> 1.3.0 upgrade result (data preserved, schema unchanged) and mark the 1.3.0 release as released.

[2026-12-10] feat | ListlyApp/src/database/migrations/011_entity_updated_at.ts, ListlyApp/src/database/migrations/index.ts, ListlyApp/src/database/drizzle/schema.ts, ListlyApp/src/database/schemas.ts, ListlyApp/src/database/types.ts, ListlyApp/src/database/repositories/listRepo.ts, ListlyApp/src/database/repositories/collectionRepo.ts, ListlyApp/src/database/backup.ts, ListlyApp/src/components/EntityTimestamps.tsx, ListlyApp/src/components/ItemList.tsx, ListlyApp/src/components/ListsSections.tsx, ListlyApp/src/components/ListsView.tsx, ListlyApp/src/components/ItemFormFields.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/components/ListDetailModals.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/screens/CollectionDetailScreen.tsx, ListlyApp/src/utils/formatters.ts, ListlyApp/src/i18n
- Add schema 11: nullable updated_at on lists and collections, stamped on metadata edits and collection moves (not pin/reorder).
- Show read-only Created/Updated footers on list and collection detail and in the item edit modal, localized with short month names in 9 languages.
- Carry updated_at in backups (legacy backups import NULL); update migration/backup/drift/repo/formatter/component tests and the feature spec.

[2026-12-10] refactor | ListlyApp/src/components/EntityTimestamps.tsx, ListlyApp/src/components/EntityForm.tsx, ListlyApp/src/components/ListForm.tsx, ListlyApp/src/components/CollectionForm.tsx, ListlyApp/src/screens/EditListScreen.tsx, ListlyApp/src/screens/EditCollectionScreen.tsx, ListlyApp/src/components/ItemList.tsx, ListlyApp/src/components/ListsView.tsx, ListlyApp/src/components/ListsSections.tsx, ListlyApp/src/constants/icons.ts
- Move list/collection metadata from the detail footers to the Edit screens (above the actions); the item edit modal keeps its block.
- Add the Finly-style 11px clock/refresh marks to EntityTimestamps and a shared time icon.
- Drop the ItemList/ListsView/ListsSections footer plumbing and move the screen assertions to the Edit-screen tests.

[2026-12-10] fix | ListlyApp/src/components/DrawerFooter.tsx, ListlyApp/src/navigation/AppNavigator.tsx, ListlyApp/tests/components/DrawerFooter.test.tsx, spec/constitution/6-screens.md
- Extract the drawer version footer and add the bottom safe-area inset so the system navigation/gesture bar no longer covers it.
- Keep the previous right alignment/top spacing (web and 3-button navigation unchanged); test zero and 24dp insets.

[2026-12-10] feat | ListlyApp/src/utils/calculator.ts, ListlyApp/src/components/CalculatorModal.tsx, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/ItemFormFields.tsx, ListlyApp/src/constants/types.ts, ListlyApp/src/constants/icons.ts, ListlyApp/src/i18n, ListlyApp/tests/utils/calculator.test.ts, ListlyApp/tests/components/CalculatorModal.test.tsx, ListlyApp/tests/components/AddItemBar.test.tsx, ListlyApp/tests/components/ItemFormModal.test.tsx
- Add a safe calculator (+ - x /, precedence, comma/dot, max/zero rules) and a keypad modal for numeric lists.
- Open it from the compact add row and the item modal Amount label; prefill non-zero amounts and accept the result into Importe.
- Remove the edit Amount 6px padding override so it matches Name/Note (12px).
- Cover util/modal/add/edit flows and update specs, roadmap and harness (116 files / 1051 tests).

[2026-12-10] feat | ListlyApp/src/components/QuantityStepper.tsx, ListlyApp/src/constants/types.ts, ListlyApp/src/database/backup.ts, ListlyApp/tests/components/ItemFields.test.tsx, ListlyApp/tests/components/AddItemBar.test.tsx, ListlyApp/tests/components/ItemFormModal.test.tsx, ListlyApp/tests/database/backup.test.ts, spec/features/040-quantity-input/, spec/features/026-numeric-lists/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Quantity is now a digits-only TextInput between the -/+ steppers with select-all on focus, live line totals, 0 on blur and clamping to 9,999.
- MAX_QUANTITY drops 99,999 -> 9,999; backups still accept legacy 10,000..99,999 quantities through LEGACY_MAX_QUANTITY.
- The value slot scales with the OS font scale and compact stepper buttons shrink to 24 dp, keeping Amount + calculator + Quantity + Total on one row at 375 px.
- Added typing/sanitization/clamp/bounds/blur and live-total tests plus the feature 040 spec, roadmap and harness updates.

[2026-12-10] fix | ListlyApp/src/components/QuantityStepper.tsx, ListlyApp/src/components/ItemFormFields.tsx, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/hooks/useStackedNumericRow.ts, ListlyApp/tests/hooks/useStackedNumericRow.test.tsx, ListlyApp/tests/components/ItemFormModal.test.tsx, spec/features/040-quantity-input/1-spec.md, spec/features/040-quantity-input/2-plan.md, spec/features/040-quantity-input/3-tasks.md, spec/features/026-numeric-lists/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Rebalance the quantity slot to fs(44) x fontScale: 58 px squeezed the edit-model Amount input even at Medium text.
- Add useStackedNumericRow; Large text or fontScale > 1.15 stacks Amount + calculator and Quantity + Total in the add bar and edit modal.
- Cover the hook and the large-text edit modal; gate 117 files / 1063 tests.

[2026-12-10] feat | ListlyApp/src/utils/itemPhotos.ts, ListlyApp/src/hooks/useItemPhotos.ts, ListlyApp/src/database/backup.ts, ListlyApp/src/database/backupService.ts, ListlyApp/src/screens/settings/DataScreen.tsx, ListlyApp/src/constants/types.ts, ListlyApp/src/utils/errors.ts, ListlyApp/src/utils/fileIo.ts, ListlyApp/src/i18n, ListlyApp/package.json, ListlyApp/package-lock.json, ListlyApp/vitest.config.mts, ListlyApp/tests/helpers/imageManipulatorMock.ts, ListlyApp/tests/database/fileSystemMock.ts, ListlyApp/tests/database/backup.test.ts, ListlyApp/tests/database/backupService.test.ts, ListlyApp/tests/utils/itemPhotos.test.ts, ListlyApp/tests/hooks/useItemPhotos.test.ts, ListlyApp/tests/screens/settings/DataScreen.test.tsx, spec/features/041-photo-backup/, spec/features/005-settings-screen/1-spec.md, spec/constitution/2-tech-stack.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Re-encode new photos as JPEG and downscale to 1600 px with expo-image-manipulator (native and web); cache copies are removed.
- Backup format 2 embeds every app photo file as base64 in data.photos; format 1 still imports.
- Raise MAX_BACKUP_BYTES to 100 MB and refuse an over-cap export before reading the photo bytes.
- Import writes the bytes back, rewrites item URIs (data URIs on web), keeps restored locked-list photos and reports missing photos.
- Data screen export-too-large and partial-import alerts; 9-language keys and a 100 MB import message.
- Cover format 1/2, embedding/cap, import rewrite/missing count, resize/JPEG and alerts; gate 117 files / 1076 tests.

[2026-12-10] feat | ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/src/components/SelectAllRow.tsx, ListlyApp/src/hooks/usePhotoLibrary.ts, ListlyApp/src/hooks/usePhotoSelection.ts, ListlyApp/src/utils/photoLibrary.ts, ListlyApp/src/utils/formatBytes.ts, ListlyApp/src/database/repositories/itemRepo.ts, ListlyApp/src/navigation/AppNavigator.tsx, ListlyApp/src/constants/types.ts, ListlyApp/src/utils/errors.ts, ListlyApp/src/i18n, ListlyApp/tests/screens/PhotosScreen.test.tsx, ListlyApp/tests/screens/PhotosScreen.selection.test.tsx, ListlyApp/tests/components/SelectAllRow.test.tsx, ListlyApp/tests/hooks/usePhotoLibrary.test.ts, ListlyApp/tests/hooks/usePhotoSelection.test.ts, ListlyApp/tests/utils/photoLibrary.test.ts, ListlyApp/tests/utils/formatBytes.test.ts, ListlyApp/tests/database/itemRepo.test.ts, spec/features/042-photos-library/, spec/constitution/6-screens.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Add a Photos drawer screen with photos grouped by list/item, per-photo sizes, a summary of local size, the 100 MB backup estimate bar and the locked/unlinked size.
- Support search, a missing-photo filter with Remove missing, the fullscreen viewer and navigation to the item's list.
- Select mode with per-photo selection, SelectAllRow (select all/deselect all over visible photos) and confirmed bulk delete.
- itemRepo.removePhotos rewrites every referencing item's pictures in one transaction and deletes app-owned files only after the commit.
- Add photo library/size/filter utilities, library/selection hooks, 9-language keys and tests (124 files / 1110 tests).

[2026-12-10] fix | ListlyApp/src/components/ItemList.tsx, ListlyApp/tests/mocks/react-native-sortables.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, spec/features/003-list-detail-screen/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Disable react-native-sortables' scale-in/out item animations so a row added while the note/photo details collapse is not left at half scale.
- Assert the item grid keeps entering/exiting animations disabled; document full-size inserts and update the harness (124 files / 1111 tests).

[2026-12-10] fix | ListlyApp/package.json, ListlyApp/package-lock.json, ListlyApp/patches/, ListlyApp/src/utils/pickerErrors.ts, ListlyApp/src/hooks/useItemPhotos.ts, ListlyApp/src/i18n, ListlyApp/tests/utils/pickerErrors.test.ts, ListlyApp/tests/hooks/useItemPhotos.test.ts, spec/features/003-list-detail-screen/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Backport Expo PR #49634 into expo-modules-core 57.0.26 so a re-created Android activity re-registers its activity-result launchers; gallery and camera open after font/display-size changes or app switches instead of rejecting until a process restart.
- Add patch-package plus the postinstall hook, patches/expo-modules-core+57.0.26.patch and patches/README.md (remove the patch at expo-modules-core 58+).
- Detect the unregistered-launcher rejection in pickerErrors and show the localized restart alert from useItemPhotos for gallery and camera; ordinary errors stay quiet.
- Add item_photos_picker_unavailable and item_photos_picker_restart to the 9 language packs.
- Cover the detection and alerts in tests (125 files / 1117 tests); document the recovery path in the list-detail spec, harness and roadmap.

[2026-12-10] feat | ListlyApp/src/hooks/useScrollToNewItem.ts, ListlyApp/src/utils/itemScroll.ts, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/hooks/useScrollToNewItem.test.ts, ListlyApp/tests/utils/itemScroll.test.ts, ListlyApp/tests/components/AddItemBar.test.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, spec/features/003-list-detail-screen/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Scroll the item list to the end after a successful add, so the new row is visible above the compact bar; the scroll runs from an effect after the row is committed.
- Limit the jump to Manual sort with an empty search (shouldScrollToNewItem); sorted and filtered views stay put.
- Call AddItemBar's onAdded only after a written row, so a failed insert keeps the draft and never scrolls.
- Cover the guard, the hook, the success-only callback and the screen wiring (127 files / 1125 tests); update the list-detail spec, roadmap and harness.

[2026-12-10] fix | ListlyApp/src/hooks/useScrollToNewItem.ts, ListlyApp/src/components/ItemList.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/hooks/useScrollToNewItem.test.ts, ListlyApp/tests/screens/ListDetailScreen.test.tsx
- Scroll on the list's next content-size change instead of right after the insert, so the new row's height is part of the target; the first version landed one row short on web.
- Forward the content-size callback through ItemList and cover the screen wiring; gate 127 files / 1127 tests.

[2026-12-10] fix | ListlyApp/src/constants/layout.ts, ListlyApp/src/components/ItemList.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, spec/features/003-list-detail-screen/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Keep a 12px gap above the first item row while the keyboard is open, when the batch toolbar is hidden: ItemList takes contentPaddingTop and reuses ITEM_LIST_EDGE_GAP for both edges; select mode and the normal view are unchanged.
- Cover the keyboard-open padding and the toolbar visibility in the screen test (127 files / 1128 tests).

[2026-12-10] fix | ListlyApp/src/hooks/useItemStore.ts, ListlyApp/src/hooks/useVaultSession.ts, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/ItemList.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/hooks/useItemScroll.ts, ListlyApp/src/utils/itemScroll.ts, ListlyApp/src/utils/search.ts, ListlyApp/tests/utils/itemScroll.test.ts, ListlyApp/tests/hooks/useItemScroll.test.ts, ListlyApp/tests/hooks/useItemStore.test.ts, ListlyApp/tests/components/AddItemBar.test.tsx, ListlyApp/tests/utils/search.test.ts, ListlyApp/tests/screens/ListDetailScreen.test.tsx, spec/features/003-list-detail-screen/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Reveal the exact row that was added (minimum scroll with the 12px edge gap) in every sort: the store and add bar return the created item, rows register their refs, and the reveal waits for the grid to stop moving the new cell before scrolling.
- Close a search that would hide the new item so the row can be shown.
- Keep a list that was already at the bottom anchored when the keyboard opens; a mid-list position is left alone.
- Cover the reveal/at-bottom math, the settled reveal, the returned row, searchHidesItem and the screen wiring (127 files / 1138 tests).

[2026-12-10] feat | ListlyApp/src/utils/photoUri.ts, ListlyApp/src/utils/itemPhotos.ts, ListlyApp/src/hooks/useItemPhotos.ts, ListlyApp/src/database/repositories/shared.ts, ListlyApp/src/database/repositories/itemRepo.ts, ListlyApp/tests/utils/photoUri.test.ts, ListlyApp/tests/utils/itemPhotos.test.ts, ListlyApp/tests/hooks/useItemPhotos.test.ts, ListlyApp/tests/database/itemRepo.test.ts, ListlyApp/tests/database/listRepo.test.ts, ListlyApp/tests/database/backup.test.ts, ListlyApp/tests/database/backupService.test.ts, spec/features/043-photo-content-addressing/, spec/constitution/3-roadmap.md, docs/harnesses.md
- Name new photos by the SHA-256 of the stored bytes (item_photo_<64hex>.jpg) and reuse an existing file; legacy timestamp names still parse, list, delete and import.
- Share URIs for item/list duplicates and merges instead of copying files; the draft tracks only files it created and ignores duplicate additions.
- Delete app files only when no item still references them: the repositories scan pictures after the mutation inside the transaction, and the add/edit form uses itemRepo.deletePhotosIfUnreferenced; wipe still removes everything.
- Keep backups unchanged (one data.photos entry per name, both name formats); add tests for hashed save/reuse, shared deletion, copy/merge and backups (127 files / 1142 tests), plus spec 043 and the roadmap entry.

[2026-12-10] feat | ListlyApp/src/utils/photoLibrary.ts, ListlyApp/src/utils/photoMerge.ts, ListlyApp/src/database/repositories/itemRepo.ts, ListlyApp/src/database/repositories/shared.ts, ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/src/i18n, ListlyApp/tests/utils/photoLibrary.test.ts, ListlyApp/tests/utils/photoMerge.test.ts, ListlyApp/tests/database/itemRepo.test.ts, ListlyApp/tests/screens/PhotosScreen.test.tsx, ListlyApp/tests/screens/PhotosScreen.selection.test.tsx, spec/features/044-photo-sharing/, spec/constitution/3-roadmap.md, docs/harnesses.md
- Show a shared count badge and an 'In N items' label on photos used by more than one item.
- Select and delete per reference (itemId:uri) with select-all over the visible refs; files go only with the last reference and the confirmation says so.
- Add Merge duplicates: hash stored files, repoint every item to the canonical hash name, delete the old files after the commit and report the freed size (native only).
- Add the 9-language shared/merge strings, update the delete copy, and cover the library, merge, repo and screen flows (128 files / 1155 tests); spec 044 + roadmap.

[2026-12-10] feat | ListlyApp/src/utils/photoLibrary.ts, ListlyApp/src/utils/photoMerge.ts, ListlyApp/src/database/photoDedupe.ts, ListlyApp/src/database/index.ts, ListlyApp/src/database/backupService.ts, ListlyApp/src/context/AppContext.tsx, ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/src/i18n, ListlyApp/tests/utils/photoLibrary.test.ts, ListlyApp/tests/utils/photoMerge.test.ts, ListlyApp/tests/database/photoDedupe.test.ts, ListlyApp/tests/screens/PhotosScreen.test.tsx, ListlyApp/tests/screens/PhotosScreen.selection.test.tsx, ListlyApp/tests/context/AppContext.test.tsx, spec/features/044-photo-sharing/, spec/constitution/3-roadmap.md, docs/harnesses.md
- Replace the manual Merge duplicates button with an automatic cleanup at startup and after a backup import (size prefilter, SHA-256, silent, failures logged).
- Show the other owners of a shared photo ('Also in ...') plus a Used in sheet listing every list/item; keep the count badge and per-reference deletion.
- Move the missing-photo actions into a warning card with an explanation and two centred, wrapping buttons (Show only missing / Show all, Remove missing).
- Remove the merge strings, add the owner/missing strings in 9 packs, and cover the library owners, merge prepare, automatic service and screen flows (129 files / 1160 tests).

[2026-12-10] feat | ListlyApp/src/utils/photoLibrary.ts, ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/src/i18n, ListlyApp/tests/utils/photoLibrary.test.ts, ListlyApp/tests/screens/PhotosScreen.test.tsx, spec/features/044-photo-sharing/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Group the Photos list sections under their collection: a tappable band shows the collection icon, name and totals, its lists keep their own (now tappable) header, and lists with no collection fall into a final 'Not in a collection' band shown only when a collection band exists.
- Add collectionId to the photo groups, match collections in the search filter and lift the visible lists into collection bands (empty collections and collections whose lists have no photos are hidden).
- Add the photos_no_collection string in the 9 packs and cover the band grouping/order, the collection-name filter and the screen navigation (129 files / 1163 tests); update spec 044, the roadmap entry and the harness baseline.

[2026-12-11] feat | ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/tests/screens/PhotosScreen.test.tsx, spec/features/044-photo-sharing/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Wrap each collection in one container card: the band becomes its header row (hairline divider, left accent in the collection colour) and the lists plus their item cards render inside, so the ownership is visible at a glance.
- Switch the item cards to the screen background fill and the photo tiles to the surface fill so the nesting reads without adding borders; the standalone lists keep one neutral card under the 'Not in a collection' label (no label and no extra chrome when the user has no collections).
- Replace the SectionList with a FlatList of cards and cover the card containment, the standalone card and the label rules in the screen test (129 files / 1163 tests); spec 044 and the roadmap note updated.

[2026-12-11] refactor | ListlyApp/src/utils/photoUri.ts, ListlyApp/src/utils/byteSize.ts, ListlyApp/src/utils/photoLibrary.ts, ListlyApp/src/utils/photoMerge.ts, ListlyApp/src/utils/itemPhotos.ts, ListlyApp/src/utils/errors.ts, ListlyApp/src/utils/formatBytes.ts, ListlyApp/src/utils/numeric.ts, ListlyApp/src/utils/calculator.ts, ListlyApp/src/database/backupService.ts, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/ItemFormFields.tsx, ListlyApp/src/components/CalculatorModal.tsx, ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/tests/utils, ListlyApp/tests/database/itemRepo.test.ts, docs/harnesses.md
- Share the photo URI syntax (data URI prefix/marker, JPEG prefix, file scheme, file extension) in photoUri.ts, add dataUriPayload and build the content-addressed file name from PHOTO_FILE_PREFIX instead of repeating the literals in the library, the save path and the backup.
- Add utils/byteSize.ts (base64 encoded/decoded sizes and one estimateBackupBytes) and use it for the library summary and the export preflight instead of two divergent 4/3 formulas with inline overheads.
- Export decimalSeparator from numeric.ts and reuse it in formatBytes, the amount inputs and the photos summary; the calculator reuses MINOR_UNITS/DECIMALS and exports isCalcOperator/currentOperand so the keypad drops its duplicate operator set and regex.
- Remove the unused photoMergeMapping, duplicateItemPhotos, isStoredPhotoName and visiblePhotoUris helpers (and their tests) and route deleted/embedded photo failures through logError with the new deletePhotoFile/embedPhoto scopes.
- Cover the new primitives (dataUriPayload, byteSize, decimalSeparator, calculator operators) and keep the screen and component tests untouched: 130 files / 1168 tests.

[2026-12-11] refactor | ListlyApp/src/database/repositories/itemRepo.ts, ListlyApp/src/database/migrations/columns.ts, ListlyApp/src/database/migrations/010_list_amount_format.ts, ListlyApp/src/database/migrations/011_entity_updated_at.ts, ListlyApp/tests/database/itemRepo.test.ts, ListlyApp/tests/database/photoDedupe.test.ts, ListlyApp/tests/screens/PhotosScreen.test.tsx, ListlyApp/tests/screens/PhotosScreen.selection.test.tsx, docs/harnesses.md
- Extract rewriteItemPictures so removePhotoRefs, replacePhotoUris and removePhotos share one transaction that parses, rewrites and serializes pictures and stamps updated_at only on changed rows; removePhotoRefs now also queries just its items with a single inArray.
- Count only the references an item actually had (a request for two URIs where the row has one reports one) and rename filesRemoved to filesReleased with its real meaning: distinct photo URIs no other item references any more, which may already be missing.
- Share addColumnIfMissing between migrations 010 and 011 (one PRAGMA check per column) and add the partial-reference case to the repo tests: 130 files / 1169 tests.

[2026-12-11] refactor | ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/src/components/photos/PhotoSummaryCard.tsx, ListlyApp/src/components/photos/MissingPhotosCard.tsx, ListlyApp/src/components/photos/PhotoOwnersSheet.tsx, ListlyApp/src/components/photos/PhotoCollectionCard.tsx, ListlyApp/src/components/photos/PhotoListRow.tsx, ListlyApp/src/components/photos/PhotoItemCard.tsx, ListlyApp/src/utils/photoLibrary.ts, ListlyApp/tests/utils/photoLibrary.test.ts, docs/harnesses.md
- Move the photo library UI into components/photos: summary card, missing-photo card, Used in sheet, collection card, list row and item card, each with its own styles; PhotosScreen keeps the hooks, state, selection, delete flow and navigation wiring.
- Add photoLibrary.photoCards() to build the render cards from the collection bands, removing the screen-local PhotoCard type and its standalone sentinel.
- Keep every testID, accessibility label and callback identical so both screen suites pass untouched, and cover photoCards in the library tests (130 files / 1169 tests). Web 375 renders the same cards; the phone build installs and shows the empty state.

[2026-12-11] refactor | ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/src/components/photos, ListlyApp/src/constants/types.ts, ListlyApp/src/constants/layout.ts
- Memoize the photo summary, missing-photo card, collection card, list row and item card, and stabilize the screen handlers, renderItem and keyExtractor so modals, loading and unrelated state stop re-rendering the whole card tree (selection still re-renders on purpose).
- Move the photo library geometry to PHOTO_LIBRARY_METRICS and the backup bar thresholds / confirmation targets to constants, replacing the 95/80/1 sliver literals, the tile/badge sizes and the delete/missing strings.
- Centralize the photo testIDs in one factory used by the components and the screen; the tests keep their literals so the values stay pinned. No behaviour or visual change: 130 files / 1169 tests, web screenshot byte-identical.

[2026-12-11] fix | ListlyApp/src/utils/photoLibrary.ts, ListlyApp/tests/utils/photoLibrary.test.ts, spec/features/044-photo-sharing/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Count distinct photo files at list, collection and card level instead of summing references: one shared URI now counts once, so a collection card reads the same as the summary (Home 1 photo, not 2).
- Keep item headers showing what the item references and reuse the same aggregation in build, filter and band grouping; document the distinct totals on the library types.
- Cover the shared-file totals across list, band, summary, filter and render cards (130 files / 1170 tests); spec 044, roadmap and harness updated.

[2026-12-11] refactor | ListlyApp/src/hooks/useItemScroll.ts, ListlyApp/src/utils/itemScroll.ts, ListlyApp/src/components/ItemList.tsx, ListlyApp/src/components/CalculatorTrigger.tsx, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/ItemFormFields.tsx, ListlyApp/src/components/CalculatorModal.tsx, ListlyApp/src/components/QuantityStepper.tsx, ListlyApp/src/components/DrawerFooter.tsx, ListlyApp/src/components/componentStyles.ts, ListlyApp/src/constants/types.ts, ListlyApp/src/constants/layout.ts, ListlyApp/tests/components/CalculatorTrigger.test.tsx, docs/harnesses.md
- Name the item-scroll reveal constants (frame fallback, stability tolerance/frames, measure attempts), the at-bottom threshold and share the 16 ms scroll throttle and 8 px row gap in the item list.
- Extract CalculatorTrigger for the add bar (field square) and the item form (inline icon with a larger hit area), replace the 22/16/12 icon literals with ICON_SIZES/HIT_SLOP tokens and cover both variants.
- Name the quantity-stepper metrics and the drawer footer inset gap; no visual or behaviour change (131 files / 1172 tests).

[2026-12-11] fix | ListlyApp/src/components/EntityTimestamps.tsx, ListlyApp/src/i18n, ListlyApp/tests/components/EntityTimestamps.test.tsx, docs/harnesses.md
- Replace the hard-coded 'Created: ' / 'Updated: ' composition with meta_created_value/meta_updated_value functions in all 9 packs (French keeps its space before the colon), and drop the now unused meta_created/meta_updated keys.
- Cover the Spanish composition in the component test and refresh the harness count; English output is unchanged (131 files / 1173 tests).

[2026-12-11] fix | ListlyApp/src/database/repositories/vaultRepo.ts, ListlyApp/src/database/repositories/shared.ts, ListlyApp/tests/database/vaultRepo.test.ts, spec/features/027-locked-lists/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Make vaultRepo.lock reject items that still reference photos, enforcing the v1 photo rule at the data layer behind the lock modal; saveUnlocked stays permissive so imported/legacy payloads with pictures remain editable.
- Document why referencedPhotoUris may ignore vault payloads (locked lists cannot hold photos) and that a plaintext URI index is the prerequisite for allowing them.
- Cover the rejected lock (nothing sealed, plaintext rows intact): 131 files / 1174 tests; spec 027, roadmap and harness updated.

[2026-12-11] feat | ListlyApp/src/components/SelectionCheckbox.tsx, ListlyApp/src/components/SelectAllRow.tsx, ListlyApp/src/components/ItemRow.tsx, ListlyApp/src/components/EntityTile.tsx, ListlyApp/src/components/Tile.tsx, ListlyApp/src/components/photos/PhotoItemCard.tsx, ListlyApp/src/components/componentStyles.ts, ListlyApp/tests/components/SelectionCheckbox.test.tsx, ListlyApp/tests/components/EntityTile.test.tsx, ListlyApp/tests/components/ItemRow.test.tsx, spec/features/045-selection-ux/, docs/harnesses.md
- Replace the small selection circle with Finly's indicators: a leading checkbox glyph (primary when selected) on rows, the select-all row and item rows.
- Selected cards get a border in the entity colour, a stronger tint and an 18 px corner check badge; selected photos get a primary 2 px border and a primary check badge; removal of SelectionCheck and its tokens.
- Seed feature 045 (spec/plan/tasks) for the two-part selection UX; cover the new indicators (131 files / 1176 tests) and update the harness.

[2026-12-11] feat | ListlyApp/src/components/photos/PhotoItemCard.tsx, ListlyApp/src/components/SelectionCheckbox.tsx, ListlyApp/src/constants/layout.ts, ListlyApp/tests/screens/PhotosScreen.selection.test.tsx, spec/features/045-selection-ux/1-spec.md, docs/harnesses.md
- Give every photo tile a checkbox chip in select mode (top-left, surface background, outline/filled glyph) so the tap target is visible; the selected tile keeps its primary border and the chip replaces the old corner badge.
- Switch the photo tile to the checkbox role and checked state in select mode, keep the shared count badge, and cover the chip/role/tap in the selection test (131 files / 1177 tests).

[2026-12-11] feat | ListlyApp/src/hooks/useSelectMode.ts, ListlyApp/src/components/ListsView.tsx, ListlyApp/src/screens/ListsScreenBase.tsx, ListlyApp/src/screens/CollectionDetailScreen.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/i18n, ListlyApp/tests/hooks/useSelectMode.test.ts, ListlyApp/tests/screens/HomeSelectionFlow.test.tsx, ListlyApp/tests/screens/CollectionsScreen.test.tsx, ListlyApp/tests/screens/CollectionDetailScreen.test.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, ListlyApp/tests/components/ListsView.test.tsx, ListlyApp/tests/components/ListsViewReorder.test.tsx, spec/features/045-selection-ux/, spec/constitution/3-roadmap.md, docs/harnesses.md
- Add the Select all / Deselect all row above the list on Home, Lists, Collections and Collection detail (ListsView, mode-aware visible ids) and on List detail over the visible items; one tap selects or clears everything visible and the count shows the visible total.
- Extend useSelectMode with allSelected, setSelection and toggleSelectAll; Home's row selects its collections and standalone lists together, Collections selects its collections and Collection detail its member lists.
- Add select_all, deselect_all and select_count (n items) to the 9 packs; cover the hook API and the Home/Collections/Collection detail/List detail rows (131 files / 1182 tests); web and phone verified; spec 045 criteria, roadmap, harness and changelog.

[2026-12-11] fix | ListlyApp/src/components/ListsSections.tsx, ListlyApp/tests/components/ListsView.test.tsx, spec/features/045-selection-ux/1-spec.md, spec/constitution/3-roadmap.md
- Pad the lists grid by 12 px in select mode so the first tile/section no longer touches the select-all row's bottom border (Lists, Collections, Collection detail and Home).
- Cover the scroll content padding in the ListsView test (131 files / 1183 tests).

[2026-12-11] fix | ListlyApp/src/components/photos/PhotoItemCard.tsx, ListlyApp/src/components/photos/testIds.ts, ListlyApp/src/constants/layout.ts, ListlyApp/tests/screens/PhotosScreen.test.tsx, spec/features/044-photo-sharing/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Fix the photo cell to the 56 px tile width and wrap the shared caption inside it (up to 3 lines) instead of letting a long 'Also in ...' name widen the cell and shift the grid.
- Cover the fixed cell width, the full-width caption and the 3-line cap in the shared-owners screen test; spec 044, roadmap and harness updated.

[2026-12-11] fix | ListlyApp/src/components/SelectionChip.tsx, ListlyApp/src/components/EntityTile.tsx, ListlyApp/src/components/Tile.tsx, ListlyApp/src/components/photos/PhotoItemCard.tsx, ListlyApp/tests/components/EntityTile.test.tsx, spec/features/045-selection-ux/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Replace the circular check badge on grid cards with the standard selection checkbox on a 28 px chip at the card's top-right (outline unselected, filled primary selected), while keeping the entity-colour border and stronger tint.
- Share the chip between grid cards and photo tiles through SelectionChip and drop the circular badge from TileBadge; update the EntityTile indicators test and spec 045/roadmap/harness.

[2026-12-11] fix | ListlyApp/src/components/Tile.tsx, ListlyApp/src/components/EntityTile.tsx, ListlyApp/tests/components/EntityTile.test.tsx, spec/features/045-selection-ux/1-spec.md, spec/constitution/3-roadmap.md, docs/harnesses.md
- Draw the selected border of grid cards and rows in the theme primary instead of the entity colour, which blended into the entity-coloured tint and made selected items hard to spot; drop the now-unused selectionColor prop from TileShell.
- Assert the primary border on a selected collection card and row (entity colours differ from primary) and update spec 045, the roadmap and the harness.

[2026-12-11] refactor | ListlyApp/src/hooks/useSelectionSet.ts, ListlyApp/src/hooks/useSelectMode.ts, ListlyApp/src/hooks/usePhotoSelection.ts, ListlyApp/src/utils/set.ts, ListlyApp/src/components/ListsView.tsx, ListlyApp/src/screens/ListsScreenBase.tsx, ListlyApp/src/components/Tile.tsx, ListlyApp/src/components/SelectAllRow.tsx, ListlyApp/tests/utils/set.test.ts, ListlyApp/tests/hooks/useSelectionSet.test.ts, ListlyApp/tests/components/EntityTile.test.tsx, docs/harnesses.md, spec/features/045-selection-ux/1-spec.md, spec/constitution/3-roadmap.md
- Extract useSelectionSet (select mode, toggle, set/all/toggle-all, reconcile, exit) and compose useSelectMode (delete confirm) and usePhotoSelection on it; the mode toggle is now a pure state update instead of a side effect inside an updater.
- Add allInSet / everyInSet / toggleSelectionSet to utils/set and reuse them in ListsView and ListsScreenBase, removing three copies of the all-selected rule.
- Announce a selected tile through the checkbox role/state only and drop the fabricated '1 selected' label; remove SelectAllRow's unused disabled prop.
- Cover the set helpers and the generic hook (133 files / 1193 tests); spec 045, roadmap and harness updated.

[2026-12-11] refactor | ListlyApp/src/components/componentStyles.ts, ListlyApp/src/components/SelectionChip.tsx, ListlyApp/src/components/EntityTile.tsx, ListlyApp/src/components/Tile.tsx, ListlyApp/src/components/ListsView.tsx, ListlyApp/src/components/ListsSections.tsx, ListlyApp/src/components/SelectAllRow.tsx, ListlyApp/src/components/photos/PhotoItemCard.tsx, ListlyApp/src/constants/layout.ts, ListlyApp/src/screens/CollectionDetailScreen.tsx, ListlyApp/tests/components/SelectionChip.test.tsx, ListlyApp/tests/screens/CollectionDetailScreen.test.tsx, docs/harnesses.md, spec/features/045-selection-ux/1-spec.md, spec/constitution/3-roadmap.md
- Name the selection/tile metrics: TILE_CORNER_INSET, SCREEN_PADDING and LIST_ROW_GAP in componentStyles; chip size/radius/border and row star/lock glyph sizes as named constants; TYPE_SCALE for the tile progress fonts.
- Photo library metrics: one PHOTO_LIBRARY_TILE_SIZE for tile/cell, sizeLines/sharedCaptionLines and borderWidth/selectedBorderWidth tokens; drop the dead checkOffset and rename selectChipSize to selectionChipSize.
- Reuse tileStyles.badgeWrap instead of the EntityTile copy, drop the unused tileBadgeSize export, use LIST_LAYOUTS.grid and stable EMPTY_SELECTION/NOOP props in Collection detail, and pass toggleSelectAll directly.
- Add the SelectionChip unit test and update the Collection detail select-all call assertion; no visual change (134 files / 1195 tests).

[2026-12-11] fix | ListlyApp/src/components/EntityTile.tsx, ListlyApp/src/components/ItemList.tsx, ListlyApp/tests/components/EntityTile.test.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, docs/harnesses.md, spec/features/045-selection-ux/1-spec.md, spec/constitution/3-roadmap.md
- Keep the collection pill visible on list tiles in select mode so selecting no longer drops a line and reflows the Lists screen; the tile keeps its normal height and content.
- Raise List detail's select-mode item-grid top padding from 8 to ITEM_LIST_EDGE_GAP (12) so it matches Home/Lists/Collections/Collection detail.
- Assert the pill in select mode and the 12 px item-list padding; spec 045, roadmap and harness updated (134 files / 1195 tests).

[2026-12-11] fix | ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/tests/screens/PhotosScreen.selection.test.tsx, docs/harnesses.md, spec/features/045-selection-ux/1-spec.md, spec/constitution/3-roadmap.md
- Render the Photos select-all row outside the FlatList header so it stays pinned under the app header while the summary and photo cards scroll, matching Home/Lists/Collection detail/List detail.
- Assert the row is outside the photos list in the selection test; spec 045, roadmap and harness updated (134 files / 1195 tests).

[2026-12-11] fix | ListlyApp/src/hooks/useItemStore.ts, ListlyApp/tests/hooks/useItemStore.test.ts, docs/harnesses.md, spec/features/003-list-detail-screen/1-spec.md, spec/constitution/3-roadmap.md
- Make useItemStore.update/remove propagate itemRepo failures instead of swallowing them through runSafelyAsync, so a failed save or delete keeps the edit modal open with its draft and photos; background toggle/batch/reorder actions still log and continue.
- Cover the rejected repo update/delete (refresh not called) and update spec 003, roadmap, harness and changelog (134 files / 1196 tests).

[2026-12-11] fix | ListlyApp/src/utils/byteSize.ts, ListlyApp/src/database/backup.ts, ListlyApp/src/database/backupService.ts, ListlyApp/tests/utils/byteSize.test.ts, ListlyApp/tests/database/backup.test.ts, ListlyApp/tests/database/backupService.test.ts, docs/harnesses.md, spec/features/041-photo-backup/1-spec.md, spec/constitution/3-roadmap.md
- Reject non-string picture entries as invalid format instead of letting isImportablePhotoUri throw a TypeError on hand-edited backups.
- Measure the backup cap in UTF-8 bytes for both the pre-read estimate and the final/import checks; JS string length counted UTF-16 units and could let an accented backup exceed 100 MB.
- Read the previous bytes of an existing photo file before an import overwrites it and restore them (deleting only newly created files) when the import fails.
- Cover the malformed pictures, UTF-8 cap and overwrite rollback; spec 041, roadmap, harness and changelog updated (134 files / 1199 tests).

[2026-12-11] fix | ListlyApp/src/database/repositories/itemRepo.ts, ListlyApp/src/database/repositories/collectionRepo.ts, ListlyApp/src/hooks/usePhotoLibrary.ts, ListlyApp/src/utils/photoLibrary.ts, ListlyApp/tests/database/itemRepo.test.ts, ListlyApp/tests/database/collectionRepo.test.ts, ListlyApp/tests/hooks/usePhotoLibrary.test.ts, ListlyApp/tests/utils/photoLibrary.test.ts, docs/harnesses.md, spec/features/038-entity-metadata/1-spec.md, spec/features/042-photos-library/1-spec.md, spec/constitution/3-roadmap.md
- Keep background photo dedupe from rewriting item updated_at: rewriteItemPictures gained a touchUpdatedAt option and replacePhotoUris disables it, so autoMergeDuplicatePhotos no longer makes old items look edited.
- Stamp updated_at when a collection delete in keep-lists mode moves its members to standalone.
- Sequence usePhotoLibrary loads so a slower earlier response cannot replace a newer library.
- Include the item/list JSON base (utf8ByteLength) in the Photos backup estimate; on web use the base instead of decoded bytes, and drop the redundant storedBytes term.
- Cover the dedupe timestamp, collection move stamp, stale load and base-bytes estimate (134 files / 1202 tests); spec 038/042, roadmap, harness and changelog updated.

[2026-12-12] refactor | ListlyApp/src/components/photos/PhotoSectionHeader.tsx, ListlyApp/src/components/photos/PhotoCollectionCard.tsx, ListlyApp/src/components/photos/PhotoListRow.tsx (removed), ListlyApp/src/components/photos/PhotoItemCard.tsx, ListlyApp/src/components/photos/PhotoSummaryCard.tsx, ListlyApp/src/components/photos/MissingPhotosCard.tsx, ListlyApp/src/components/photos/PhotoOwnersSheet.tsx, ListlyApp/src/constants/layout.ts, ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/tests/components/PhotoSectionHeader.test.tsx, docs/harnesses.md, spec/features/042-photos-library/1-spec.md, spec/constitution/3-roadmap.md
- Extract PhotoSectionHeader for the collection and nested list headers (badge, name, count, optional chevron, disabled state) and remove the redundant PhotoListRow wrapper.
- Add PHOTO_CARD_METRICS for photo page gutters, card/header spacing, badge sizes, summary/missing-card padding and use it across the Photos components.
- Replace PhotoOwnersSheet's literal maxHeight with MODAL_MAX_HEIGHT.default; no visual change.
- Cover both header variants, badge sizes and disabled press; spec 042, roadmap, harness and changelog updated (135 files / 1204 tests).

[2026-12-12] fix | ListlyApp/src/constants/languages.ts, ListlyApp/src/utils/formatters.ts, ListlyApp/src/components/EntityTimestamps.tsx, ListlyApp/tests/utils/formatters.test.ts, ListlyApp/tests/components/EntityTimestamps.test.tsx, docs/harnesses.md, spec/features/038-entity-metadata/1-spec.md, spec/constitution/3-roadmap.md
- Keep German month nouns capitalised in metadata dates: formatDateTimeShort/formatDbTimestamp gained an optional keepMonthCase flag and EntityTimestamps passes it for the languages in KEEP_MONTH_CASE_LANGUAGES (German); every other locale keeps the lowercase output.
- Cover the German formatter and EntityTimestamps cases; spec 038, roadmap, harness and changelog updated (135 files / 1206 tests).

[2026-12-13] fix | ListlyApp/src/hooks/useListsSelection.ts, ListlyApp/tests/hooks/useListsSelection.test.ts, docs/harnesses.md, spec/features/021-pin-favorites/1-spec.md, spec/constitution/3-roadmap.md
- Refresh the lists/collections after the pin loop in a finally block, so a failed or partially applied pin still reloads the grid instead of leaving stale stars/order; the error is logged as before.
- Cover a partial pin failure (refresh once, both writes attempted) and update spec 021, roadmap, harness and changelog (135 files / 1207 tests).

[2026-12-13] refactor | ListlyApp/src/utils/photoLibrary.ts, ListlyApp/src/hooks/usePhotoLibrary.ts, ListlyApp/tests/utils/photoLibrary.test.ts, docs/harnesses.md, spec/features/042-photos-library/1-spec.md, spec/constitution/3-roadmap.md
- Estimate the backup JSON base without serializing the item photo payloads: serialize a metadata projection with empty picture placeholders, then add their escaped UTF-8 lengths separately, avoiding a second full copy of a large base64 library.
- Pin the helper to the exact JSON byte length in the photoLibrary test; spec 042, roadmap, harness and changelog updated (135 files / 1208 tests).

[2026-12-13] fix | ListlyApp/src/database/backupService.ts, ListlyApp/src/utils/backupIO.ts, ListlyApp/tests/database/backupService.test.ts, ListlyApp/tests/utils/backupIO.test.ts, docs/harnesses.md, spec/features/041-photo-backup/1-spec.md, spec/constitution/3-roadmap.md
- Skip stored photos whose data URI would exceed MAX_PHOTO_URI_LENGTH during export (logged; import reports them as missing) so a legacy oversized file cannot make the backup unimportable.
- Delete the temporary export file in the no-sharing branch too, not only after the share sheet.
- Cover the oversized-photo skip and temp cleanup; spec 041, roadmap, harness and changelog updated (135 files / 1209 tests).

[2026-12-13] refactor | ListlyApp/src/hooks/useItemDraft.ts, ListlyApp/src/components/photos/PhotoSectionHeader.tsx, ListlyApp/src/utils/errors.ts, ListlyApp/src/utils/formatters.ts, ListlyApp/tests/utils/formatters.test.ts, docs/harnesses.md, spec/features/038-entity-metadata/1-spec.md, spec/constitution/3-roadmap.md
- Make the amount-focus handler pure: read amountBeforeFocus from the render amount and only clear the field when the parsed value is zero, instead of writing a ref inside setAmount.
- Remove the unused PhotoSectionHeader style prop and the dead ERROR_SCOPE.updateItem key.
- Treat out-of-range timestamp times (24:00, 12:99, 12:00:99) as invalid so the metadata block stays hidden; cover them in the formatter test.
- Spec 038, roadmap, harness and changelog updated (135 files / 1209 tests).

[2026-12-13] test | ListlyApp/tests/utils/backupIO.web.test.ts, ListlyApp/tests/hooks/useItemEditing.test.ts, ListlyApp/tests/components/photos/PhotoSummaryCard.test.tsx, ListlyApp/tests/components/photos/PhotoOwnersSheet.test.tsx, docs/harnesses.md
- Cover the web backup IO path: blob download/anchor/revoke, oversized picker rejection, file text read and focus-cancel.
- Cover useItemEditing directly: successful save closes the editor while rejected save/delete keep it open and log.
- Cover PhotoSummaryCard values/threshold colours and PhotoOwnersSheet owners/current highlight/navigation/close.
- Test-only change; harness updated (139 files / 1223 tests).

[2026-12-14] fix | ListlyApp/src/i18n/en.ts, ListlyApp/src/i18n/es.ts, ListlyApp/src/i18n/ca.ts, ListlyApp/src/i18n/gl.ts, ListlyApp/src/i18n/eu.ts, ListlyApp/src/i18n/fr.ts, ListlyApp/src/i18n/de.ts, ListlyApp/src/i18n/pt.ts, ListlyApp/src/i18n/it.ts, ListlyApp/tests/components/PhotoSection.test.tsx, spec/features/011-item-pictures/1-spec.md, spec/features/044-photo-sharing/1-spec.md, spec/constitution/3-roadmap.md
- Update `item_photos_remove_message` in all nine language packs so the item-form removal confirmation says the photo is removed from that item and the file is permanently deleted only if no other item uses it.
- Assert the new confirmation copy in the PhotoSection test; update specs 011/044 and the roadmap. Gate green (139 files / 1223 tests); phone check showed the new Spanish message on a Deuda item and cancelling left the reference untouched.

[2026-12-14] refactor | ListlyApp/src/database/repositories/listRepo.ts, ListlyApp/src/database/repositories/collectionRepo.ts, ListlyApp/tests/database/listRepo.test.ts, spec/constitution/3-roadmap.md
- Extract shared list insert mapping (`listRepo.create`/`duplicate`), per-container reorder helper (`listRepo.reorder`/`reorderFromDrag`), and collection move/cascade delete helpers (`collectionRepo.delete`/`deleteMany`); behavior unchanged.
- Add an empty-reorder no-op regression test; update roadmap and changelog. Gate green (139 files / 1224 tests); phone check passed for duplicate, drag reorder persistence, and cascade collection delete, then the safety backup was restored.

[2026-12-14] refactor | ListlyApp/src/database/repositories/shared.ts, ListlyApp/src/database/repositories/itemRepo.ts, ListlyApp/src/database/repositories/vaultRepo.ts, ListlyApp/src/database/backup.ts, ListlyApp/tests/database/dbDrift.test.ts, spec/constitution/3-roadmap.md
- Add `itemInsertValues` as the single Drizzle item insert mapping for `itemRepo.create`, `copyItemsInto` and `vaultRepo.removeLock`, preserving defaults and optional id/timestamps.
- Derive `backup.applyBackup` item INSERT columns/placeholders from `itemSchema.shape` and map snapshot values by column; add a db drift test for full column coverage and minimal insert defaults.
- Gate green (139 files / 1225 tests); phone smoke passed for create/duplicate/lock-remove-lock and safety-backup re-import, then restored the original data.

[2026-12-14] refactor | ListlyApp/src/hooks/useTransientValue.ts, ListlyApp/src/hooks/useClipboardCopy.ts, ListlyApp/src/hooks/useListDetailActions.ts, ListlyApp/src/hooks/useMergeNotice.ts, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/constants/icons.ts, ListlyApp/src/components/SelectSearchHeader.tsx, ListlyApp/src/components/SelectToggleButton.tsx, ListlyApp/src/components/settings/OptionPickerModal.tsx, ListlyApp/src/components/settings/regionalOptions.tsx, ListlyApp/src/screens/settings/RegionalScreen.tsx, ListlyApp/tests/hooks/useTransientValue.test.ts, spec/constitution/3-roadmap.md
- Add `useTransientValue` and migrate clipboard copy feedback, list-detail move/passphrase notices and the merge notice; show replaces the value and restarts the timer, clear/unmount cancels it.
- Move remaining raw Ionicon literals into `ICONS` and add `buildLanguageOptions`/`selectedOptionLabel` helpers used by Regional settings; update roadmap and changelog.
- Add hook tests for show/clear, replacement timer reset, explicit clear and unmount cleanup. Gate green (140 files / 1229 tests); phone check confirmed copy feedback and the Regional language picker (nine languages with flags/selection).

[2026-12-14] refactor | ListlyApp/src/hooks/useListDetailVault.ts, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/components/ListDetailModals.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, spec/constitution/3-roadmap.md
- Move lock and change-passphrase repository calls, wrong-passphrase suppression and unexpected error logging into `useListDetailVault`; `ListDetailScreen` builds a single `submitLock` handler preserving close/refresh/notice order.
- Make `ListDetailModals` presentational for locking and pass `list`, `collections` and `unlockedLists` from the screen (one memo also derives `hasOtherLists`).
- Add screen tests for successful lock submission and unexpected lock failure; update roadmap and changelog. Gate green (140 files / 1231 tests); phone check passed for lock, unlock, passphrase change and remove lock, then restored the safety backup.

[2026-12-14] refactor | ListlyApp/src/components/ListKindFields.tsx, ListlyApp/src/utils/listKind.ts, ListlyApp/src/screens/CreateListScreen.tsx, ListlyApp/src/screens/EditListScreen.tsx, ListlyApp/src/components/NumericListFormatFields.tsx, ListlyApp/tests/utils/listKind.test.ts, spec/constitution/3-roadmap.md
- Extract `ListKindFields` for the shared kind selector + numeric currency/format fields in Create/Edit list (duplicate flow unchanged).
- Add `listKindOverrides` helper for create/update payloads (numeric includes currency/amount_format, standard sends kind only) and reuse `selectedOptionLabel` in `NumericListFormatFields`.
- Add a unit test for the payload helper; update roadmap and changelog. Gate green (141 files / 1233 tests); phone check passed for numeric list creation with overrides, hide/show on kind toggle and retained values, then restored the safety backup.

[2026-12-14] refactor | ListlyApp/src/hooks/useItemCalculator.ts, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/ItemFormFields.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/components/ItemFields.tsx, ListlyApp/tests/hooks/useItemCalculator.test.ts, ListlyApp/tests/components/AddItemBar.test.tsx, spec/constitution/3-roadmap.md
- Add `useItemCalculator` for calculator open/cancel/accept wiring and shared decimal separator; use it in `AddItemBar` and `ItemFormFields`.
- Build the composer numeric field elements once for stacked and inline layouts, share `lineTotalSlotWidth` between `ItemLineTotal` and the modal Total field, and build the `ItemFormModal` seed once.
- Add `useItemCalculator` hook tests and an `AddItemBar` stacked large-text check; update roadmap and changelog. Gate green (142 files / 1236 tests); phone check passed for calculator/quantity/line total in add and edit, non-zero focus, stacked large-text layout, then restored the safety backup.

[2026-12-15] refactor | ListlyApp/src/hooks/useDataActions.ts, ListlyApp/src/screens/settings/DataScreen.tsx, spec/constitution/3-roadmap.md
- Add `useDataActions` owning export/import/delete-all/factory-reset workflows, busy state and confirm/typed-confirm modal configs; collapse the typed-modal booleans and replace the confirm ternary with a switch.
- Slim `DataScreen` to rows plus modal wrappers with no database/backup/Alert/platform imports.
- Keep existing DataScreen tests green; update roadmap and changelog. Gate green (142 files / 1236 tests); phone check passed for export feedback, safety backup import, and cancelling delete-all/factory-reset typed modals, then removed the temp export and closed the app.

[2026-12-15] refactor | ListlyApp/src/constants/currencies.ts, ListlyApp/src/components/ItemFormFields.tsx, ListlyApp/src/components/NumericListFormatFields.tsx, spec/constitution/3-roadmap.md
- Add `CURRENCY_NONE_LABEL_KEY` and use `CURRENCY_NONE`/it in the currency table; replace the raw `'none'` total-currency fallback in `ItemFormFields`.
- Replace the repeated `'inherit'` literals in `NumericListFormatFields` with one `FORMAT_INHERIT` sentinel constant and use its fallback label key.
- Keep existing Create/Edit list and ItemFormModal tests green; update roadmap and changelog. Gate green (142 files / 1236 tests); phone check confirmed the numeric Create List inherited options/picker and an item edit Total row.

[2026-12-15] refactor | ListlyApp/src/components/AddChooserModal.tsx, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/BatchToolbar.tsx, ListlyApp/src/components/CalculatorModal.tsx, ListlyApp/src/components/CharCounter.tsx, ListlyApp/src/components/CollectionDeleteModal.tsx, ListlyApp/src/components/ConfirmModal.tsx, ListlyApp/src/components/DetailHeader.tsx, ListlyApp/src/components/EntityForm.tsx, ListlyApp/src/components/EntityTimestamps.tsx, ListlyApp/src/components/ErrorBoundary.tsx, ListlyApp/src/components/FieldError.tsx, ListlyApp/src/components/InfoModal.tsx, ListlyApp/src/components/ItemFormFields.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/components/ItemRow.tsx, ListlyApp/src/components/ListHeaderActions.tsx, ListlyApp/src/components/LockListModal.tsx, ListlyApp/src/components/ModalFooter.tsx, ListlyApp/src/components/ModalHeader.tsx, ListlyApp/src/components/NoteViewer.tsx, ListlyApp/src/components/NumericListFormatFields.tsx, ListlyApp/src/components/photos/MissingPhotosCard.tsx, ListlyApp/src/components/photos/PhotoCollectionCard.tsx, ListlyApp/src/components/photos/PhotoItemCard.tsx, ListlyApp/src/components/photos/PhotoOwnersSheet.tsx, ListlyApp/src/components/photos/PhotoSectionHeader.tsx, ListlyApp/src/components/photos/PhotoSummaryCard.tsx, ListlyApp/src/components/PhotoSection.tsx, ListlyApp/src/components/PickerModal.tsx, ListlyApp/src/components/QuantityStepper.tsx, ListlyApp/src/components/RemoveFromCollectionTarget.tsx, ListlyApp/src/components/SectionTitle.tsx, ListlyApp/src/components/SelectAllRow.tsx, ListlyApp/src/components/SelectionActionBar.tsx, ListlyApp/src/components/settings/CheckboxRow.tsx, ListlyApp/src/components/settings/ConfirmWithTextModal.tsx, ListlyApp/src/components/settings/regionalOptions.tsx, ListlyApp/src/components/settings/SelectorInline.tsx, ListlyApp/src/components/settings/SettingsPickerRow.tsx, ListlyApp/src/components/settings/settingsStyles.ts, ListlyApp/src/components/textStyles.ts, ListlyApp/src/components/Tile.tsx, ListlyApp/src/components/Toast.tsx, ListlyApp/src/components/VaultUnlockView.tsx, ListlyApp/src/constants/typography.ts, ListlyApp/src/hooks/useStackedNumericRow.ts, ListlyApp/src/navigation/AppNavigator.tsx, ListlyApp/src/screens/settings/AppearanceScreen.tsx, ListlyApp/src/utils/formatters.ts, ListlyApp/tests/tooling/fontWeight.test.ts, ListlyApp/tests/tooling/typeScale.test.ts, spec/constitution/3-roadmap.md
- Add `FONT_WEIGHT`, `LARGE_TEXT_SCALE` and header/drawer type roles; replace all raw numeric `fontWeight` literals in `src` and name loose line-height/preview values without changing rendered sizes or weights.
- Add a tooling guard for raw numeric font weights and extend the type-scale guard; reuse the large-text scale in formatters and the stacked numeric row.
- Update roadmap and changelog. Gate green (143 files / 1237 tests); phone check confirmed Home, list detail and Appearance render normally.

[2026-12-15] refactor | ListlyApp/src/constants/typography.ts, ListlyApp/src/utils/formatters.ts, ListlyApp/src/hooks/useStackedNumericRow.ts, spec/constitution/3-roadmap.md
- Move all text-size multipliers into `TEXT_SIZE_SCALE` in `constants/typography.ts`; `formatters.ts` reads the map directly and `useStackedNumericRow.ts` derives the large threshold from it.
- Update the roadmap wording accordingly.

[2026-12-15] refactor | ListlyApp/src/database/constants.ts, ListlyApp/src/database/database.ts, ListlyApp/src/database/sqliteWeb.ts, ListlyApp/src/database/wipe.ts, ListlyApp/src/database/backup.ts, spec/constitution/3-roadmap.md
- Add `FOREIGN_KEYS_SQL` and reuse it in native init and the web engine.
- Extract `clearTables(database, { keepConfig })` shared by `wipeRows` and `backup.applyBackup`, preserving delete order and transactions.
- Keep wipe/backup/sqliteWeb tests green; update roadmap and changelog. Gate green (143 files / 1237 tests); phone check re-imported the safety backup and restored data.

[2026-12-15] refactor | ListlyApp/src/database/backup.ts, ListlyApp/tests/database/dbDrift.test.ts, spec/constitution/3-roadmap.md
- Derive `BACKUP_INSERT_COLUMNS` for collections, lists, items, vaults and config from their row schemas and build one parameterized INSERT per table; map snapshot values by column with legacy undefined to null.
- Extend the db drift test to verify every backup column list matches its schema keys and real migrated table columns.
- Keep backup/upgrade tests green; update roadmap and changelog. Gate green (143 files / 1238 tests); phone check re-imported the safety backup and restored data.

[2026-12-15] refactor | ListlyApp/src/components/componentStyles.ts, ListlyApp/src/components/Fab.tsx, ListlyApp/src/components/ModalShell.tsx, ListlyApp/src/components/settings/OptionPickerModal.tsx, ListlyApp/src/components/PickerModal.tsx, ListlyApp/src/navigation/AppNavigator.tsx, ListlyApp/src/constants/flagGeometry.ts, ListlyApp/src/components/settings/FlagIcon.tsx, ListlyApp/src/components/settings/FlagIcon.web.tsx, ListlyApp/src/components/CollectionDeleteModal.tsx, ListlyApp/src/components/AddChooserModal.tsx, ListlyApp/src/components/VaultUnlockView.tsx, ListlyApp/src/components/ItemRow.tsx, spec/constitution/3-roadmap.md
- Add `SMALL_BORDER_RADIUS`, flag corner/stripe tokens and FAB/modal shadow/elevation tokens; replace paired size/radius magic numbers and shadow literals across flags, pickers, modals, vault badge, item edit button, FAB and modal shell.
- Keep all rendered values identical; update roadmap and changelog.
- Keep existing style tests green. Gate green (143 files / 1238 tests); phone check confirmed the Home FAB, Add chooser modal and Regional flags.

[2026-12-15] refactor | ListlyApp/src/components/componentStyles.ts, ListlyApp/src/components/ModalFooter.tsx, ListlyApp/src/components/PickerModal.tsx, ListlyApp/src/components/settings/ConfirmWithTextModal.tsx, ListlyApp/src/components/settings/settingsStyles.ts, ListlyApp/src/components/EntityForm.tsx, ListlyApp/src/components/ErrorBoundary.tsx, ListlyApp/src/components/AddChooserModal.tsx, ListlyApp/src/navigation/AppNavigator.tsx, ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/src/components/ColorPickerModal.tsx, ListlyApp/src/components/ItemFormFields.tsx, ListlyApp/src/components/ItemRow.tsx, spec/constitution/3-roadmap.md
- Add shared surface, modal-footer, button-padding and subtle-pressed tokens in `componentStyles.ts` and reuse them across settings/form chrome, modal footers, error boundary and the add chooser.
- Name the remaining small layout literals in the drawer width/logo, photos empty state, color-picker preview, note focus margin, item note preview lines and text-confirm modal field.
- Keep all rendered values identical; update roadmap and changelog. Gate green (143 files / 1238 tests); phone check confirmed Home, Settings, Add chooser/modal footer and color picker.

[2026-12-15] refactor | ListlyApp/src/constants/icons.ts, ListlyApp/src/components/CollectionDeleteModal.tsx, ListlyApp/src/components/SelectionActionBar.tsx, ListlyApp/src/screens/settings/AppearanceScreen.tsx, ListlyApp/tests/tooling/icons.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add ICONS.move and themeDark/themeLight/themeSystem; replace the remaining raw icon names in CollectionDeleteModal, SelectionActionBar's default pin icon and AppearanceScreen.
- Add a tooling guard rejecting raw icon glyph literals in JSX/icon fields, allowing only icons.ts and listIcons.ts; update the harness baseline, roadmap and changelog.
- Gate green (144 files / 1240 tests); phone check confirmed Appearance theme icons, selection action bar icons and collection-delete chooser icons.

[2026-12-15] fix | ListlyApp/src/utils/formatters.ts, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/QuantityStepper.tsx, ListlyApp/tests/utils/formatters.test.ts, ListlyApp/tests/components/AddItemBar.test.tsx, docs/harnesses.md, spec/features/003-list-detail-screen/1-spec.md, spec/features/026-numeric-lists/1-spec.md, spec/features/040-quantity-input/1-spec.md, spec/constitution/3-roadmap.md
- Add `scaledControlHeight` (scaled text + OS font scale, never below `FIELD_HEIGHT`) and use it for the add-bar inputs, details toggle, Add button and `QuantityStepper` row/value height so placeholders/text no longer clip vertically.
- Let the stacked numeric add-bar Total wrap onto its own right-aligned line inside the composer padding when Quantity + Total no longer fit.
- Update specs/harness baseline/roadmap; gate green (144 files / 1245 tests); phone check passed at Large + OS 2.0 and Large + OS 1.0, then restored Medium/1.0.

[2026-12-15] fix | ListlyApp/src/utils/formatters.ts, ListlyApp/src/hooks/useStackedNumericRow.ts, ListlyApp/src/components/ItemFormFields.tsx, ListlyApp/src/components/ItemRow.tsx, ListlyApp/tests/utils/formatters.test.ts, ListlyApp/tests/hooks/useStackedNumericRow.test.tsx, ListlyApp/tests/components/ItemFormModal.test.tsx, ListlyApp/tests/components/ItemRow.test.tsx, ListlyApp/tests/helpers/dimensions.ts, docs/harnesses.md, spec/features/026-numeric-lists/1-spec.md, spec/features/040-quantity-input/1-spec.md, spec/constitution/3-roadmap.md
- Add effectiveTextScale and numericLayoutFor/useNumericLayout with a wide mode above effective scale 1.5 (app text scale x OS font scale).
- At wide scale give the edit modal Total its own full-width right-aligned row and stack numeric item-row detail above the right-aligned Total, keeping Large + OS 1.0 unchanged.
- Add tests for effective scale, layout thresholds and wide modal/item layouts; update specs, harness baseline, roadmap and changelog. Gate green (144 files / 1251 tests); phone check passed at Large + OS 2.0 and Large + OS 1.0, then restored Medium/1.0.

[2026-12-15] fix | ListlyApp/src/components/SelectionActionBar.tsx, ListlyApp/tests/components/SelectionActionBar.test.tsx, docs/harnesses.md, spec/features/010-bulk-select-delete/1-spec.md, spec/features/021-pin-favorites/1-spec.md, spec/constitution/3-roadmap.md
- Add selectionBarUsesStackedActions using effectiveTextScale (threshold 1.5) and stack compact selection actions vertically full-width at very large effective scale so labels stay on one line.
- Keep natural and moderate compact action-bar layouts unchanged; add threshold/component tests and update specs, harness baseline, roadmap and changelog.
- Gate green (144 files / 1253 tests); phone check passed at Large + OS 2.0 (Home and List detail) and Large + OS 1.0, then restored Medium/1.0.

[2026-12-15] fix | ListlyApp/src/navigation/AppNavigator.tsx, ListlyApp/src/components/settings/SelectorInline.tsx, ListlyApp/src/components/PickerModal.tsx, ListlyApp/src/components/ModalFooter.tsx, ListlyApp/tests/screens/settings/AppearanceScreen.test.tsx, ListlyApp/tests/components/PickerModal.test.tsx, ListlyApp/tests/components/ModalFooter.test.tsx, docs/harnesses.md, spec/features/007-home-and-nav-polish/1-spec.md, spec/features/015-settings-sections/1-spec.md, spec/features/022-item-sorting/1-spec.md, spec/features/003-list-detail-screen/1-spec.md, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md
- Reserve header-title padding and shrink/ellipsize long stack titles so they never touch the right-side actions.
- Stack SelectorInline options full-width above effective scale 1.5, allow PickerRow labels/descriptions to wrap to 2/4 lines, and stack ModalFooter buttons full-width above effective scale 1.5 so long localized labels stay readable.
- Add selector/picker/footer tests; update specs, design system, roadmap and harness baseline. Gate green (145 files / 1257 tests); phone check passed at Large + OS 2.0 and Large + OS 1.0, then restored Medium/1.0.

[2026-12-15] refactor | ListlyApp/src/constants/typography.ts, ListlyApp/src/utils/formatters.ts, ListlyApp/src/components/SelectionActionBar.tsx, ListlyApp/src/components/settings/SelectorInline.tsx, ListlyApp/src/components/ModalFooter.tsx, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/ItemFormFields.tsx, ListlyApp/src/components/ItemRow.tsx, ListlyApp/src/hooks/useNumericLayout.ts, ListlyApp/src/hooks/useStackedNumericRow.ts (removed), ListlyApp/tests/utils/formatters.test.ts, ListlyApp/tests/hooks/useNumericLayout.test.tsx, ListlyApp/tests/hooks/useStackedNumericRow.test.tsx (removed), ListlyApp/tests/components/SelectionActionBar.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Centralize the 1.5 effective-scale threshold in STACKED_LAYOUT_FONT_SCALE and usesStackedLayout; reuse it in SelectionActionBar, SelectorInline, ModalFooter and numericLayoutFor.
- Rename hooks/useStackedNumericRow to hooks/useNumericLayout, drop the compatibility alias and update AddItemBar, ItemFormFields, ItemRow and tests; behavior unchanged.
- Update roadmap and harness baseline. Gate green (145 files / 1256 tests); phone spot-check passed at Large + OS 2.0, then restored Medium + OS 1.0.

[2026-12-15] refactor | ListlyApp/src/hooks/useStackedLayout.ts, ListlyApp/src/utils/formatters.ts, ListlyApp/src/components/settings/SelectorInline.tsx, ListlyApp/src/components/ModalFooter.tsx, ListlyApp/src/components/SelectionActionBar.tsx, ListlyApp/src/hooks/useNumericLayout.ts, ListlyApp/tests/hooks/useStackedLayout.test.tsx, ListlyApp/tests/utils/formatters.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add useStackedLayout hook owning config + OS font-scale lookup and reuse it in SelectorInline, ModalFooter and SelectionActionBar.
- Add isStackedTextScale so numericLayoutFor reuses its computed effective scale; add hook tests and update roadmap/harness baseline.
- Gate green (146 files / 1259 tests); phone spot-check passed at Large + OS 2.0, then restored Medium + OS 1.0.

[2026-12-15] fix | ListlyApp/src/components/BatchToolbar.tsx, ListlyApp/src/components/SelectAllRow.tsx, ListlyApp/tests/components/BatchToolbar.test.tsx, ListlyApp/tests/components/SelectAllRow.test.tsx, docs/harnesses.md, spec/features/020-complete-all-and-clear-completed/1-spec.md, spec/features/045-selection-ux/1-spec.md, spec/constitution/3-roadmap.md
- Wrap BatchToolbar bulk pills into two lines with a wider basis above effective text scale 1.5 so Todo/Nada/Limpiar stay readable; keep the normal single row unchanged.
- Stack SelectAllRow label above the count at high effective scale with a 2-line label allowance; keep the normal single-line layout unchanged.
- Add BatchToolbar and SelectAllRow layout tests; update specs, roadmap and harness baseline. Gate green (147 files / 1262 tests); phone check passed at Large + OS 2.0 and Large + OS 1.0, then restored Medium/1.0.

[2026-12-15] refactor | ListlyApp/src/database/backup.ts, ListlyApp/src/database/backupService.ts, ListlyApp/src/hooks/useDataActions.ts, spec/constitution/3-roadmap.md
- Add BACKUP_ERROR map and derive BackupValidationCode; replace raw validation error codes in backup.ts, backupService.ts and useDataActions comparisons.
- Keep existing wire code strings unchanged; update roadmap and changelog. Gate green (147 files / 1262 tests); phone smoke opened Settings > Data on the release build, then restored Medium + OS 1.0.

[2026-12-15] refactor | ListlyApp/src/components/componentStyles.ts, ListlyApp/src/components/settings/ConfirmWithTextModal.tsx, ListlyApp/src/components/LockListModal.tsx, ListlyApp/src/components/VaultUnlockView.tsx, ListlyApp/src/components/settings/SettingsPickerRow.tsx, ListlyApp/src/components/NumericListFormatFields.tsx, ListlyApp/src/components/EntityForm.tsx, ListlyApp/src/components/QuantityStepper.tsx, spec/constitution/3-roadmap.md
- Add shared FIELD_BOX tokens and reuse them in ConfirmWithTextModal, LockListModal, VaultUnlockView, SettingsPickerRow, NumericListFormatFields and EntityForm; name QuantityStepper's value vertical inset.
- Keep rendered values unchanged; update roadmap and changelog. Gate green (147 files / 1262 tests); phone smoke checked Regional picker triggers and the Create list name field.

[2026-12-15] refactor | ListlyApp/src/hooks/useScreenSearch.ts, ListlyApp/src/screens/CollectionDetailScreen.tsx, ListlyApp/src/screens/ListsScreenBase.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/tests/hooks/useScreenSearch.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add useScreenSearch hook and replace duplicated search state/callbacks in CollectionDetail, ListsScreenBase, ListDetail and Photos screens.
- Add tests/hooks/useScreenSearch.test.ts; update roadmap, changelog and harness baseline (148 files / 1266 tests). Gate green; phone smoke checked Home and List detail search open/filter/close on the release build.

[2026-12-15] refactor | ListlyApp/src/components/ModalMessage.tsx, ListlyApp/src/components/ConfirmModal.tsx, ListlyApp/src/components/InfoModal.tsx, ListlyApp/src/components/LockListModal.tsx, ListlyApp/tests/components/ModalMessage.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add ModalMessage component with secondary/danger tones and body/label sizes; reuse it in ConfirmModal, InfoModal and LockListModal.
- Add tests/components/ModalMessage.test.tsx; update roadmap, changelog and harness baseline (149 files / 1269 tests). Gate green; phone smoke checked lock and delete-confirm modals on the release build.

[2026-12-15] refactor | ListlyApp/src/hooks/useFormatBytes.ts, ListlyApp/src/components/photos/PhotoItemCard.tsx, ListlyApp/src/components/photos/PhotoSummaryCard.tsx, ListlyApp/src/components/photos/PhotoSectionHeader.tsx, ListlyApp/src/components/photos/PhotoOwnersSheet.tsx, ListlyApp/tests/hooks/useFormatBytes.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add useFormatBytes hook bound to the configured decimal separator and reuse it in PhotoItemCard, PhotoSummaryCard and PhotoSectionHeader; reuse FIELD_BOX in PhotoOwnersSheet rows.
- Add tests/hooks/useFormatBytes.test.ts; update roadmap, changelog and harness baseline (150 files / 1271 tests). Gate green; phone smoke checked Photos summary and section sizes on the release build.

[2026-12-15] refactor | ListlyApp/src/hooks/useResolvedAmountFormat.ts, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/components/ItemRow.tsx, ListlyApp/tests/hooks/useResolvedAmountFormat.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add useResolvedAmountFormat hook for per-list override with global fallback and reuse it in AddItemBar, ItemFormModal and ItemRow.
- Add tests/hooks/useResolvedAmountFormat.test.ts; update roadmap, changelog and harness baseline (151 files / 1273 tests). Gate green; phone smoke checked numeric list total and edit modal formatting on the release build.

[2026-12-15] refactor | ListlyApp/src/components/settings/SettingsScrollView.tsx, ListlyApp/src/screens/SettingsScreen.tsx, ListlyApp/src/screens/settings/AppearanceScreen.tsx, ListlyApp/src/screens/settings/RegionalScreen.tsx, ListlyApp/src/screens/settings/PersonalizationScreen.tsx, ListlyApp/src/screens/settings/DataScreen.tsx, ListlyApp/tests/components/settings/SettingsScrollView.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add SettingsScrollView shared container and replace the repeated ScrollView wrapper across SettingsScreen and the Appearance, Regional, Personalization and Data screens.
- Add tests/components/settings/SettingsScrollView.test.tsx; update roadmap, changelog and harness baseline (152 files / 1274 tests). Gate green; phone smoke opened Settings and its four sub-screens on the release build.

[2026-12-15] refactor | ListlyApp/src/hooks/dragSessionReducer.ts, ListlyApp/src/hooks/useDragSession.ts, ListlyApp/tests/hooks/useDragSession.test.ts, spec/constitution/3-roadmap.md
- Move drag session state types, initial state and reducer into dragSessionReducer.ts so useDragSession only owns persistence, refresh side effects and handlers.
- Update useDragSession test imports; update roadmap and changelog. Gate green (152 files / 1274 tests); phone smoke opened Lists and a list detail on the release build.

[2026-12-15] refactor | ListlyApp/src/utils/byteSize.ts, ListlyApp/src/utils/photoLibrary.ts, ListlyApp/src/utils/photoBands.ts, ListlyApp/src/hooks/usePhotoLibrary.ts, ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/src/components/photos/PhotoCollectionCard.tsx, ListlyApp/tests/utils/photoLibrary.test.ts, ListlyApp/tests/utils/byteSize.test.ts, ListlyApp/tests/utils/photoBands.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Move estimateBackupBaseBytes into byteSize.ts and collection bands/cards into photoBands.ts; update photo library, hook and screen imports.
- Move base-size and band/card tests into byteSize.test.ts and new photoBands.test.ts; update roadmap, changelog and harness baseline (153 files / 1274 tests). Gate green; phone smoke verified Photos summary and section sizes on the release build.

[2026-12-15] refactor | ListlyApp/src/hooks/useAddItemSubmit.ts, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/tests/hooks/useAddItemSubmit.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the add-composer submit flow into useAddItemSubmit (validation, photo serialization, repo/override insert, duplicate-press guard, photo finalize/reset and error logging) and simplify AddItemBar to UI.
- Add tests/hooks/useAddItemSubmit.test.ts; update roadmap, changelog and harness baseline (154 files / 1278 tests). Gate green; phone smoke typed into the add composer on a list detail and closed the app without changing data.

[2026-12-15] refactor | ListlyApp/src/hooks/dataActionFeedback.ts, ListlyApp/src/hooks/useBackupExport.ts, ListlyApp/src/hooks/useDataResetActions.ts, ListlyApp/src/hooks/useDataActions.ts, ListlyApp/tests/hooks/dataActionFeedback.test.ts, ListlyApp/tests/screens/settings/DataScreen.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Split useDataActions into pure dataActionFeedback builders, useBackupExport and useDataResetActions while keeping the DataScreen API and all alerts/confirmations unchanged.
- Add tests/hooks/dataActionFeedback.test.ts and update DataScreen validation-error mocks; update roadmap, changelog and harness baseline (155 files / 1284 tests). Gate green; phone smoke cancelled both destructive confirmations on the release build.

[2026-12-15] refactor | ListlyApp/src/hooks/useListDetailItems.ts, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/hooks/useListDetailItems.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract list-detail item cache/readiness and versioned fetch effect into useListDetailItems; remove the inline state and effect from ListDetailScreen.
- Add tests/hooks/useListDetailItems.test.ts; update roadmap, changelog and harness baseline (156 files / 1287 tests). Gate green; phone smoke opened a list detail and returned on the release build.

[2026-12-15] refactor | ListlyApp/src/components/LoadingIndicator.tsx, ListlyApp/src/components/ListsView.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/screens/listDetailStyles.ts, ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/tests/components/LoadingIndicator.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the centered large loading spinner into LoadingIndicator and reuse it in ListsView, ListDetailScreen and PhotosScreen; remove the duplicate loading styles and unused config colors.
- Add tests/components/LoadingIndicator.test.tsx; update roadmap, changelog and harness baseline (157 files / 1288 tests). Gate green; phone smoke opened Lists, list detail and Photos on the release build.

[2026-12-15] refactor | ListlyApp/src/components/componentStyles.ts, ListlyApp/src/components/ModalFooter.tsx, ListlyApp/src/components/SelectionActionBar.tsx, ListlyApp/src/components/SelectAllRow.tsx, ListlyApp/src/components/settings/SelectorInline.tsx, ListlyApp/src/components/AddChooserModal.tsx, ListlyApp/src/components/CollectionDeleteModal.tsx, ListlyApp/src/components/PhotoSection.tsx, spec/constitution/3-roadmap.md
- Add STACKED_COLUMN, STACKED_CONTROL and MODAL_OPTION_ROW tokens and reuse them across stacked footers/selectors and modal option rows.
- Keep rendered values unchanged; update roadmap and changelog. Gate green (157 files / 1288 tests); phone smoke checked Appearance, add chooser, select mode and collection-delete modal on the release build.

[2026-12-15] refactor | ListlyApp/src/components/AddChooserModal.tsx, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/CalculatorModal.tsx, ListlyApp/src/components/CollectionDeleteModal.tsx, ListlyApp/src/components/DetailHeader.tsx, ListlyApp/src/components/EntityForm.tsx, ListlyApp/src/components/ErrorBoundary.tsx, ListlyApp/src/components/FieldError.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/components/ModalFooter.tsx, ListlyApp/src/components/NumericListFormatFields.tsx, ListlyApp/src/components/PhotoSection.tsx, ListlyApp/src/components/PickerModal.tsx, ListlyApp/src/components/RemoveFromCollectionTarget.tsx, ListlyApp/src/components/SelectAllRow.tsx, ListlyApp/src/components/SelectionActionBar.tsx, ListlyApp/src/components/Tile.tsx, ListlyApp/src/components/Toast.tsx, ListlyApp/src/components/VaultUnlockView.tsx, ListlyApp/src/components/componentStyles.ts, ListlyApp/src/components/photos/MissingPhotosCard.tsx, ListlyApp/src/components/photos/PhotoItemCard.tsx, ListlyApp/src/components/photos/PhotoOwnersSheet.tsx, ListlyApp/src/components/photos/PhotoSectionHeader.tsx, ListlyApp/src/components/photos/PhotoSummaryCard.tsx, ListlyApp/src/components/settings/CheckboxRow.tsx, ListlyApp/src/components/settings/SelectorInline.tsx, ListlyApp/src/components/settings/SettingsPickerRow.tsx, ListlyApp/src/components/textStyles.ts, ListlyApp/src/navigation/AppNavigator.tsx, spec/constitution/3-roadmap.md
- Add PRESSED_STYLE, DISABLED_STYLE, SUBTLE_PRESSED_STYLE and textWeightStyles tokens; replace repeated single-property opacity and fontWeight style keys and remove unused imports.
- Keep rendered values unchanged; update roadmap and changelog. Gate green (157 files / 1288 tests); phone smoke checked Appearance, Data delete confirmation and Lists select mode on the release build.

[2026-12-15] fix | ListlyApp/src/constants/layout.ts, ListlyApp/src/components/Tile.tsx, ListlyApp/src/components/EntityTile.tsx, ListlyApp/tests/components/EntityTile.test.tsx, docs/harnesses.md, spec/features/021-pin-favorites/1-spec.md, spec/constitution/3-roadmap.md
- Replace inline tile metadata with a fixed two-row metadata column (star + tabular progress slot above, reserved numeric/type badge slots below) and a fixed right-aligned pin slot on cards; keep titles flexibly sized with max 2 lines.
- Add EntityTile tests for fixed slots, alignment and progress scaling; update pin spec, roadmap and harness baseline (157 files / 1294 tests). Gate green; phone check verified aligned star/count/badge columns on the current list view (also at OS font scale 2.0) and closed the app.

[2026-12-15] fix | ListlyApp/src/components/Tile.tsx, ListlyApp/src/components/EntityTile.tsx, ListlyApp/src/constants/layout.ts, ListlyApp/tests/components/EntityTile.test.tsx, docs/harnesses.md, spec/features/021-pin-favorites/1-spec.md, spec/constitution/3-roadmap.md
- Unify grid and list tile metadata corners: fixed top-right badge cluster (star + numeric + type slots, card selection chip in the type slot) and bottom-right tabular progress count; reserve empty slots.
- Update EntityTile tests, pin spec and roadmap for the unified layout; harness baseline 157 files / 1295 tests. Gate green; phone verified grid cards and Lists rows alignment on the release build, then closed the app.

[2026-12-15] refactor | ListlyApp/src/components/EntityTile.tsx, ListlyApp/src/components/Tile.tsx, ListlyApp/tests/components/EntityTile.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Deduplicate badge-cluster props in EntityTile, use effectiveTextScale for the progress-slot width, unexport TilePin and drop the unused name-row gap; add an app text-size scaling test.
- Update roadmap, changelog and harness baseline (157 files / 1296 tests). Gate green; phone smoke checked Home grid and Lists rows on the release build, then closed the app.

[2026-12-15] refactor | ListlyApp/src/database/backupPhotos.ts, ListlyApp/src/database/backupService.ts, spec/constitution/3-roadmap.md
- Extract backup photo embedding, import staging, rollback and orphan cleanup into `backupPhotos.ts`, leaving `backupService.ts` as export/import orchestration.
- Keep existing backup suites as coverage; gate green (157 files / 1296 tests). Phone smoke exported a gallery-photo item and verified the embedded payload, deleted/re-imported to restore it, then restored the safety backup and removed temp files.

[2026-12-15] refactor | ListlyApp/src/hooks/usePhotoLibraryView.ts, ListlyApp/src/hooks/usePhotoDeleteFlow.ts, ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/tests/hooks/usePhotoLibraryView.test.ts, ListlyApp/tests/hooks/usePhotoDeleteFlow.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract Photos library derivation into usePhotoLibraryView and confirmation/delete/cleanup workflow into usePhotoDeleteFlow; PhotosScreen keeps selection, navigation, viewer and markup wiring.
- Add hook suites with 8 tests and update harness baseline (159 files / 1304 tests); existing PhotosScreen suites remain the integration gate. Phone smoke verified photo/missing cards, delete and missing-cancel confirmations, then restored the safety backup and removed temp files.

[2026-12-15] refactor | ListlyApp/src/database/repositories/itemPhotoRepo.ts, ListlyApp/src/database/repositories/itemRepo.ts, ListlyApp/src/database/index.ts, ListlyApp/src/database/photoDedupe.ts, ListlyApp/src/hooks/useItemPhotos.ts, ListlyApp/src/hooks/usePhotoDeleteFlow.ts, ListlyApp/tests/database/itemPhotoRepo.test.ts, ListlyApp/tests/database/itemRepo.test.ts, ListlyApp/tests/database/photoDedupe.test.ts, ListlyApp/tests/hooks/useItemPhotos.test.ts, ListlyApp/tests/hooks/usePhotoDeleteFlow.test.ts, ListlyApp/tests/screens/PhotosScreen.test.tsx, ListlyApp/tests/screens/PhotosScreen.selection.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract explicit item photo operations and the transactional picture rewrite into itemPhotoRepo; keep item CRUD, copy/merge and deletion photo cleanup in itemRepo and update database callers/mocks.
- Move 13 photo-reference tests to itemPhotoRepo.test.ts and update harness baseline (160 files / 1304 tests). Phone smoke verified remove-photo-on-save cleanup and Photos delete-reference confirmation, then restored the safety backup.

[2026-12-15] refactor | ListlyApp/src/hooks/useEntityForm.ts, ListlyApp/src/components/EntityForm.tsx, ListlyApp/tests/hooks/useEntityForm.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract entity form name/icon/color state, debounced duplicate validation, touched errors and submit lifecycle into useEntityForm; EntityForm keeps layout and accessibility.
- Add useEntityForm hook tests (6 cases) and update harness baseline (161 files / 1310 tests). Phone smoke verified duplicate/edit/required hints, icon/color selection and custom-picker cancel without saving.

[2026-12-15] refactor | ListlyApp/src/hooks/useCalculatorInput.ts, ListlyApp/src/components/CalculatorModal.tsx, ListlyApp/tests/hooks/useCalculatorInput.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract calculator expression editing, visibility seeding, evaluation and error state into useCalculatorInput; CalculatorModal keeps display formatting, keypad styling and modal chrome.
- Add useCalculatorInput hook tests (5 cases) and update harness baseline (162 files / 1315 tests). Phone smoke verified add-bar calculator input/equals/clear/cancel and edit modal seeded amount.

[2026-12-15] refactor | ListlyApp/src/database/backupFormat.ts, ListlyApp/src/database/backup.ts, ListlyApp/src/database/backupPhotos.ts, ListlyApp/src/database/backupService.ts, ListlyApp/src/hooks/dataActionFeedback.ts, ListlyApp/tests/database/backupFormat.test.ts, ListlyApp/tests/database/backup.test.ts, ListlyApp/tests/helpers/backupFixture.ts, ListlyApp/tests/hooks/dataActionFeedback.test.ts, ListlyApp/tests/tooling/screenshots.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Move backup snapshot schemas, limits, errors, reference validation and parse/serialize into backupFormat; backup keeps insert columns plus build/apply and re-exports the format API.
- Split pure format tests into backupFormat.test.ts with a shared backup fixture and keep service/reset/guard tests in backup.test.ts; update harness baseline (163 files / 1315 tests). Phone smoke exported and re-imported the current backup unchanged.

[2026-12-15] refactor | ListlyApp/src/hooks/useListsSelectionActions.ts, ListlyApp/src/screens/ListsScreenBase.tsx, ListlyApp/tests/hooks/useListsSelectionActions.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract collection selection, select-all coordination, delete-path branching and collection/list deletion workflow into useListsSelectionActions; ListsScreenBase keeps data/search/select-mode hooks and modal wiring.
- Add useListsSelectionActions hook tests (6 cases) and update harness baseline (164 files / 1321 tests). Phone smoke verified list delete confirm cancel and collection chooser cancel from Home select mode.

[2026-12-15] refactor | ListlyApp/src/utils/encoding.ts, ListlyApp/src/utils/vaultCryptoCore.ts, ListlyApp/src/utils/vaultCrypto.ts, ListlyApp/src/utils/vaultCrypto.native.ts, ListlyApp/tests/utils/encoding.test.ts, ListlyApp/tests/utils/vaultCrypto.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Move base64, UTF-8, hex and Web Crypto digest-name helpers into encoding.ts; vault crypto core and web/native adapters import them directly while seal/verify/key derivation stay in the core.
- Split encoding round-trip tests into encoding.test.ts with hex/digest-name cases and update harness baseline (165 files / 1323 tests). Phone smoke locked and unlocked a list with a passphrase, then restored the safety backup and removed the temp export.

[2026-12-15] refactor | ListlyApp/src/database/repositories/photoReferences.ts, ListlyApp/src/database/repositories/shared.ts, ListlyApp/src/database/repositories/itemRepo.ts, ListlyApp/src/database/repositories/itemPhotoRepo.ts, ListlyApp/src/database/repositories/listRepo.ts, ListlyApp/src/database/repositories/collectionRepo.ts, spec/constitution/3-roadmap.md
- Move photo reference lookup, unreferenced-file deletion, post-commit photo cleanup, list picture queries and item picture duplication into photoReferences.ts; shared.ts keeps generic repository helpers.
- Update repository imports; existing itemRepo/itemPhotoRepo/listRepo/collectionRepo/backup suites cover all moved helpers (165 files / 1323 tests unchanged). Phone smoke verified remove-photo-on-save and list-delete photo cleanup, then restored the safety backup.

[2026-12-15] refactor | ListlyApp/src/hooks/useItemFormModal.ts, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/tests/hooks/useItemFormModal.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract edit-item draft seeding, save/cancel lifecycle, photo finalize/discard, delete-confirm state and failure logging into useItemFormModal; ItemFormModal keeps modal/fields/footer wiring.
- Add useItemFormModal hook tests (6 cases) and update harness baseline (166 files / 1329 tests). Phone smoke verified edit cancel/reopen and delete-confirm cancel without data changes.

[2026-12-16] refactor | ListlyApp/src/utils/photoQueries.ts, ListlyApp/src/utils/photoLibrary.ts, ListlyApp/src/hooks/usePhotoLibraryView.ts, ListlyApp/src/hooks/usePhotoDeleteFlow.ts, ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/src/components/photos/PhotoItemCard.tsx, ListlyApp/tests/helpers/photoLibraryFixture.ts, ListlyApp/tests/utils/photoQueries.test.ts, ListlyApp/tests/utils/photoLibrary.test.ts, ListlyApp/tests/hooks/usePhotoLibraryView.test.ts, ListlyApp/tests/hooks/usePhotoDeleteFlow.test.ts, ListlyApp/tests/screens/PhotosScreen.selection.test.tsx, ListlyApp/tests/utils/photoBands.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Move PhotoRef/photoRefKey, visiblePhotoRefs, missingPhotoUris and filterPhotoLibrary into photoQueries.ts; update hook, screen, photo-card and test imports while photoLibrary keeps build/sizing/summary.
- Split reference/filter tests into photoQueries.test.ts with a shared fixture and update harness baseline (167 files / 1329 tests). Phone smoke verified Photos missing-reference filtering and restored the safety backup.

[2026-12-16] refactor | ListlyApp/src/components/PhotoSection.tsx, ListlyApp/src/components/ItemPhotosField.tsx, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/ItemFormFields.tsx, ListlyApp/tests/components/PhotoSection.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Remove ItemPhotosField adapter; PhotoSection accepts sync/async pick and remove handlers directly so AddItemBar and ItemFormFields render it with compact/regular sizing.
- Add pending async handler coverage to PhotoSection tests and update harness baseline (167 files / 1330 tests). Phone smoke opened/cancelled the gallery picker from the edit modal and compact add bar without changing data.

[2026-12-16] refactor | ListlyApp/src/hooks/useLockListForm.ts, ListlyApp/src/components/LockListModal.tsx, ListlyApp/tests/hooks/useLockListForm.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract lock/change-passphrase form state, reset-on-open, validation order, error mapping and submit lifecycle into useLockListForm; LockListModal keeps field styling, photo block and modal layout.
- Add useLockListForm hook tests (6 cases) and update harness baseline (168 files / 1336 tests). Phone smoke verified too-short and mismatch validation and cancelled without locking.

[2026-12-16] refactor | ListlyApp/src/navigation/AppNavigator.tsx, ListlyApp/src/navigation/stackNavigation.ts, ListlyApp/src/navigation/CustomDrawerContent.tsx, ListlyApp/src/navigation/StackHeader.tsx, ListlyApp/tests/navigation/stackNavigation.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Split AppNavigator into stackNavigation (capture/reset and drawer routing), CustomDrawerContent (drawer UI/styles) and StackHeader (header title/menu components); AppNavigator keeps navigator setup and route definitions.
- Add stackNavigation route/capture tests and update harness baseline (169 files / 1339 tests). Phone smoke navigated drawer screens and Settings Appearance/back with unchanged data.

[2026-12-16] refactor | ListlyApp/src/utils/listsSection.ts, ListlyApp/src/components/ListsSectionTiles.tsx, ListlyApp/src/components/ListsSections.tsx, ListlyApp/tests/utils/listsSection.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract list/collection section tiles into ListsSectionTiles and share moveActionsForIndex for accessible up/down actions; ListsSections keeps grid/drag/empty orchestration.
- Add listsSection move-action tests and update harness baseline (170 files / 1344 tests). Phone smoke checked Home/Collections/Lists tiles and select mode with unchanged data.

[2026-12-16] refactor | ListlyApp/src/hooks/useAddItemComposer.ts, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/tests/hooks/useAddItemComposer.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract AddItemBar flags/format, draft/calculator, note expansion/collapse, max announcements and submit wiring into useAddItemComposer; AddItemBar keeps layout/fields/photos/styles.
- Add useAddItemComposer hook tests (5 cases) and update harness baseline (171 files / 1349 tests). Phone smoke toggled composer details and used/cancelled the calculator with unchanged data.

[2026-12-16] refactor | ListlyApp/src/utils/vaultItems.ts, ListlyApp/src/hooks/useVaultSession.ts, ListlyApp/tests/utils/vaultItems.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract unlocked-vault row mutations (add/update/remove/toggle/set-all/completed/reorder) into utils/vaultItems; useVaultSession keeps refs, persistence queue and session lifecycle.
- Add 9 vaultItems utility tests and update harness baseline (172 files / 1358 tests). Phone smoke opened Home/list detail and cancelled the Lock list modal with unchanged data.

[2026-12-16] refactor | ListlyApp/src/hooks/useItemFormFields.ts, ListlyApp/src/components/ItemFormFields.tsx, ListlyApp/tests/hooks/useItemFormFields.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ItemFormFields layout, currency total label, calculator wiring, field heights and note-focus scroll into useItemFormFields; component keeps field JSX/photos/styles.
- Add 5 useItemFormFields hook tests and update harness baseline (173 files / 1363 tests). Phone smoke opened/cancelled the edit-item calculator and modal with unchanged data.

[2026-12-16] refactor | ListlyApp/src/hooks/useItemRow.ts, ListlyApp/src/components/ItemRow.tsx, ListlyApp/tests/hooks/useItemRow.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ItemRow display flags, resolved amount format, wide numeric layout, parsed photos and viewer state into useItemRow; component keeps JSX/accessibility/styles.
- Add 5 useItemRow hook tests and update harness baseline (174 files / 1368 tests). Phone smoke opened Home/list detail, verified rows and entered/cancelled select mode with unchanged data.

[2026-12-16] refactor | ListlyApp/src/hooks/usePhotoSection.ts, ListlyApp/src/components/PhotoSection.tsx, ListlyApp/tests/hooks/usePhotoSection.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract PhotoSection source picker, photo delete confirmation and add-limit state/handlers into usePhotoSection; component keeps tiles/modals/layout/styles.
- Add 5 usePhotoSection hook tests and update harness baseline (175 files / 1373 tests). Phone smoke opened/cancelled the Add photo picker and edit modal with unchanged data.

[2026-12-16] refactor | ListlyApp/src/utils/selectionBar.ts, ListlyApp/src/hooks/useSelectionActionBar.ts, ListlyApp/src/components/SelectionActionBar.tsx, ListlyApp/tests/hooks/useSelectionActionBar.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Move selection bar fit helpers into utils/selectionBar and compact measurement state/effect/refs into useSelectionActionBar; component keeps props/buttons/styles and helper re-exports.
- Add 5 useSelectionActionBar hook tests and update harness baseline (176 files / 1378 tests). Phone smoke entered/cancelled select mode and verified the action bar with unchanged data.

[2026-12-16] refactor | ListlyApp/src/hooks/usePhotoScreenInteractions.ts, ListlyApp/src/utils/photoLibrary.ts, ListlyApp/src/components/photos/PhotoOwnersSheet.tsx, ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/tests/hooks/usePhotoScreenInteractions.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract Photos screen missing filter, viewer/owners state, photo press select-mode handling and list/collection navigation into usePhotoScreenInteractions; share PhotoOwnersTarget from utils/photoLibrary.
- Add 5 usePhotoScreenInteractions hook tests and update harness baseline (177 files / 1383 tests). Phone smoke opened Photos from the drawer and verified summary/empty state with unchanged data.

[2026-12-16] refactor | ListlyApp/src/hooks/useListsSelectable.ts, ListlyApp/src/components/ListsView.tsx, ListlyApp/tests/hooks/useListsSelectable.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ListsView visible selectable IDs, count and all-selected derivation into useListsSelectable; view keeps data/drag/selection hooks and rendering.
- Add 5 useListsSelectable hook tests and update harness baseline (178 files / 1388 tests). Phone smoke entered/cancelled Home select mode and verified the Select all row/action bar with unchanged data.

[2026-12-16] refactor | ListlyApp/src/utils/listsSection.ts, ListlyApp/src/components/ListsSections.tsx, ListlyApp/tests/utils/listsSection.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add resolveListsSectionState for section visibility/titles/content and reorder/sort gating; ListsSections uses it and keeps grid/drag layout unchanged.
- Extend listsSection tests with 5 state-resolver cases and update harness baseline (178 files / 1393 tests). Phone smoke verified Home sections, Collections grid and Lists rows with unchanged data.

[2026-12-16] refactor | ListlyApp/src/utils/listDetailState.ts, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/utils/listDetailState.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add resolveListDetailActions and resolveListDetailFeedback for move/copy/merge availability and header notice precedence; ListDetailScreen uses the helpers.
- Add 5 listDetailState tests and update harness baseline (179 files / 1398 tests). Phone smoke verified list More actions entries and cancelled with unchanged data.

[2026-12-16] refactor | ListlyApp/src/utils/batchActions.ts, ListlyApp/src/components/BatchToolbar.tsx, ListlyApp/tests/utils/batchActions.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add buildBatchActions for complete/uncomplete/clear descriptors with labels, icons, disabled rules, tones and callbacks; BatchToolbar uses the helper.
- Add 5 batchActions tests and update harness baseline (180 files / 1403 tests). Phone smoke verified batch toolbar disabled states and opened/cancelled Sort items with unchanged data.

[2026-12-16] refactor | ListlyApp/src/components/ListDetailItemModals.tsx, ListlyApp/src/components/ListDetailListModals.tsx, ListlyApp/src/components/ListDetailModals.tsx, ListlyApp/tests/components/ListDetailModals.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Split ListDetailModals into ListDetailItemModals and ListDetailListModals; parent keeps same props/API and modal order.
- Add 11 ListDetailModals component tests and update harness baseline (181 files / 1414 tests). Phone smoke opened/cancelled edit-item and More actions modals with unchanged data.

[2026-12-16] refactor | ListlyApp/src/components/tileStyles.ts, ListlyApp/src/components/TileShell.tsx, ListlyApp/src/components/TileParts.tsx, ListlyApp/src/components/Tile.tsx, ListlyApp/tests/components/Tile.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Split Tile.tsx into tileStyles, TileShell, TileParts and a compatibility barrel; preserve component props/behavior and add tile-progress testID.
- Add 6 direct Tile component tests and update harness baseline (182 files / 1420 tests). Phone smoke verified Home tiles, Collections cards and Lists rows with unchanged data.

[2026-12-16] refactor | ListlyApp/src/utils/modalFooter.ts, ListlyApp/src/components/ModalFooter.tsx, ListlyApp/tests/utils/modalFooter.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add resolveModalFooterState for secondary/confirm visibility, inactive state and confirm color roles; ModalFooter maps roles to theme colors and keeps layout/styles.
- Add 5 modalFooter tests and update harness baseline (183 files / 1425 tests). Phone smoke verified edit-item and More actions footers and cancelled with unchanged data.

[2026-12-16] refactor | ListlyApp/src/hooks/useAddItemBarLayout.ts, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/tests/hooks/useAddItemBarLayout.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract add-bar stacked state, control height, note line height and note input height into useAddItemBarLayout; AddItemBar keeps fields/details/calculator/styles.
- Add 5 useAddItemBarLayout hook tests and update harness baseline (184 files / 1430 tests). Phone smoke expanded/collapsed add-bar details with unchanged data.

[2026-12-16] refactor | ListlyApp/src/utils/photoItemMeta.ts, ListlyApp/src/components/photos/PhotoItemCard.tsx, ListlyApp/tests/utils/photoItemMeta.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add nonMissingPhotoCount and photoCellMeta helpers for PhotoItemCard counts, item-scoped selection keys and shared-owner captions; component keeps rendering/styles.
- Add 5 photoItemMeta tests and update harness baseline (185 files / 1435 tests). Phone smoke opened Photos and verified header/empty state with unchanged data.

[2026-12-16] refactor | ListlyApp/src/components/ListDetailItemRow.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/components/ListDetailItemRow.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ListDetailItemRow for measured row registration, select-mode press routing, edit forwarding and numeric/format props; screen uses the component.
- Add 4 ListDetailItemRow tests and update harness baseline (186 files / 1439 tests). Phone smoke verified list detail rows and select mode enter/cancel with unchanged data.

[2026-12-16] refactor | ListlyApp/src/components/ListDetailModals.tsx, ListlyApp/src/hooks/listDetailModalProps.ts, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/hooks/listDetailModalProps.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Export ListDetailModalsProps and add buildListDetailModalProps to assemble modal prop groups from list-detail hook results; screen passes spread props with unchanged callbacks.
- Add 5 listDetailModalProps tests and update harness baseline (187 files / 1444 tests). Phone smoke cancelled edit-item/More actions modals with unchanged data.

[2026-12-16] refactor | ListlyApp/src/utils/calculatorKeys.ts, ListlyApp/src/components/CalculatorModal.tsx, ListlyApp/tests/utils/calculatorKeys.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add calcKeyPresentation and isCalcKeyDisabled for calculator keypad labels, color roles and equals disabled state; CalculatorModal maps tone roles to theme colors.
- Add 5 calculatorKeys tests and update harness baseline (188 files / 1449 tests). Phone smoke opened/cancelled the list add-bar calculator with unchanged data.

[2026-12-16] refactor | ListlyApp/src/utils/entityTile.ts, ListlyApp/src/components/EntityTile.tsx, ListlyApp/tests/utils/entityTile.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add buildTileMoveActions and tileProgressSlotWidth for tile accessibility actions and scaled progress width; EntityTile uses them and keeps rendering/styles.
- Add 5 entityTile tests and update harness baseline (189 files / 1454 tests). Phone smoke verified Home tiles/progress and Collections cards with unchanged data.

[2026-12-16] refactor | ListlyApp/src/utils/listDragEnd.ts, ListlyApp/src/hooks/useDragSession.ts, ListlyApp/tests/utils/listDragEnd.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add resolveListDragEnd for handled-zone refresh gating, hover plans and metadata-based reorder/pin planning; useDragSession uses the planner with unchanged side effects.
- Add 5 listDragEnd tests and update harness baseline (190 files / 1459 tests). Phone smoke verified Home tiles, Collections cards and Lists rows with unchanged data.

[2026-12-16] refactor | ListlyApp/src/hooks/dataActionAlerts.ts, ListlyApp/src/hooks/dataActionConfirms.ts, ListlyApp/src/hooks/dataActionFeedback.ts, spec/constitution/3-roadmap.md
- Split dataActionFeedback into dataActionAlerts (alert descriptors/error mapping/export/import/reset alerts) and dataActionConfirms (confirm/typed-confirm configs); keep dataActionFeedback.ts as a barrel.
- Existing dataActionFeedback and DataScreen suites stay green (190 files / 1459 tests). Phone smoke verified Settings Data rows without triggering actions.

[2026-12-16] refactor | ListlyApp/src/components/EntityFormActions.tsx, ListlyApp/src/components/EntityForm.tsx, ListlyApp/tests/components/EntityFormActions.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract EntityForm delete/secondary/submit actions and styles into EntityFormActions, re-exporting SecondaryAction; EntityForm keeps fields/timestamps/slots unchanged.
- Add 5 EntityFormActions component tests and update harness baseline (191 files / 1464 tests). Phone smoke verified Edit list Save action and backed out with unchanged data.

[2026-12-16] refactor | ListlyApp/src/components/ItemFields.tsx, ListlyApp/src/components/itemFields/itemFieldStyles.ts, ListlyApp/src/components/itemFields/ItemNameField.tsx, ListlyApp/src/components/itemFields/ItemAmountField.tsx, ListlyApp/src/components/itemFields/ItemQuantityField.tsx, ListlyApp/src/components/itemFields/ItemNoteField.tsx, ListlyApp/src/components/itemFields/ItemLineTotal.tsx, spec/constitution/3-roadmap.md
- Split ItemFields into itemFields modules (shared input style, name/amount/quantity/note fields, line total) and keep ItemFields.tsx as a compatibility barrel.
- Existing ItemFields, ItemFormModal, AddItemBar and ListDetailScreen suites stay green (191 files / 1464 tests). Phone smoke verified add-bar and edit-item fields with unchanged data.

[2026-12-16] refactor | ListlyApp/src/hooks/useListDetailLockSubmit.ts, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/hooks/useListDetailLockSubmit.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract useListDetailLockSubmit for lock/change-passphrase flow order and failure behavior; ListDetailScreen passes the hook callback to modal props.
- Add 5 useListDetailLockSubmit tests and update harness baseline (192 files / 1469 tests). Phone smoke opened/cancelled Lock list dialog with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/AddItemDetails.tsx, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/tests/components/AddItemDetails.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract AddItemDetails for expanded note/photo section with collapsed/unavailable guard, note metrics/hint/typing and compact photo section; AddItemBar keeps composer/numeric layout/styles.
- Add 5 AddItemDetails tests and update harness baseline (193 files / 1474 tests). Phone smoke expanded/collapsed add-bar details with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/ItemFormNumericFields.tsx, ListlyApp/src/components/ItemFormFields.tsx, ListlyApp/tests/components/ItemFormNumericFields.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ItemFormNumericFields for amount/quantity/total fields, inline/stacked/wide layouts and numeric styles; ItemFormFields keeps scroll/name/note/photos/timestamps/calculator modal.
- Add 5 ItemFormNumericFields tests and update harness baseline (194 files / 1479 tests). Phone smoke verified edit-item numeric fields and cancelled with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/AddItemNumericFields.tsx, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/tests/components/AddItemNumericFields.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract AddItemNumericFields for numeric amount/calculator/quantity/total fields, inline/stacked layouts and styles; AddItemBar keeps composer/add button/details/calculator modal.
- Add 5 AddItemNumericFields tests and update harness baseline (195 files / 1484 tests). Phone smoke verified Mercadona numeric add-bar fields with unchanged data.

[2026-12-17] refactor | ListlyApp/src/constants/layout.ts, ListlyApp/src/components/componentStyles.ts, ListlyApp/src/utils/listsSection.ts, ListlyApp/src/components/ListsSections.tsx, ListlyApp/tests/utils/listsSection.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Move responsive breakpoints to constants/layout and extract columnCount into utils/listsSection; ListsSections uses the helper with unchanged grid rendering.
- Extend listsSection tests with 5 column-count cases and update harness baseline (195 files / 1489 tests). Phone smoke verified Home/Collections/Lists grids with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/PhotoSourceModal.tsx, ListlyApp/src/components/PhotoSection.tsx, ListlyApp/tests/components/PhotoSourceModal.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract PhotoSourceModal for add-photo source picker with camera/gallery options, cancel footer and styles; PhotoSection keeps tiles/remove confirmation and passes close-then-source wrappers.
- Add 5 PhotoSourceModal tests and update harness baseline (196 files / 1494 tests). Phone smoke verified Add photo source picker and cancelled picker/edit modal with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/listDetailProgress.ts, ListlyApp/src/hooks/useListDetailProgress.ts, ListlyApp/tests/utils/listDetailProgress.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add resolveListDetailProgress for count/value progress math and formatting; useListDetailProgress becomes a memoized wrapper with unchanged shape.
- Add 5 listDetailProgress tests and update harness baseline (197 files / 1499 tests). Phone smoke verified Mercadona header count/value progress with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/photoSummary.ts, ListlyApp/src/components/photos/PhotoSummaryCard.tsx, ListlyApp/tests/utils/photoSummary.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add resolvePhotoSummaryProgress for backup percent, fill sliver and tone thresholds; PhotoSummaryCard maps tone to theme colors with unchanged rendering.
- Add 5 photoSummary tests and update harness baseline (198 files / 1504 tests). Phone smoke verified Photos summary/empty state with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/photos/PhotosHeader.tsx, ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/tests/components/photos/PhotosHeader.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract PhotosHeader for summary card, missing-reference warning and search bar with header style; PhotosScreen keeps list/cards/modals/empty state.
- Add 5 PhotosHeader tests and update harness baseline (199 files / 1509 tests). Phone smoke verified Photos summary/empty state with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/ListsSectionGrid.tsx, ListlyApp/src/components/ListsSections.tsx, ListlyApp/tests/components/ListsSectionGrid.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ListsSectionGrid for shared sortable grid config (key/data/renderer/columns/gaps/sortEnabled/scrollRef/auto-scroll/drag callbacks + optional active-item-dropped); ListsSections keeps provider, scroll view, titles, empty state and remove target.
- Add 5 ListsSectionGrid tests and update harness baseline (200 files / 1514 tests). Phone smoke verified Home/Collections/Lists grids with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/modalShell.ts, ListlyApp/src/components/ModalShell.tsx, ListlyApp/tests/utils/modalShell.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add resolveModalShellLayout for keyboard lift/Android inset, numeric and percentage maxHeight, available-height clamping and overlay bottom padding; ModalShell uses the resolved values with unchanged rendering.
- Add 5 modalShell tests and update harness baseline (201 files / 1519 tests). Phone smoke verified edit-item modal open/cancel with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/quantityInput.ts, ListlyApp/src/components/QuantityStepper.tsx, ListlyApp/tests/utils/quantityInput.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add quantityInput helpers (QUANTITY_MAX_DIGITS, sanitizeQuantityDigits, quantityFromDigits) for digit stripping, length cap and clamped parsing; QuantityStepper keeps identical styling and state behavior.
- Add 5 quantityInput tests and update harness baseline (202 files / 1524 tests). Phone smoke verified Tomates edit-item Quantity 1 and Total 4.50 with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/DetailProgressSection.tsx, ListlyApp/src/components/DetailHeader.tsx, ListlyApp/tests/components/DetailProgressSection.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract DetailProgressSection for count/value progress rows, accessibility label, contrast-adjusted bar colors and moved styles; DetailHeader keeps title/actions/feedback with unchanged props.
- Add 5 DetailProgressSection tests and update harness baseline (203 files / 1529 tests). Phone smoke verified Mercadona header count/value progress with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/ItemRowNumericDetails.tsx, ListlyApp/src/components/ItemRow.tsx, ListlyApp/tests/components/ItemRowNumericDetails.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ItemRowNumericDetails for amount x quantity detail, line total, wide stacked layout and done-dimmed total color with moved styles; ItemRow keeps checkbox/name/edit/note/photos/viewers unchanged.
- Add 5 ItemRowNumericDetails tests and update harness baseline (204 files / 1534 tests). Phone smoke verified Mercadona numeric row details and totals with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/lockListForm.ts, ListlyApp/src/hooks/useLockListForm.ts, ListlyApp/tests/utils/lockListForm.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add validateLockListForm for ordered current-passphrase, length, mismatch and acknowledgement checks; useLockListForm maps the result to labels with unchanged reset/async/error behavior.
- Add 5 lockListForm tests and update harness baseline (205 files / 1539 tests). Phone smoke verified the Lock list modal short-passphrase validation error and cancel with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/AddItemInputRow.tsx, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/tests/components/AddItemInputRow.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract AddItemInputRow for name input, optional note/details toggle with rotated chevron, Add button disabled while adding and moved input-row styles; AddItemBar keeps error line, numeric fields, details and calculator unchanged.
- Add 5 AddItemInputRow tests and update harness baseline (206 files / 1544 tests). Phone smoke verified Mercadona add-item bar and note toggle expand/collapse with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/ItemFormFooter.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/tests/components/ItemFormFooter.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ItemFormFooter for normal cancel/save footer with optional delete danger trigger and save-disabled state, plus inline delete-confirmation prompt/footer and moved styles; ItemFormModal keeps shell/header/fields/hook wiring unchanged.
- Add 5 ItemFormFooter tests and update harness baseline (207 files / 1549 tests). Phone smoke verified edit-item Delete confirmation, Cancel restore and modal cancel with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/itemFormDisplay.ts, ListlyApp/src/hooks/useItemFormFields.ts, ListlyApp/tests/utils/itemFormDisplay.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add resolveItemTotalDisplay for inline symbol currencies and moving three-letter currency codes into the Total label; useItemFormFields keeps identical returned fields and form behavior.
- Add 5 itemFormDisplay tests and update harness baseline (208 files / 1554 tests). Phone smoke verified Tomates edit-item Total label/value and cancel with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/listsSelection.ts, ListlyApp/src/hooks/useListsSelectionActions.ts, ListlyApp/tests/utils/listsSelection.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add resolveListsDeleteIntent and isSelectAllClear in utils/listsSelection.ts; useListsSelectionActions keeps identical selection state, reset/exit/toggle and delete flows.
- Add 5 listsSelection tests and update harness baseline (209 files / 1559 tests). Phone smoke verified Home collection Delete dialog and cancel with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/ItemFormNameField.tsx, ListlyApp/src/components/ItemFormFields.tsx, ListlyApp/tests/components/ItemFormNameField.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ItemFormNameField for the edit-item name label, character counter, validation error, multiline sizing and moved padding style; ItemFormFields keeps numeric, note, photo, timestamps, calculator and scroll shell unchanged.
- Add 5 ItemFormNameField tests and update harness baseline (210 files / 1564 tests). Phone smoke verified Tomates edit-item Name field/counter and cancel with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/ItemFormNoteField.tsx, ListlyApp/src/components/ItemFormFields.tsx, ListlyApp/tests/components/ItemFormNoteField.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ItemFormNoteField for the edit-item note label, character counter, layout-Y tracking, multiline sizing and moved padding style; ItemFormFields keeps name/numeric fields, photo section, timestamps, calculator and scroll shell unchanged.
- Add 5 ItemFormNoteField tests and update harness baseline (211 files / 1569 tests). Phone smoke verified Tomates edit-item Note field/counter and cancel with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/photos/PhotosEmptyState.tsx, ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/tests/components/photos/PhotosEmptyState.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract PhotosEmptyState for query/missing-only no-results, empty-library message with conditional hint and moved min-height style; PhotosScreen keeps header, list/cards, selection bar, modals and loading path unchanged.
- Add 5 PhotosEmptyState tests and update harness baseline (212 files / 1574 tests). Phone smoke verified Photos summary/empty state with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/itemDraft.ts, ListlyApp/src/hooks/useItemDraft.ts, ListlyApp/tests/utils/itemDraft.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add buildItemDraftPayload in utils/itemDraft.ts for name/note trimming, blank-note-to-null, numeric-only amount/quantity handling and quantity clamping; useItemDraft keeps state, photo handlers, seeds and validation unchanged.
- Add 5 itemDraft tests and update harness baseline (213 files / 1579 tests). Phone smoke verified Tomates edit-item draft seeding and cancel with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/ListsSelectionModals.tsx, ListlyApp/src/screens/ListsScreenBase.tsx, ListlyApp/tests/components/ListsSelectionModals.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ListsSelectionModals for collection-delete and combined-delete modals with mode routing and empty-many message; ListsScreenBase keeps ListsView, selection/search hooks and layout wiring unchanged.
- Add 5 ListsSelectionModals tests and update harness baseline (214 files / 1584 tests). Phone smoke verified Home collection Delete dialog and cancel with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/numericListFormat.ts, ListlyApp/src/components/NumericListFormatFields.tsx, ListlyApp/tests/utils/numericListFormat.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add numericListFormat helpers for per-list/global currency and decimal-format display labels; NumericListFormatFields keeps pickers, selected values, null mapping and styles unchanged.
- Add 5 numericListFormat tests and update harness baseline (215 files / 1589 tests). Phone smoke verified Mercadona Edit list currency/separator rows and back with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/EntityNameField.tsx, ListlyApp/src/components/EntityForm.tsx, ListlyApp/tests/components/EntityNameField.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract EntityNameField for the shared entity form name label, character counter, error text, max length, fixed input metrics and moved top margin; EntityForm keeps kind/icon/color/field slots, timestamps, actions, scroll container and hook wiring unchanged.
- Add 5 EntityNameField tests and update harness baseline (216 files / 1594 tests). Phone smoke verified Mercadona Edit list name field/counter and back with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/entityFormState.ts, ListlyApp/src/hooks/useEntityForm.ts, ListlyApp/tests/utils/entityFormState.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add resolveEntityFormState for trimmed name, base-vs-duplicate error, submit gating and touched error visibility; useEntityForm keeps debounced duplicate checks, handlers, submit lifecycle and API unchanged.
- Add 5 entityFormState tests and update harness baseline (217 files / 1599 tests). Phone smoke verified Mercadona Edit list name field/counter and back with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/EntityAppearanceFields.tsx, ListlyApp/src/components/EntityForm.tsx, ListlyApp/tests/components/EntityAppearanceFields.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract EntityAppearanceFields for entity form icon grid, color grid and custom color picker; EntityForm keeps name field, kind/field slots, timestamps, actions and scroll shell unchanged.
- Add 5 EntityAppearanceFields tests and update harness baseline (218 files / 1604 tests). Phone smoke verified Mercadona Edit list icon/color sections and back with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/pinSelection.ts, ListlyApp/src/hooks/useListsSelection.ts, ListlyApp/tests/utils/pinSelection.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add resolvePinSelectionState for selection presence, all-pinned detection, next pin target and pin/unpin error scope; useListsSelection keeps filtered selection memoization, repository writes, refresh behavior and API unchanged.
- Add 5 pinSelection tests and update harness baseline (219 files / 1609 tests). Phone smoke verified Home selection action bar Pin action and exit with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/DetailTitleRow.tsx, ListlyApp/src/components/DetailHeader.tsx, ListlyApp/tests/components/DetailTitleRow.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract DetailTitleRow for the list detail icon badge, two-line ellipsized name and edit action with moved styles; DetailHeader keeps header block, progress section and actions/feedback slot unchanged.
- Add 5 DetailTitleRow tests and update harness baseline (220 files / 1614 tests). Phone smoke verified Mercadona title, Edit list button and progress rows with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/collectionSearch.ts, ListlyApp/src/hooks/useListsViewData.ts, ListlyApp/tests/utils/collectionSearch.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add filterCollectionsByQuery in utils/collectionSearch.ts for trimmed case-insensitive collection filtering; useListsViewData keeps list filtering, drag ordering, refresh behavior and API unchanged.
- Add 5 collectionSearch tests and update harness baseline (221 files / 1619 tests). Phone smoke verified Home search filtering to Viajes with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/listsSelectable.ts, ListlyApp/src/hooks/useListsSelectable.ts, ListlyApp/tests/utils/listsSelectable.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add resolveListsSelectable for mode-filtered selectable list/collection IDs, selectable count and all-selected state; useListsSelectable is now a memoized wrapper with unchanged shape.
- Add 5 listsSelectable tests and update harness baseline (222 files / 1624 tests). Phone smoke verified Home select-all row and exit with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/CalculatorKeypad.tsx, ListlyApp/src/components/CalculatorModal.tsx, ListlyApp/tests/components/CalculatorKeypad.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract CalculatorKeypad for the keypad grid, blank cells, key colors/labels/disabled rule and moved styles; CalculatorModal keeps shell, display, accept/cancel footer and hook wiring unchanged.
- Add 5 CalculatorKeypad tests and update harness baseline (223 files / 1629 tests). Phone smoke verified Tomates edit-item calculator open/cancel and modal cancel with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/calculatorInput.ts, ListlyApp/src/hooks/useCalculatorInput.ts, ListlyApp/tests/utils/calculatorInput.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add applyCalculatorKey in utils/calculatorInput.ts for clear/backspace/equals transitions, operator replacement/leading-minus rules, decimal-once-per-operand and post-evaluation start-new behavior; useCalculatorInput keeps reset/live result/API unchanged.
- Add 5 calculatorInput tests and update harness baseline (224 files / 1634 tests). Phone smoke verified Tomates edit-item calculator key entry/result and cancel with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/CalculatorDisplay.tsx, ListlyApp/src/components/CalculatorModal.tsx, ListlyApp/tests/components/CalculatorDisplay.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract CalculatorDisplay for expression/result display, separator formatting, error label and moved display styles; CalculatorModal keeps shell, header, keypad, footer and hook wiring unchanged.
- Add 5 CalculatorDisplay tests and update harness baseline (225 files / 1639 tests). Phone smoke verified Tomates edit-item calculator display and cancel with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/DetailActionsSlot.tsx, ListlyApp/src/components/DetailHeader.tsx, ListlyApp/tests/components/DetailActionsSlot.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract DetailActionsSlot for the trailing actions row and reserved feedback slot with moved styles; DetailHeader keeps title/progress sections and trailing/feedback props unchanged.
- Add 5 DetailActionsSlot tests and update harness baseline (226 files / 1644 tests). Phone smoke verified Mercadona header actions row and unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/settings/OptionalFieldsCard.tsx, ListlyApp/src/screens/settings/PersonalizationScreen.tsx, ListlyApp/tests/components/settings/OptionalFieldsCard.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract OptionalFieldsCard from PersonalizationScreen into components/settings with title/subtitle card styling and Notes/Photos checkbox rows; screen keeps layout options, headings, flag toggles and config updates unchanged.
- Add 5 OptionalFieldsCard tests and update harness baseline (227 files / 1649 tests). Phone smoke verified Settings Personalization optional-fields card with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/optionFilter.ts, ListlyApp/src/components/settings/OptionPickerModal.tsx, ListlyApp/tests/utils/optionFilter.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add filterOptionsByQuery in utils/optionFilter.ts for enabled/trimmed case-insensitive option label filtering; OptionPickerModal keeps reset, search field, radio selection, footer and visibility behavior unchanged.
- Add 5 optionFilter tests and update harness baseline (228 files / 1654 tests). Phone smoke verified Settings Regional Currency picker search filtering to Euro with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/ListsViewHeader.tsx, ListlyApp/src/components/ListsView.tsx, ListlyApp/tests/components/ListsViewHeader.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ListsViewHeader for optional header, search bar and select-all row with moved wrapper style; ListsView keeps data hooks, loading state, ListsSections, ListsActions and props unchanged.
- Add 5 ListsViewHeader tests and update harness baseline (229 files / 1659 tests). Phone smoke verified Home search bar and select-all row with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/confirmText.ts, ListlyApp/src/components/settings/ConfirmWithTextModal.tsx, ListlyApp/tests/utils/confirmText.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add matchesConfirmationText in utils/confirmText.ts for trimmed exact case-sensitive confirmation matching; ConfirmWithTextModal keeps reset, busy handling, footer wiring and styles unchanged.
- Add 5 confirmText tests and update harness baseline (230 files / 1664 tests). Phone smoke verified typed DELETE confirmation modal and cancel with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/listsViewScope.ts, ListlyApp/src/hooks/useListsViewData.ts, ListlyApp/tests/utils/listsViewScope.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add resolveListsViewScope in utils/listsViewScope.ts for collection/home/collections/lists scope selection; useListsViewData keeps filtering, drag ordering, refresh behavior and API unchanged.
- Add 5 listsViewScope tests and update harness baseline (231 files / 1669 tests). Phone smoke verified Home/Collections/Lists views with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/itemDraftSeed.ts, ListlyApp/src/hooks/useItemDraft.ts, ListlyApp/tests/utils/itemDraftSeed.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add resolveItemDraftSeed in utils/itemDraftSeed.ts for single-line seed name, note/photos/quantity passthrough and null/positive/zero minor amount text; useItemDraft keeps state, photo handlers, reset/validation and API unchanged.
- Add 5 itemDraftSeed tests and update harness baseline (232 files / 1674 tests). Phone smoke verified Tomates edit-item draft seed fields and cancel with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/ListDetailBottomBar.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/components/ListDetailBottomBar.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ListDetailBottomBar for the add-item/selection action bar switch; ListDetailScreen passes grouped add/selection props and keeps header/search/list/modals/keyboard wiring unchanged.
- Add 5 ListDetailBottomBar tests and update harness baseline (233 files / 1679 tests). Phone smoke verified Mercadona add bar, select-mode action bar and restore with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/itemSortLabel.ts, ListlyApp/src/hooks/useItemSort.tsx, ListlyApp/tests/utils/itemSortLabel.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add sortModeLabelFor and sortLabelFor in utils/itemSortLabel.ts for manual/name/created mode labels and direction-aware accessible sort label; useItemSort keeps sort state, display sorting, options/icons and modal visibility unchanged.
- Add 5 itemSortLabel tests and update harness baseline (234 files / 1684 tests). Phone smoke verified Mercadona sort label and sort picker dismiss with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/ListDetailSelectAllRow.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/components/ListDetailSelectAllRow.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ListDetailSelectAllRow for the list-detail select-all row and labels, computing all-selected with allInSet; ListDetailScreen keeps selection state, item list, header, bottom bar and modals unchanged.
- Add 5 ListDetailSelectAllRow tests and update harness baseline (235 files / 1689 tests). Phone smoke verified Mercadona select-all row and exit with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/ListDetailSearchBar.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/components/ListDetailSearchBar.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ListDetailSearchBar for the conditional list-detail search wrapper and localized SearchBar; ListDetailScreen keeps search state, filtering, header/list/bottom bar and modals unchanged.
- Add 5 ListDetailSearchBar tests and update harness baseline (236 files / 1694 tests). Phone smoke verified Mercadona search open/close with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/ListDetailStickyHeader.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/components/ListDetailStickyHeader.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ListDetailStickyHeader for the header surface card and conditional BatchToolbar; ListDetailScreen keeps header construction, search, select-all, item list, bottom bar, modals and hooks unchanged.
- Add 5 ListDetailStickyHeader tests and update harness baseline (237 files / 1699 tests). Phone smoke verified Mercadona header and batch toolbar with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/photoDeleteTargets.ts, ListlyApp/src/hooks/usePhotoDeleteFlow.ts, ListlyApp/tests/utils/photoDeleteTargets.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add resolvePhotoDeleteTargets in utils/photoDeleteTargets.ts for selected ref/missing URI targets and empty detection; usePhotoDeleteFlow keeps confirmation state, busy handling, repo calls, refresh/reload ordering and API unchanged.
- Add 5 photoDeleteTargets tests and update harness baseline (238 files / 1704 tests). Phone smoke verified Photos screen opens empty with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/ItemRowPreviews.tsx, ListlyApp/src/components/ItemRow.tsx, ListlyApp/tests/components/ItemRowPreviews.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ItemRowPreviews for the item row note preview and photo thumbnail strips with moved styles; ItemRow keeps checkbox/name/edit row, numeric details, viewers, memo export and remaining styles unchanged.
- Add 5 ItemRowPreviews tests and update harness baseline (239 files / 1709 tests). Phone smoke verified Mercadona item rows with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/copyFeedback.ts, ListlyApp/src/components/ListHeaderActions.tsx, ListlyApp/tests/utils/copyFeedback.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add resolveCopyFeedbackText in utils/copyFeedback.ts for notice precedence, to-list target label, all-notes/names labels and fallback; ListHeaderActions keeps visibility guard, live region, styles and copy action icon/color logic unchanged.
- Add 5 copyFeedback tests and update harness baseline (240 files / 1714 tests). Phone smoke verified Mercadona header copy/lock/more actions with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/photos/PhotoCell.tsx, ListlyApp/src/components/photos/PhotoItemCard.tsx, ListlyApp/tests/components/photos/PhotoCell.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract PhotoCell for the per-photo tile, missing/shared/select overlays, size text, shared owner caption and moved styles; PhotoItemCard keeps item header/meta, card layout, memo export and photo row unchanged.
- Add 5 PhotoCell tests and update harness baseline (241 files / 1719 tests). Phone smoke verified Photos screen opens empty with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/LockListFields.tsx, ListlyApp/src/components/LockListModal.tsx, ListlyApp/tests/components/LockListFields.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract LockListFields for the lock/change-passphrase modal inputs, invalid-field mapping, acknowledgement checkbox, error text and moved styles; LockListModal keeps shell/header/footer, blocked-by-photos message and useLockListForm wiring unchanged.
- Add 5 LockListFields tests and update harness baseline (242 files / 1724 tests). Phone smoke verified Mercadona Lock list fields and cancel with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/selectionReconcile.ts, ListlyApp/src/hooks/useSelectionSet.ts, ListlyApp/tests/utils/selectionReconcile.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add reconcileSelectedIds in utils/selectionReconcile.ts for dropping hidden selection keys while preserving set identity/order when unchanged; useSelectionSet keeps select-mode/toggle/select-all helpers and API unchanged.
- Add 5 selectionReconcile tests and update harness baseline (243 files / 1729 tests). Phone smoke verified Home select-all toggle and exit with unchanged data.

[2026-12-17] refactor | ListlyApp/src/utils/photoLibraryView.ts, ListlyApp/src/hooks/usePhotoLibraryView.ts, ListlyApp/tests/utils/photoLibraryView.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add buildPhotoLibraryView in utils/photoLibraryView.ts for summary counts, filtered cards/bands, visible refs/keys, library-wide missing URIs and standalone label; usePhotoLibraryView is a memoized wrapper with unchanged shape.
- Add 5 photoLibraryView tests and update harness baseline (244 files / 1734 tests). Phone smoke verified Photos screen opens empty with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/photos/PhotosScreenModals.tsx, ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/tests/components/photos/PhotosScreenModals.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract PhotosScreenModals for the delete/missing confirmation, owners sheet and photo viewer; PhotosScreen keeps hooks, loading/header/list/empty state, select-all and selection bar unchanged.
- Add 5 PhotosScreenModals tests and update harness baseline (245 files / 1739 tests). Phone smoke verified Photos screen opens empty with unchanged data.

[2026-12-17] refactor | ListlyApp/src/components/SelectionActionButton.tsx, ListlyApp/src/components/SelectionActionBar.tsx, ListlyApp/tests/components/SelectionActionButton.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract SelectionActionButton for the selection bar delete/pin/cancel buttons with shared button styles and disabled/color/callback handling; SelectionActionBar keeps layout/measurement, compact/stacked classes and exported helpers unchanged.
- Add 5 SelectionActionButton tests and update harness baseline (246 files / 1744 tests). Phone smoke verified Home select-all selection action bar buttons and exit with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/ListDetailPickerModals.tsx, ListlyApp/src/components/ListDetailListModals.tsx, ListlyApp/tests/components/ListDetailPickerModals.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ListDetailPickerModals for copy-to-list, move-to-collection and merge-target pickers plus exported picker state types; ListDetailListModals keeps actions menu, merge/delete confirmations, lock/info modals and re-exports types unchanged.
- Add 5 ListDetailPickerModals tests and update harness baseline (247 files / 1749 tests). Phone smoke verified Mercadona move picker options and cancel with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/ListDetailItemEditModal.tsx, ListlyApp/src/components/ListDetailItemModals.tsx, ListlyApp/tests/components/ListDetailItemEditModal.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ListDetailItemEditModal for the item edit form bridge with exact ItemFormModal prop mapping and re-exported EditState; ListDetailItemModals keeps selection/clear confirmations, sort picker and existing public types unchanged.
- Add 5 ListDetailItemEditModal tests and update harness baseline (248 files / 1754 tests). Phone smoke verified Mercadona Tomates edit modal opens with saved values and cancels with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/QuantityStepperButton.tsx, ListlyApp/src/components/QuantityStepper.tsx, ListlyApp/tests/components/QuantityStepperButton.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract QuantityStepperButton for the quantity stepper decrement/increment controls with shared 32/24px geometry, hit slop, disabled state and icon colors; QuantityStepper keeps the row/value input, typed-digit sanitization, focus/blur, clamping and labels unchanged.
- Add 5 QuantityStepperButton tests and update harness baseline (249 files / 1759 tests). Phone smoke verified compact quantity stepper in the Tomates edit modal, draft increment, and cancel with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/BatchActionButton.tsx, ListlyApp/src/components/BatchToolbar.tsx, ListlyApp/tests/components/BatchActionButton.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract BatchActionButton for the bulk-action pills with shared pill/bulk geometry, stacked layout, tone/disabled colors and accessibility wiring; BatchToolbar keeps the area wrapper, sort chip, buildBatchActions and labels unchanged.
- Add 5 BatchActionButton tests and update harness baseline (250 files / 1764 tests). Phone smoke verified the Mercadona batch toolbar and sort picker cancel with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/ListHeaderActionButton.tsx, ListlyApp/src/components/ListHeaderActions.tsx, ListlyApp/tests/components/ListHeaderActionButton.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ListHeaderActionButton for the header copy/lock/more icon buttons with shared 20px icon size, 4px padding, hit slop, color prop and accessibility wiring; ListHeaderActions keeps copy/lock/more logic, active copied state, feedback line and labels unchanged.
- Add 5 ListHeaderActionButton tests and update harness baseline (251 files / 1769 tests). Phone smoke verified the Mercadona header action buttons and More actions menu dismiss with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/EntityFormOutlineButton.tsx, ListlyApp/src/components/EntityFormActions.tsx, ListlyApp/tests/components/EntityFormOutlineButton.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract EntityFormOutlineButton for the outlined delete/secondary form actions with shared outlined geometry, tone colors, margin spacing, pressed state, semibold typography and accessibility wiring; EntityFormActions keeps the conditional mapping and filled submit button unchanged.
- Add 5 EntityFormOutlineButton tests and update harness baseline (252 files / 1774 tests). Phone smoke verified the Edit collection Delete collection and Save buttons and back navigation with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/ModalFooterButton.tsx, ListlyApp/src/components/ModalFooter.tsx, ListlyApp/tests/components/ModalFooterButton.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ModalFooterButton for the shared close/cancel/confirm footer buttons with neutral surface and filled confirm variants, disabled opacity, busy spinner, accessibility state and stacked full-width layout; ModalFooter keeps footer state mapping, outer row, danger action and actions-group wrapper unchanged.
- Add 5 ModalFooterButton tests and update harness baseline (253 files / 1779 tests). Phone smoke verified the Tomates edit modal Cancel and Save footer buttons and cancel with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/CollectionDeleteOption.tsx, ListlyApp/src/components/CollectionDeleteModal.tsx, ListlyApp/tests/components/CollectionDeleteOption.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract CollectionDeleteOption for the collection delete modal option rows with shared neutral surface, option row geometry, circular icon badge, tone colors, press styling and accessibility wiring; CollectionDeleteModal keeps the header/message, collection list rows, option stack and footer unchanged.
- Add 5 CollectionDeleteOption tests and update harness baseline (254 files / 1784 tests). Phone smoke verified the Delete collection option rows and Cancel returning with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/AddChooserOptionRow.tsx, ListlyApp/src/components/AddChooserModal.tsx, ListlyApp/tests/components/AddChooserOptionRow.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract AddChooserOptionRow for the add chooser option rows with shared option row geometry, primary icon circle, label/chevron styling, pressed state and accessibility wiring; AddChooserModal keeps the modal shell, header, stack, footer and add callbacks unchanged.
- Add 5 AddChooserOptionRow tests and update harness baseline (255 files / 1789 tests). Phone smoke verified the Home add chooser rows and Close returning with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/CalculatorKeyButton.tsx, ListlyApp/src/components/CalculatorKeypad.tsx, ListlyApp/tests/components/CalculatorKeyButton.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract CalculatorKeyButton for the calculator keypad buttons with existing key presentation/color mapping, disabled equals rules, pressed opacity, geometry, backspace icon and accessibility labels; CalculatorKeypad keeps the grid, row styles, blank-cell placeholders and props unchanged.
- Add 5 CalculatorKeyButton tests and update harness baseline (256 files / 1794 tests). Phone smoke verified the calculator modal keypad and cancel with unchanged data.

[2026-12-18] fix | ListlyApp/src/components/CalculatorModal.tsx, ListlyApp/tests/components/CalculatorModal.test.tsx, docs/harnesses.md, spec/features/039-calculator/1-spec.md, spec/constitution/3-roadmap.md
- Add MODAL_FOOTER_TOP_MARGIN (16 px) bottom clearance around the calculator keypad so the backspace and equals keys no longer touch the footer divider; modal header/display/keys/footer unchanged.
- Add CalculatorModal keypad spacing regression test, update harness baseline (256 files / 1795 tests) and calculator spec; phone check confirmed the gap above the divider with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/EntityPickerOptionRow.tsx, ListlyApp/src/components/EntityPickerModal.tsx, ListlyApp/tests/components/EntityPickerOptionRow.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract EntityPickerOptionRow for the entity picker badge + name rows with navigating chevron and selecting checkmark/tint modes, 36px entity icon badge, contrast ink and accessibility wiring; EntityPickerModal keeps pick/close, exclusion filtering, empty state, standalone row and footer unchanged and re-exports EntityOption.
- Add 5 EntityPickerOptionRow tests and update harness baseline (257 files / 1800 tests). Phone smoke verified the Move to collection picker rows and Cancel returning with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/settings/SelectorInlineOption.tsx, ListlyApp/src/components/settings/SelectorInline.tsx, ListlyApp/tests/components/SelectorInlineOption.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract SelectorInlineOption for the inline selector option buttons with shared option geometry, selected/unselected border/text/background colors, optional 20px icon wrapper, stacked full-width layout and accessibility wiring; SelectorInline keeps the generic Option type, row layout and selection callback unchanged.
- Add 5 SelectorInlineOption tests and update harness baseline (258 files / 1805 tests). Phone smoke verified the Edit list Standard/Numeric selector options and back navigation with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/LockPassphraseField.tsx, ListlyApp/src/components/LockListFields.tsx, ListlyApp/tests/components/LockPassphraseField.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract LockPassphraseField for the secure passphrase inputs with shared FormField wrapper, invalid border mapping, optional placeholder and secure input props; LockListFields keeps its mode conditional, error mapping, acknowledgement checkbox and callbacks unchanged.
- Add 5 LockPassphraseField tests and update harness baseline (259 files / 1810 tests). Phone smoke verified the Lock list modal passphrase fields and Cancel returning with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/NumericFormatTrigger.tsx, ListlyApp/src/components/NumericListFormatFields.tsx, ListlyApp/tests/components/NumericFormatTrigger.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract NumericFormatTrigger for the numeric list format picker triggers with shared field box geometry, surface colors, pressed state, single-line label, trailing chevron and accessibility label; NumericListFormatFields keeps its FormFields, option builders, pickers and callbacks unchanged.
- Add 5 NumericFormatTrigger tests and update harness baseline (260 files / 1815 tests). Phone smoke verified the Edit list Currency/Decimal separator triggers and picker cancel with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/AddItemSubmitButton.tsx, ListlyApp/src/components/AddItemInputRow.tsx, ListlyApp/tests/components/AddItemSubmitButton.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract AddItemSubmitButton for the inline add-item submit button with shared filled-button geometry, primary fill, passed height, plus icon/label styles, pressed/disabled feedback and accessibility wiring; AddItemInputRow keeps the name input, details toggle, row layout and callbacks unchanged.
- Add 5 AddItemSubmitButton tests and update harness baseline (261 files / 1820 tests). Phone smoke verified the Mercadona add bar Add button and Toggle details control with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/AddItemDetailsToggle.tsx, ListlyApp/src/components/AddItemInputRow.tsx, ListlyApp/tests/components/AddItemDetailsToggle.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract AddItemDetailsToggle for the inline add-item details toggle with shared surface/border geometry, passed height, rotating chevron, secondary icon color and accessibility label; AddItemInputRow keeps the name field, Add submit button, layout and callbacks unchanged.
- Add 5 AddItemDetailsToggle tests and update harness baseline (262 files / 1825 tests). Phone smoke verified the Mercadona details toggle expand/collapse with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/ItemRowEditButton.tsx, ListlyApp/src/components/ItemRow.tsx, ListlyApp/tests/components/ItemRowEditButton.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ItemRowEditButton for the circular item-row edit button with shared 30px geometry, selected primary tint, primary edit icon, hit slop, pressed opacity and accessibility label; ItemRow keeps checkbox/status icon, name, numeric details, previews, viewers, row styles and select-mode behavior unchanged.
- Add 5 ItemRowEditButton tests and update harness baseline (263 files / 1830 tests). Phone smoke verified the Tomates edit icon modal and cancel with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/ItemRowCheckSlot.tsx, ListlyApp/src/components/ItemRow.tsx, ListlyApp/tests/components/ItemRowCheckSlot.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ItemRowCheckSlot for the leading item-row selection/completion slot with shared select-mode checkbox choice, checked/unchecked completion icon, colors, xl icon size and right margin; ItemRow keeps row press/selection styling, name, edit button, details, previews, viewers and select-mode behavior unchanged.
- Add 5 ItemRowCheckSlot tests and update harness baseline (264 files / 1835 tests). Phone smoke verified list detail rows and select mode enter/exit with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/ModalFooterDangerAction.tsx, ListlyApp/src/components/ModalFooter.tsx, ListlyApp/tests/components/ModalFooterDangerAction.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ModalFooterDangerAction for the icon-only destructive footer trigger with shared 46px/min-tap geometry, red border/icon, medium icon, stacked full width, disabled opacity and accessibility state; ModalFooter keeps close/cancel/confirm buttons, state mapping, row/actions group and border-top unchanged.
- Add 5 ModalFooterDangerAction tests and update harness baseline (265 files / 1840 tests). Phone smoke verified the Tomates edit modal Delete danger action and cancel with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/ListDetailListConfirmModals.tsx, ListlyApp/src/components/ListDetailListModals.tsx, ListlyApp/tests/components/ListDetailListConfirmModals.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ListDetailListConfirmModals for the merge-target and delete-list confirmations with exact merge message/icon/warning tone/busy disabled mapping and delete labels/callbacks; ListDetailListModals keeps pickers, actions menu, lock/info modals and re-exports MergeConfirmState.
- Add 5 ListDetailListConfirmModals tests and update harness baseline (266 files / 1845 tests). Phone smoke verified the Delete list confirmation and Cancel with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/ListDetailLockModals.tsx, ListlyApp/src/components/ListDetailListModals.tsx, ListlyApp/tests/components/ListDetailLockModals.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ListDetailLockModals for the lock/change-passphrase and vault-unsupported info modals with exact visible/hasPhotos/mode mapping and localized info labels/icon; ListDetailListModals keeps pickers, actions menu, confirmations and re-exports LockState.
- Add 5 ListDetailLockModals tests and update harness baseline (267 files / 1850 tests). Phone smoke verified the Lock list modal and Cancel with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/settings/OptionPickerOptionRow.tsx, ListlyApp/src/components/settings/OptionPickerModal.tsx, ListlyApp/tests/components/OptionPickerOptionRow.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract OptionPickerOptionRow for the shared option picker rows with selected/unselected radio icons and colors, optional leading icon wrapper, label, accessibility wiring and press callback; OptionPickerModal keeps search, filtering, temp selection, footer and confirm/cancel behavior unchanged.
- Add 5 OptionPickerOptionRow tests and update harness baseline (268 files / 1855 tests). Phone smoke verified the Edit list Currency picker option rows and cancel with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/PhotoSectionAddTile.tsx, ListlyApp/src/components/PhotoSection.tsx, ListlyApp/tests/components/PhotoSectionAddTile.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract PhotoSectionAddTile for the dashed add-photo tile with shared rounded tile geometry, passed dimensions/colors, dashed border, pressed feedback, secondary icon and accessibility label; PhotoSection keeps photo thumbnails, remove badges, source/confirm modals and metrics unchanged.
- Add 5 PhotoSectionAddTile tests and update harness baseline (269 files / 1860 tests). Phone smoke verified the Add photo tile and photo source modal cancel with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/PickerRow.tsx, ListlyApp/src/components/PickerModal.tsx, ListlyApp/tests/components/PickerRow.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract PickerRow and pickerStyles into their own module with selected primary label/tint, destructive red label, optional description/leading/trailing slots, themed bottom border and pressed opacity; PickerModal keeps modal shell/header/scroll body and re-exports PickerRow/pickerStyles.
- Add 5 PickerRow tests and update harness baseline (270 files / 1865 tests). Phone smoke verified the Move to collection picker rows and Cancel with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/settings/SettingsPickerTrigger.tsx, ListlyApp/src/components/settings/SettingsPickerRow.tsx, ListlyApp/tests/components/SettingsPickerTrigger.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract SettingsPickerTrigger for the settings picker value/chevron trigger with shared FIELD_BOX geometry, space-between alignment, medium value text, small secondary chevron-down, pressed opacity and accessibility label; SettingsPickerRow keeps wrapper/label and props unchanged.
- Add 5 SettingsPickerTrigger tests and update harness baseline (271 files / 1870 tests). Phone smoke verified the Settings Regional triggers and Currency picker cancel with unchanged settings.

[2026-12-18] refactor | ListlyApp/src/components/ColorSwatchButton.tsx, ListlyApp/src/components/ColorGrid.tsx, ListlyApp/tests/components/ColorSwatchButton.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ColorSwatchButton for the quick/custom color circles with shared 36px circle geometry, transparent base border, selected theme border/checkmark with contrast ink, accessibility selected state and press callback; ColorGrid keeps label lookup, row layout and More colors trigger unchanged.
- Add 5 ColorSwatchButton tests and update harness baseline (272 files / 1875 tests). Phone smoke verified the Edit list color swatches and back navigation with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/EntityTimestampRow.tsx, ListlyApp/src/components/EntityTimestamps.tsx, ListlyApp/tests/components/EntityTimestampRow.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract EntityTimestampRow for the timestamp icon/text rows with centered row layout, decorative meta icon accessibility/size/color, flexible medium timestamp text and testID forwarding; EntityTimestamps keeps timestamp formatting, month-case handling, Updated visibility and wrap/compact spacing unchanged.
- Add 5 EntityTimestampRow tests and update harness baseline (273 files / 1880 tests). Phone smoke verified the Tomates edit modal Created/Updated timestamp rows and cancel with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/EntityFormSubmitButton.tsx, ListlyApp/src/components/EntityFormActions.tsx, ListlyApp/tests/components/EntityFormSubmitButton.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract EntityFormSubmitButton for the filled form submit button with shared submit geometry, primary background/background label, pressed/disabled feedback, async submit wiring and disabled accessibility state; EntityFormActions now composes only the outline buttons and submit button.
- Add 5 EntityFormSubmitButton tests and update harness baseline (274 files / 1885 tests). Phone smoke verified the Edit list Save button and back navigation with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/DetailEditButton.tsx, ListlyApp/src/components/DetailTitleRow.tsx, ListlyApp/tests/components/DetailEditButton.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract DetailEditButton for the header edit button with shared 6px padding, hit slop, medium theme-colored edit icon, accessibility label and press callback; DetailTitleRow keeps entity badge, two-line title and row styles unchanged.
- Add 5 DetailEditButton tests and update harness baseline (275 files / 1890 tests). Phone smoke verified the Edit list header icon and back navigation with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/PhotoSourceOption.tsx, ListlyApp/src/components/PhotoSourceModal.tsx, ListlyApp/tests/components/PhotoSourceOption.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract PhotoSourceOption for the camera/gallery option rows with shared modal option geometry, surface background, primary xl icon, medium themed label, pressed feedback and accessibility label; PhotoSourceModal keeps modal shell/header/footer and native camera gating unchanged.
- Add 5 PhotoSourceOption tests and update harness baseline (276 files / 1895 tests). Phone smoke verified the Add photo source modal options and cancel with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/ListActionRow.tsx, ListlyApp/src/components/ListActionsModal.tsx, ListlyApp/tests/components/ListActionRow.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ListActionRow for the list actions menu rows with shared picker row layout, tinted circular icon badge, description, destructive label color, accessibility label and press callback; ListActionsModal keeps action ordering, visibility gates and choose/close wiring unchanged.
- Add 5 ListActionRow tests and update harness baseline (277 files / 1900 tests). Phone smoke verified the More actions menu rows and Back dismissal with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/ListDetailItemConfirmModals.tsx, ListlyApp/src/components/ListDetailItemModals.tsx, ListlyApp/tests/components/ListDetailItemConfirmModals.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ListDetailItemConfirmModals for the selection-delete and clear-completed confirmations with exact count/done titles, messages, destructive styling and callbacks; ListDetailItemModals keeps edit modal, sort picker and re-exports ConfirmState.
- Add 5 ListDetailItemConfirmModals tests and update harness baseline (278 files / 1905 tests). Phone smoke verified the selection delete confirmation and cancel with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/ItemFormTotalField.tsx, ListlyApp/src/components/ItemFormNumericFields.tsx, ListlyApp/tests/components/ItemFormTotalField.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ItemFormTotalField for the line-total field with shared FormField wrapper, fixed-width vs wide stretch layout, line-total slot width calculation, currency/format forwarding and bold total styling; ItemFormNumericFields keeps amount/quantity fields, layout branches and callbacks unchanged.
- Add 5 ItemFormTotalField tests and update harness baseline (279 files / 1910 tests). Phone smoke verified the Tomates edit modal Total field and unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/ItemFormAmountField.tsx, ListlyApp/src/components/ItemFormNumericFields.tsx, ListlyApp/tests/components/ItemFormAmountField.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ItemFormAmountField for the amount field with shared FormField label/inline calculator trigger, amount input surface/geometry/callbacks and inline vs stacked field wrapper styling; ItemFormNumericFields keeps quantity and total fields, layout branches and props unchanged.
- Add 5 ItemFormAmountField tests and update harness baseline (280 files / 1915 tests). Phone smoke verified the Tomates edit modal Amount field and calculator trigger with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/ItemFormQuantityField.tsx, ListlyApp/src/components/ItemFormNumericFields.tsx, ListlyApp/tests/components/ItemFormQuantityField.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ItemFormQuantityField for the quantity field with shared FormField label and compact quantity stepper/change forwarding; ItemFormNumericFields is now a thin layout composing the Amount, Quantity and Total field components.
- Add 5 ItemFormQuantityField tests and update harness baseline (281 files / 1920 tests). Phone smoke verified the Tomates edit modal Quantity stepper draft increment and cancel with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/AddItemAmountField.tsx, ListlyApp/src/components/AddItemNumericFields.tsx, ListlyApp/tests/components/AddItemAmountField.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract AddItemAmountField for the add-bar amount input plus calculator trigger with shared field surface, passed height, flex/min-width geometry, centered text alignment and callback forwarding; AddItemNumericFields keeps quantity, line total and inline/stacked layouts unchanged.
- Add 5 AddItemAmountField tests and update harness baseline (282 files / 1925 tests). Phone smoke verified the Mercadona add bar Amount/Open calculator and calculator cancel with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/AddItemLineTotal.tsx, ListlyApp/src/components/AddItemNumericFields.tsx, ListlyApp/tests/components/AddItemLineTotal.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract AddItemLineTotal for the add-bar line total with shared bold/max-width styling, stacked auto margin, control font size and currency/format forwarding; AddItemNumericFields keeps amount, quantity and inline/stacked rows unchanged.
- Add 5 AddItemLineTotal tests and update harness baseline (283 files / 1930 tests). Phone smoke verified the Mercadona add bar numeric fields and bold Total with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/EntityTileCardContent.tsx, ListlyApp/src/components/EntityTile.tsx, ListlyApp/tests/components/EntityTileCardContent.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract EntityTileCardContent for the card-layout tile body with badge cluster, entity badge, name typography, optional collection pill, progress node and TileEntity re-export; EntityTile keeps shell/styles, accent stripe, row layout, progress/accessibility actions and props unchanged.
- Add 5 EntityTileCardContent tests and update harness baseline (284 files / 1935 tests). Phone smoke verified Home collection/list tiles and progress counts with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/EntityTileRowContent.tsx, ListlyApp/src/components/EntityTile.tsx, ListlyApp/tests/components/EntityTileRowContent.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract EntityTileRowContent for the row-layout tile body with selection checkbox, badge wrap, name/collection column, badge cluster, progress slot width and row styles; EntityTile keeps shell/styles, accent stripes, card content, progress/accessibility actions and props unchanged.
- Add 5 EntityTileRowContent tests and update harness baseline (285 files / 1940 tests). Phone smoke verified Home collection/list row tiles and progress counts with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/settings/ConfirmTextField.tsx, ListlyApp/src/components/settings/ConfirmWithTextModal.tsx, ListlyApp/tests/components/ConfirmTextField.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ConfirmTextField for the typed confirmation hint/input block with shared field spacing, centered medium hint, field-surface input geometry, uppercase confirmation formatting, editable state and change forwarding; ConfirmWithTextModal keeps reset-on-visible, text matching and ConfirmModal state/callbacks unchanged.
- Add 5 ConfirmTextField tests and update harness baseline (286 files / 1945 tests). Phone smoke verified the Factory reset typed confirmation field and cancel with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/ItemRowTitle.tsx, ListlyApp/src/components/ItemRow.tsx, ListlyApp/tests/components/ItemRowTitle.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ItemRowTitle for the item-row top line with shared two-line title typography, done-state secondary color, select-mode edit-button hiding and edit callback; ItemRow keeps row shell, check slot, numeric details, previews, viewers and toggle/select behavior unchanged.
- Add 5 ItemRowTitle tests and update harness baseline (287 files / 1950 tests). Phone smoke verified the Mercadona detail item title/edit icon opening the edit modal and returning unchanged.

[2026-12-18] refactor | ListlyApp/src/components/TileProgress.tsx, ListlyApp/src/components/TileParts.tsx, ListlyApp/src/components/Tile.tsx, ListlyApp/tests/components/TileProgress.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract TileProgress into its own module with shared localized progress label, secondary medium typography, right/stretch alignment/tabular numerals and hidden NBSP/opacity/accessibility behavior; TileParts and Tile re-export the component so existing tile imports stay unchanged.
- Add 5 TileProgress tests and update harness baseline (288 files / 1955 tests). Phone smoke verified Home tile progress counts with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/TileCollection.tsx, ListlyApp/src/components/TileParts.tsx, ListlyApp/tests/components/TileCollection.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract TileCollection into its own module with shared collection pill, icon/name contrast ink, hidden reserved line with NBSP and TileCollectionProps; TileParts re-exports the component so existing tile imports stay unchanged.
- Add 5 TileCollection tests and update harness baseline (289 files / 1960 tests). Phone smoke verified Home collection/list tiles with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/TileBadge.tsx, ListlyApp/src/components/TileParts.tsx, ListlyApp/tests/components/TileBadge.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract TileBadge into its own module with shared entity icon badge size/contrast ink and locked overlay surface/border/icon/accessibility; TileParts re-exports the component so existing tile imports stay unchanged.
- Add 5 TileBadge tests and update harness baseline (290 files / 1965 tests). Phone smoke verified Home collection/list tiles and badges with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/TileBadgeCluster.tsx, ListlyApp/src/components/TileParts.tsx, ListlyApp/tests/components/TileBadgeCluster.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract TileBadgeCluster and its private pin slot into their own module with shared pin/numeric/type slots, selection chip behavior and TileBadgeClusterProps; TileParts re-exports the component so existing tile imports stay unchanged.
- Add 5 TileBadgeCluster tests and update harness baseline (291 files / 1970 tests). Phone smoke verified Home collection/list tiles with badges and progress counts intact.

[2026-12-18] refactor | ListlyApp/src/components/TileName.tsx, ListlyApp/src/components/TileParts.tsx, ListlyApp/tests/components/TileName.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract TileName and its two-line reserved-height constants into their own module with shared TileNameProps, line-height rounding and name/row styles; TileParts re-exports the component so existing tile imports stay unchanged.
- Add 5 TileName tests and update harness baseline (292 files / 1975 tests). Phone smoke verified Home collection/list tile names and progress counts intact.

[2026-12-18] refactor | ListlyApp/src/components/TileParts.tsx, ListlyApp/src/components/Tile.tsx, ListlyApp/tests/components/Tile.test.tsx, spec/constitution/3-roadmap.md
- Remove the empty TileParts re-export barrel after the per-component extractions; Tile.tsx re-exports each tile component and prop type directly from its own module with the ./Tile API unchanged, and Tile.test.tsx imports from ./Tile.
- No behavior or test-count change (292 files / 1975 tests); phone smoke verified Home tile names, badges and progress counts intact.

[2026-12-18] refactor | ListlyApp/src/components/ListSectionTile.tsx, ListlyApp/src/components/ListsSectionTiles.tsx, ListlyApp/tests/components/ListSectionTile.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ListSectionTile into its own module with shared entity mapping for list tiles, card/row layout switch, collection-line reservation, select/lock/pin-hint forwarding and move actions; ListsSectionTiles re-exports the component so existing imports stay unchanged.
- Add 5 ListSectionTile tests and update harness baseline (293 files / 1980 tests). Phone smoke verified Home tiles and opening the Deuda list detail with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/CollectionSectionTile.tsx, ListlyApp/src/components/ListsSectionTiles.tsx, ListlyApp/tests/components/CollectionSectionTile.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract CollectionSectionTile into its own module with shared collection entity mapping, card/row layout switch, Sortable.BaseZone activation distance, zone callback forwarding, selection/drop-target states and move actions; ListsSectionTiles re-exports both section tile components so existing imports stay unchanged.
- Add 5 CollectionSectionTile tests and update harness baseline (294 files / 1985 tests). Phone smoke verified Home tiles and opening the Compras collection detail with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/ListsSectionTiles.tsx, ListlyApp/src/components/ListsSections.tsx, spec/constitution/3-roadmap.md
- Remove the empty ListsSectionTiles re-export barrel after the section tile extractions; ListsSections.tsx imports ListSectionTile and CollectionSectionTile directly from their own modules with behavior unchanged.
- No behavior or test-count change (294 files / 1985 tests); phone smoke verified Home tiles and opening the Deuda list detail unchanged.

[2026-12-18] refactor | ListlyApp/src/components/CopyFeedback.tsx, ListlyApp/src/components/ListHeaderActions.tsx, ListlyApp/tests/components/CopyFeedback.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract CopyFeedback and CopyFeedbackProps into their own module with shared empty-state guard, copy-feedback text resolution, green semibold single-line live-region styling and scaled caption/line-height; ListHeaderActions re-exports the component so existing imports stay unchanged.
- Add 5 CopyFeedback tests and update harness baseline (295 files / 1990 tests). Phone smoke verified the Deuda list detail header copy/lock controls with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/CopyActions.tsx, ListlyApp/src/components/ListHeaderActions.tsx, ListlyApp/tests/components/CopyActions.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract CopyActions and CopyActionsProps into their own module with shared copy/lock/more button specs, locked/empty visibility rules, copied-state icon/color feedback and right-aligned group layout; ListHeaderActions re-exports both header action components so existing imports stay unchanged.
- Add 5 CopyActions tests and update harness baseline (296 files / 1995 tests). Phone smoke verified the Deuda list detail header copy/lock controls with unchanged data.

[2026-12-18] refactor | ListlyApp/src/components/ListHeaderActions.tsx, ListlyApp/src/components/ListDetailHeader.tsx, spec/constitution/3-roadmap.md
- Remove the empty ListHeaderActions re-export barrel after the copy action/feedback extractions; ListDetailHeader.tsx imports CopyActions and CopyFeedback directly from their own modules with behavior unchanged.
- No behavior or test-count change (296 files / 1995 tests); phone smoke verified the Deuda list detail header copy/lock/more controls unchanged.

[2026-12-19] refactor | ListlyApp/src/components/PhotoSectionTile.tsx, ListlyApp/src/components/PhotoSection.tsx, ListlyApp/tests/components/PhotoSectionTile.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the inline photo preview/remove tile from PhotoSection into PhotoSectionTile with shared image uri, tile size/background, remove-badge geometry/icon and remove callback; PhotoSection keeps the title, photo row, add tile, source picker and delete confirmation unchanged.
- Add 5 PhotoSectionTile tests and update harness baseline (297 files / 2000 tests). Phone smoke verified the Fotos section and add photo tile in the item edit modal with unchanged data.

[2026-12-19] refactor | ListlyApp/src/components/CollectionDeleteRow.tsx, ListlyApp/src/components/CollectionDeleteModal.tsx, ListlyApp/tests/components/CollectionDeleteRow.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the inline collection row from CollectionDeleteModal into CollectionDeleteRow with shared tinted surface, 28px entity icon badge/xs contrast glyph, semibold single-line name and row layout; CollectionDeleteModal keeps the scroll sizing, message, options and footer unchanged.
- Add 5 CollectionDeleteRow tests and update harness baseline (298 files / 2005 tests). Phone smoke verified the Compras/Viajes delete-many modal rows and cancelled with unchanged data.

[2026-12-19] refactor | ListlyApp/src/components/EntityPickerStandaloneRow.tsx, ListlyApp/src/components/EntityPickerModal.tsx, ListlyApp/tests/components/EntityPickerStandaloneRow.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the optional standalone collection row from EntityPickerModal into EntityPickerStandaloneRow with shared selected tint/checkmark, collection icon badge, theme colors and press callback; EntityPickerModal keeps the picker shell, option filtering, empty state and close-on-pick unchanged.
- Add 5 EntityPickerStandaloneRow tests and update harness baseline (299 files / 2010 tests). Phone smoke opened the move-to-collection picker from Deuda More actions and dismissed it with unchanged data.

[2026-12-19] refactor | ListlyApp/src/components/QuantityStepperValue.tsx, ListlyApp/src/components/QuantityStepper.tsx, ListlyApp/tests/components/QuantityStepperValue.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the quantity value TextInput into QuantityStepperValue with shared input configuration, ref forwarding, centered semibold tabular styling, theme color, scaled font/geometry and callback wiring; QuantityStepper keeps stepper state, clamping, typing sanitization, blur normalization and increment/decrement buttons unchanged.
- Add 5 QuantityStepperValue tests and update harness baseline (300 files / 2015 tests). Phone smoke verified the item edit Quantity value updated 0 -> 1 via Cantidad + and cancelled with unchanged data.

[2026-12-19] refactor | ListlyApp/src/components/VaultActionButton.tsx, ListlyApp/src/components/VaultUnlockView.tsx, ListlyApp/tests/components/VaultActionButton.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the unlock primary button and remove-lock link from VaultUnlockView into VaultActionButton with shared primary/link variants, icon/text sizes and weights, theme colors, disabled style/state guard, press callbacks and layout geometry; VaultUnlockView keeps passphrase state, validation, wrong-passphrase error and async run semantics unchanged.
- Add 5 VaultActionButton tests and update harness baseline (301 files / 2020 tests). Phone smoke verified Home and Deuda list detail opened normally; no locked list present on device, closed with unchanged data.

[2026-12-19] refactor | ListlyApp/src/components/DetailProgressCounterRow.tsx, ListlyApp/src/components/DetailProgressSection.tsx, ListlyApp/tests/components/DetailProgressCounterRow.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the repeated caption counter row from DetailProgressSection into DetailProgressCounterRow with shared left/right text, optional percentage, row layout, medium secondary caption typography, optional testID/accessibility label and scaled font size; DetailProgressSection keeps bars, contrast/track colors, value slot and conditionals unchanged.
- Add 5 DetailProgressCounterRow tests and update harness baseline (302 files / 2025 tests). Phone smoke verified the Deuda detail header progress counts and percentages with unchanged data.

[2026-12-19] refactor | ListlyApp/src/components/NumericFormatField.tsx, ListlyApp/src/components/NumericListFormatFields.tsx, ListlyApp/tests/components/NumericFormatField.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the repeated labeled FormField + NumericFormatTrigger composition from NumericListFormatFields into NumericFormatField with shared label/valueLabel/accessibilityLabel/onPress forwarding; NumericListFormatFields keeps option builders, picker state, OptionPickerModal instances and field spacing unchanged.
- Add 5 NumericFormatField tests and update harness baseline (303 files / 2030 tests). Phone smoke verified the Create list numeric kind showed the currency and decimal separator fields, then backed out with unchanged data.

[2026-12-19] refactor | ListlyApp/src/components/ListsFab.tsx, ListlyApp/src/components/ListsActions.tsx, ListlyApp/tests/components/ListsFab.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the mode-aware floating add button from ListsActions into ListsFab with shared Home chooser callback, Collections create-collection navigation, Collection-detail create-list navigation with collectionId, default create-list navigation and label selection; ListsActions keeps selection bar, add chooser and delete confirmation unchanged.
- Add 5 ListsFab tests and update harness baseline (304 files / 2035 tests). Phone smoke verified the Home add chooser and Compras FAB to Create list screen, backed out with unchanged data.

[2026-12-19] refactor | ListlyApp/src/components/ListsSelectionBar.tsx, ListlyApp/src/components/ListsActions.tsx, ListlyApp/tests/components/ListsSelectionBar.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the selection-mode bar wiring from ListsActions into ListsSelectionBar with shared count/Delete/Cancel labels, delete/exit accessibility labels, pin/unpin labels and icons, callbacks and SelectionActionBar props; ListsActions keeps the FAB branch, add chooser and delete confirmation unchanged.
- Add 5 ListsSelectionBar tests and update harness baseline (305 files / 2040 tests). Phone smoke verified Home select mode showed 1 seleccionado with Eliminar/Fijar/Cancelar and cancelling restored the grid with unchanged data.

[2026-12-19] refactor | ListlyApp/src/components/ListsActionsDialogs.tsx, ListlyApp/src/components/ListsActions.tsx, ListlyApp/tests/components/ListsActionsDialogs.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the add chooser and list delete confirmation wiring from ListsActions into ListsActionsDialogs with controlled chooser/delete visibility, close/add callbacks, selected count and confirm/cancel callbacks; ListsActions keeps the FAB/selection bar branch, chooser state and navigation callbacks unchanged.
- Add 5 ListsActionsDialogs tests and update harness baseline (306 files / 2045 tests). Phone smoke verified the Home add chooser close and Deuda list-delete confirmation cancel with unchanged data.

[2026-12-19] refactor | ListlyApp/src/components/ListsGridSection.tsx, ListlyApp/src/components/ListsSections.tsx, ListlyApp/tests/components/ListsGridSection.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the repeated section-title + sortable-grid block from ListsSections into generic ListsGridSection with shared optional title, optional grid, gridKey/data/renderItem/columns/gaps/sortEnabled forwarding, scrollRef and drag callbacks including optional active-item-dropped.
- Add 5 ListsGridSection tests and update harness baseline (307 files / 2050 tests). Phone smoke verified Home collections/lists and opening Compras with unchanged data.

[2026-12-19] refactor | ListlyApp/src/components/NumericFormatPicker.tsx, ListlyApp/src/components/NumericListFormatFields.tsx, ListlyApp/tests/components/NumericFormatPicker.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the shared currency/decimal-separator OptionPickerModal wrapper from NumericListFormatFields into generic NumericFormatPicker owning the localized cancel/select labels and optional searchable forwarding; NumericListFormatFields keeps option builders, picker state and format mapping unchanged.
- Add 5 NumericFormatPicker tests and update harness baseline (308 files / 2055 tests). Phone smoke verified the numeric Create list currency picker opened and cancelled with unchanged data.

[2026-12-19] refactor | ListlyApp/src/components/PhotoSectionRow.tsx, ListlyApp/src/components/PhotoSection.tsx, ListlyApp/tests/components/PhotoSectionRow.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the photo tile row (mapped PhotoSectionTile previews plus optional PhotoSectionAddTile) from PhotoSection into PhotoSectionRow with shared row gap, regular/compact metrics, background/border colors, labels, add/remove callbacks and add-at-limit guard; PhotoSection keeps the title, hook state, source picker and delete confirmation unchanged.
- Add 5 PhotoSectionRow tests and update harness baseline (309 files / 2060 tests). Phone smoke verified the item edit Fotos section with Añadir foto and cancelled with unchanged data.

[2026-12-19] refactor | ListlyApp/src/components/EntityPickerOptionList.tsx, ListlyApp/src/components/EntityPickerModal.tsx, ListlyApp/tests/components/EntityPickerOptionList.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the filtered option rows and empty-message branch from EntityPickerModal into EntityPickerOptionList with shared excluded-id filtering, selecting-mode selection/checkmark logic, default/overridden empty label, hide-empty behavior for standalone rows and pick callback; EntityPickerModal keeps the modal shell, standalone row, close-on-pick and exported EntityOption type unchanged.
- Add 5 EntityPickerOptionList tests and update harness baseline (310 files / 2065 tests). Phone smoke verified the Deuda move-to-collection picker rows and dismissed with unchanged data.

[2026-12-19] refactor | ListlyApp/src/components/PhotosSelectionBar.tsx, ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/tests/components/PhotosSelectionBar.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the Photos selection bar wiring from PhotosScreen into PhotosSelectionBar with shared count label, Delete/Cancel labels, delete accessibility label and callbacks; PhotosScreen keeps the select-all row, photo list, header/modals and selection hooks unchanged.
- Add 5 PhotosSelectionBar tests and update harness baseline (311 files / 2070 tests). Phone smoke verified the Fotos screen and select-mode 0 seleccionados bar with Eliminar/Cancelar and unchanged data.

[2026-12-19] refactor | ListlyApp/src/components/VaultUnlockFields.tsx, ListlyApp/src/components/VaultUnlockView.tsx, ListlyApp/tests/components/VaultUnlockFields.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the lock badge, unlock title/hint, passphrase input and wrong-passphrase error from VaultUnlockView into VaultUnlockFields with shared theme colors, text scaling, secure input props, field box/error border and error display; VaultUnlockView keeps passphrase/busy state, async run flow, wrapper layout and both action buttons unchanged.
- Add 5 VaultUnlockFields tests and update harness baseline (312 files / 2075 tests). Phone smoke verified Home and Deuda list detail opened normally; no locked list present, closed with unchanged data.

[2026-12-19] refactor | ListlyApp/src/components/PhotosSelectAllRow.tsx, ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/tests/components/PhotosSelectAllRow.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the Photos select-all row wiring from PhotosScreen into PhotosSelectAllRow with shared localized photo count, select-all/deselect-all labels, allSelected state and toggle callback; PhotosScreen keeps the visible-keys guard, FlatList, header/empty state, selection bar, modals and selection hooks unchanged.
- Add 5 PhotosSelectAllRow tests and update harness baseline (313 files / 2080 tests). Phone smoke verified the Fotos select-mode row showed Seleccionar todas las fotos with 1 foto and cancelled with unchanged data.

[2026-12-19] refactor | ListlyApp/src/components/ItemListEmpty.tsx, ListlyApp/src/components/ItemList.tsx, ListlyApp/tests/components/ItemListEmpty.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the empty/no-results EmptyState selection from ItemList into ItemListEmpty with shared search-icon no-results message, passed empty icon with item-empty message/hint and labels hook; ItemList keeps the scroll container, sortable grid, auto-scroll/drag/enter-exit settings and content padding unchanged.
- Add 5 ItemListEmpty tests and update harness baseline (314 files / 2085 tests). Phone smoke verified the Deuda no-results state (zzzz -> Sin resultados) and return to unchanged data.

[2026-12-19] refactor | ListlyApp/src/components/ItemListGrid.tsx, ListlyApp/src/components/ItemList.tsx, ListlyApp/tests/components/ItemListGrid.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the single-column Sortable.Grid configuration from ItemList into ItemListGrid with shared id string keys, renderer/columns/sort state/row gap, disabled enter/exit animations, scroll ref, vertical auto-scroll tuning and drag-end callback; ItemList keeps the scroll container, empty state, padding/select-mode styles and layout/scroll handlers unchanged.
- Add 5 ItemListGrid tests and update harness baseline (315 files / 2090 tests). Phone smoke verified the Deuda list detail items and edit controls with unchanged data.

[2026-12-19] test | ListlyApp/tests/components/QuantityStepper.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add 5 direct QuantityStepper component tests covering bounds-disabled controls, clamped increment/decrement callbacks, typed digit sanitization/truncation, external value sync with focus/blur normalization, and compact layout/field surface styling with callback swapping.
- Update harness baseline (316 files / 2095 tests). Phone smoke verified Quantity 0 -> 1 via Cantidad + in the Deuda item edit modal and cancelled with unchanged data.

[2026-12-19] test | ListlyApp/tests/components/ListDetailHeader.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add 5 direct ListDetailHeader tests covering title/badge/progress/edit rendering, copy/lock/more callbacks, keyboard-open hiding, value-progress and notice precedence, and rerender state/callback updates.
- Update harness baseline (317 files / 2100 tests). Phone smoke verified the Deuda detail header progress counts and controls with unchanged data.

[2026-12-19] test | ListlyApp/tests/components/EntityIconBadge.test.tsx, ListlyApp/tests/components/NumericBadge.test.tsx, ListlyApp/tests/components/SectionTitle.test.tsx, ListlyApp/tests/components/EmptyState.test.tsx, ListlyApp/tests/components/ListsEmptyState.test.tsx, ListlyApp/tests/components/SearchBar.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add batched 5-case test suites for EntityIconBadge, NumericBadge, SectionTitle, EmptyState, ListsEmptyState and SearchBar covering geometry/styles, theme and text-size scaling, accessibility labels, press/callback forwarding and rerender updates.
- Update harness baseline (323 files / 2130 tests) and tests/components inventory. Phone smoke verified Home tiles and the Deuda detail header/items with unchanged data.

[2026-12-19] refactor | ListlyApp/src/components/ListDetailBody.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/src/screens/listDetailStyles.ts, ListlyApp/tests/components/ListDetailBody.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the list-detail body JSX (search bar, sticky header/batch toolbar, select-all row, item list, bottom bar and body keyboard padding) from ListDetailScreen into ListDetailBody with grouped component props and local body/top-pad/header-surface styles; remove the unused screens/listDetailStyles.ts while ListDetailScreen keeps hooks, early states and modal/header builders unchanged.
- Add 5 ListDetailBody tests and update harness baseline (324 files / 2135 tests). Phone smoke verified the Deuda list detail body, toolbar, items and add bar with unchanged data.

[2026-12-19] refactor | ListlyApp/src/hooks/listDetailBodyProps.ts, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/hooks/listDetailBodyProps.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Add pure buildListDetailBodyProps helper to assemble ListDetailBody prop groups (search bar visibility/callbacks, sticky header/batch toolbar visibility and sort/bulk callbacks, select-all/item-list sort and keyboard-padding conditionals, bottom bar add-item mapping and selection labels/callbacks) from raw list-detail state; ListDetailScreen now calls the builder and spreads the result into ListDetailBody.
- Add 5 listDetailBodyProps tests and update harness baseline (325 files / 2140 tests). Phone smoke verified the Deuda list detail body, toolbar, items and add bar with unchanged data.

[2026-12-19] refactor | ListlyApp/src/hooks/useListDetailItemControls.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/hooks/useListDetailItemControls.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the item-facing hook orchestration from ListDetailScreen into useListDetailItemControls covering search state, select mode/header wiring, normalized names/filtering, drag/sort ordering, selectable ids, item scroll ref/handlers, clipboard copy/feedback, merge notice, editing, batch actions, numeric detection/progress, handleAdded, renderItem and noResults; ListDetailScreen keeps vault/actions/items/store/merge setup, early states and header/body/modal composition.
- Add 5 useListDetailItemControls tests and update harness baseline (326 files / 2145 tests). Phone smoke verified the Deuda list detail body, toolbar, items and add bar with unchanged data.

[2026-12-19] refactor | ListlyApp/src/hooks/useListsSectionTiles.tsx, ListlyApp/src/components/ListsSections.tsx, ListlyApp/tests/hooks/useListsSectionTiles.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ListsSections tile press routing, index maps, move-action builders and both sortable tile renderer callbacks into useListsSectionTiles while preserving navigation/selection routing, lists-mode collection lookup, pin-zone hints, index move actions and collection zone callbacks; ListsSections keeps layout/state resolution, frozen grid keys and grid/empty/remove-target composition.
- Add 5 useListsSectionTiles tests and update harness baseline (327 files / 2150 tests). Phone smoke verified Home tiles and the Compras collection list rows with unchanged data.

[2026-12-20] refactor | ListlyApp/src/components/ListsSectionsContent.tsx, ListlyApp/src/components/ListsSections.tsx, ListlyApp/tests/components/ListsSectionsContent.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the ListsSections scroll container, section grids, empty state and remove-from-collection target into ListsSectionsContent, owning localized section/remove labels, section icons, the shared scroll ref and scroll styles while ListsSections keeps layout/state resolution, frozen grid keys and grouped section/remove-target props.
- Add 5 ListsSectionsContent tests and update harness baseline (328 files / 2155 tests). Phone smoke verified Home section titles/tiles and the Compras collection list rows with unchanged data.

[2026-12-20] refactor | ListlyApp/src/components/ModalFooterActions.tsx, ListlyApp/src/components/ModalFooter.tsx, ListlyApp/tests/components/ModalFooterActions.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ModalFooter secondary/confirm button rendering and confirm color mapping into ModalFooterActions while ModalFooter keeps state resolution, stacked layout, danger trigger and action-group composition unchanged.
- Add 5 ModalFooterActions tests and update harness baseline (329 files / 2160 tests). Phone smoke verified the Home add chooser modal footer close button and unchanged Home data.

[2026-12-20] refactor | ListlyApp/src/components/photos/PhotoCellThumbnail.tsx, ListlyApp/src/components/photos/PhotoSharedCaption.tsx, ListlyApp/src/components/photos/PhotoCardShell.tsx, ListlyApp/src/components/photos/PhotoListGroup.tsx, ListlyApp/src/components/photos/PhotoCell.tsx, ListlyApp/src/components/photos/PhotoCollectionCard.tsx, ListlyApp/tests/components/photos/PhotoCellThumbnail.test.tsx, ListlyApp/tests/components/photos/PhotoSharedCaption.test.tsx, ListlyApp/tests/components/photos/PhotoCardShell.test.tsx, ListlyApp/tests/components/photos/PhotoListGroup.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract PhotoCell tile and shared-owner caption into PhotoCellThumbnail and PhotoSharedCaption, and PhotoCollectionCard card shell and list groups into PhotoCardShell and PhotoListGroup while preserving testIDs, styles, accessibility and press behavior.
- Add 4 photo card component test suites (20 cases) and update harness baseline (333 files / 2180 tests). Phone smoke verified the Photos screen collection card, list groups and photo cells with unchanged data.

[2026-12-20] refactor | ListlyApp/src/components/SortChip.tsx, ListlyApp/src/components/BatchToolbar.tsx, ListlyApp/tests/components/SortChip.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the BatchToolbar sort chip into SortChip, owning active fill/border, sort and direction icons, chevron and pill geometry while BatchToolbar keeps bulk-action mapping and row/stacked layout unchanged.
- Add 5 SortChip tests and update harness baseline (334 files / 2185 tests). Phone smoke verified the Deuda sort chip, bulk actions and sort picker cancel with unchanged data.

[2026-12-20] refactor | ListlyApp/src/hooks/useRowReveal.ts, ListlyApp/src/hooks/useItemScroll.ts, ListlyApp/tests/hooks/useRowReveal.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Split useItemScroll into useRowReveal (row registration, pending reveal id, frame/timer lifecycle, stable-row measurement loop and scrollTo) and useItemScroll (scroll metrics, bottom tracking, keyboard anchoring and event handlers), preserving reveal timing and the ItemListScrollRef re-export.
- Add 5 useRowReveal tests and update harness baseline (335 files / 2190 tests). Phone smoke verified Deuda item rows and scrolling with unchanged data.

[2026-12-20] refactor | ListlyApp/src/components/settings/OptionalFieldsGroup.tsx, ListlyApp/src/components/settings/SettingsLayoutRow.tsx, ListlyApp/src/screens/settings/PersonalizationScreen.tsx, ListlyApp/tests/components/settings/OptionalFieldsGroup.test.tsx, ListlyApp/tests/components/settings/SettingsLayoutRow.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract personalization settings pieces into OptionalFieldsGroup (display/edit OptionalFieldsCard pair owning flag toggles and labels) and SettingsLayoutRow (localized Grid/List selector wired to a layout config key), keeping PersonalizationScreen section structure, card wrapper and headings unchanged.
- Add 2 settings component test suites (10 cases) and update harness baseline (337 files / 2200 tests). Phone smoke verified the Personalization screen layout sections and optional-field cards with unchanged config.

[2026-12-20] refactor | ListlyApp/src/components/SelectionBarActions.tsx, ListlyApp/src/components/SelectionActionBar.tsx, ListlyApp/tests/components/SelectionBarActions.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the SelectionActionBar delete/pin/cancel button row into SelectionBarActions, owning action colors, disabled styling, button style rules, measure handlers and the selection-actions container while SelectionActionBar keeps bar/count layout, measurement hook and public props/export unchanged.
- Add 5 SelectionBarActions tests and update harness baseline (338 files / 2205 tests). Phone smoke verified the Home selection bar Eliminar/Fijar/Cancelar actions and cancel exit with unchanged data.

[2026-12-20] refactor | ListlyApp/src/hooks/useItemCache.ts, ListlyApp/src/context/AppContext.tsx, ListlyApp/tests/hooks/useItemCache.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the per-list item cache from AppContext into useItemCache, owning itemsByListId, the per-list fetch sequence guard, ensureListItems, clearListItemsCache and pruneLists; AppContext calls pruneLists from applyData and keeps data loading, refresh, dedupe effect and context value unchanged.
- Add 5 useItemCache tests and update harness baseline (339 files / 2210 tests). Phone smoke verified Deuda and Compras collection detail loading rows with unchanged data.

[2026-12-20] refactor | ListlyApp/src/hooks/useDragSessionHandlers.ts, ListlyApp/src/hooks/useDragSession.ts, ListlyApp/tests/hooks/useDragSessionHandlers.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Split useDragSession into reducer/state wiring plus useDragSessionHandlers (drag start/end/move/zone/remove handlers and persistence side effects), keeping stateRef/dispatchSync in useDragSession and preserving pin-aware drag-end, zone/remove moves, accessible moves and failure logging.
- Add 5 useDragSessionHandlers tests and update harness baseline (340 files / 2215 tests). Phone smoke verified Home tiles and Compras collection list rows with unchanged data.

[2026-12-20] refactor | ListlyApp/src/hooks/useVaultPersistence.ts, ListlyApp/src/hooks/useVaultSession.ts, ListlyApp/tests/hooks/useVaultPersistence.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Split useVaultSession into useVaultPersistence (unlocked/items/wrong-passphrase state, refs, serialized write queue, publish, persist, unlock, relock, removeLock, changePassphrase, mutate, readItems) and useVaultSession (item mutation wrappers and unchanged public return shape), preserving queue/session/rollback behavior.
- Add 5 useVaultPersistence tests and update harness baseline (341 files / 2220 tests). Phone smoke verified Deuda and Compras collection detail with unchanged data.

[2026-12-20] refactor | ListlyApp/src/hooks/useAmountInput.ts, ListlyApp/src/hooks/useItemDraft.ts, ListlyApp/tests/hooks/useAmountInput.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract amount state, sanitization, display formatting and focus/blur restoration from useItemDraft into useAmountInput (including applyAmount to reset interaction state on seed application), keeping useItemDraft name/note/photos/quantity/validation/seed/payload wiring and public return shape unchanged.
- Add 5 useAmountInput tests and update harness baseline (342 files / 2225 tests). Phone smoke verified Deuda list detail rows and toolbar with unchanged data.

[2026-12-20] refactor | ListlyApp/src/hooks/usePhotoPicker.ts, ListlyApp/src/hooks/useItemPhotos.ts, ListlyApp/tests/hooks/usePhotoPicker.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract camera/gallery permission, launch, save and error-recovery flow from useItemPhotos into usePhotoPicker, keeping photo state, baseline/created/removed refs, remove/finalize/discard/syncBaseline bookkeeping and public return shape in useItemPhotos unchanged.
- Add 5 usePhotoPicker tests and update harness baseline (343 files / 2230 tests). Phone smoke verified Deuda list detail rows and toolbar with unchanged data.

[2026-12-20] refactor | ListlyApp/src/hooks/useCollectionDeleteFlow.ts, ListlyApp/src/hooks/useListsSelectionActions.ts, ListlyApp/tests/hooks/useCollectionDeleteFlow.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract collection/combined delete modal state and persistence flow from useListsSelectionActions into useCollectionDeleteFlow (open/close/reset modals, delete ordering, failure cleanup, cascade combined delete), keeping collection selection/toggle/select-all state and public return shape unchanged.
- Add 5 useCollectionDeleteFlow tests and update harness baseline (344 files / 2235 tests). Phone smoke verified opening and cancelling the Home collection delete modal with unchanged data.

[2026-12-20] refactor | ListlyApp/src/hooks/useBackupImport.ts, ListlyApp/src/hooks/useDataActions.ts, ListlyApp/tests/hooks/useBackupImport.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract the backup import flow from useDataActions into useBackupImport (pending file state, picker/confirm handoff, import execution, cache clearing before refresh, success/failure alerts and busy/finally cleanup), keeping export, reset actions and confirm/typed-confirm modal wiring in useDataActions unchanged.
- Add 5 useBackupImport tests and update harness baseline (345 files / 2240 tests). Phone smoke verified the Ajustes -> Datos action rows with unchanged data.

[2026-12-20] refactor | ListlyApp/src/hooks/useListsSectionsLayout.ts, ListlyApp/src/components/ListsSections.tsx, ListlyApp/tests/hooks/useListsSectionsLayout.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ListsSections layout/state/prop assembly into useListsSectionsLayout (window columns and grid/list flags, resolveListsSectionState, frozen grid keys, useListsSectionTiles wiring, grouped collection/list section and remove-target props), leaving ListsSections as a thin wrapper around ListsSectionsContent with the same public props.
- Add 5 useListsSectionsLayout tests and update harness baseline (346 files / 2245 tests). Phone smoke verified Home tiles and Compras collection list rows with unchanged data.

[2026-12-20] refactor | ListlyApp/src/database/backupSchemas.ts, ListlyApp/src/database/backupFormat.ts, ListlyApp/tests/database/backupSchemas.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Split backupFormat into backupSchemas (format constants, snapshot/list/collection/item/photo Zod schemas and BackupSnapshot/ConfigRow types) and backupFormat (error codes/type, limits, importability assertions, parseBackup, serializeBackup), with compatibility re-exports keeping existing imports unchanged.
- Add 5 backupSchemas tests and update harness baseline (347 files / 2250 tests). Phone smoke verified the Ajustes -> Datos action rows with unchanged data.

[2026-12-20] refactor | ListlyApp/src/hooks/useListsView.ts, ListlyApp/src/components/ListsView.tsx, ListlyApp/tests/hooks/useListsView.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ListsView app data, drag, selection and selectable hook wiring plus focus refresh/blur drag-reset effects into useListsView, keeping ListsView public props/exports and presentational header/sections/actions composition unchanged.
- Add 5 useListsView tests and update harness baseline (348 files / 2255 tests). Phone smoke verified Home tiles and Compras collection list rows with unchanged data.

[2026-12-20] refactor | ListlyApp/src/hooks/usePhotosScreen.tsx, ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/tests/hooks/usePhotosScreen.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract PhotosScreen navigation/app/library/selection/search/interactions/view/delete-flow wiring, selection reconcile effect, useSelectSearchHeader call and card-render callback into usePhotosScreen, keeping the loading guard, header, select-all row, FlatList, selection bar and modals render unchanged.
- Add 5 usePhotosScreen tests and update harness baseline (349 files / 2260 tests). Phone smoke verified the Fotos Compras collection card, list groups and missing-photo labels with unchanged data.

[2026-12-20] refactor | ListlyApp/src/hooks/useListDetailScreen.tsx, ListlyApp/src/screens/ListDetailScreen.tsx, ListlyApp/tests/hooks/useListDetailScreen.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract ListDetailScreen route/app/vault/actions/items/store/merge/item-controls/lock-submit wiring, header JSX and body/modal prop assembly into useListDetailScreen with notFound/locked/loading/ready states, keeping the screen not-found, lock-gate, loading and body/modals render branches unchanged.
- Add 5 useListDetailScreen tests and update harness baseline (350 files / 2265 tests). Phone smoke verified the Deuda list detail header, progress and toolbar with unchanged data.

[2026-12-20] refactor | ListlyApp/src/hooks/useListDetailSearchSelection.ts, ListlyApp/src/hooks/useListDetailItemControls.tsx, ListlyApp/tests/hooks/useListDetailSearchSelection.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract search/selection wiring (useScreenSearch, useSelectMode, useSelectSearchHeader, existing-name normalization and query filtering) from useListDetailItemControls into useListDetailSearchSelection, keeping drag/sort/scroll/clipboard/edit/batch/progress/render wiring and public return shape unchanged.
- Add 5 useListDetailSearchSelection tests and update harness baseline (351 files / 2270 tests). Phone smoke verified the Deuda list detail header, progress and toolbar with unchanged data.

[2026-12-20] refactor | ListlyApp/src/utils/photoLibraryBuild.ts, ListlyApp/src/utils/photoLibrary.ts, ListlyApp/tests/utils/photoLibraryBuild.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Split the photo-library construction pipeline (dataUriBytes, itemTotals, photoEntry, owner collection, grouping, summary and buildPhotoLibrary) from utils/photoLibrary.ts into utils/photoLibraryBuild.ts, keeping public types and backupPercent in photoLibrary.ts and re-exporting the moved functions for existing imports.
- Add 5 photoLibraryBuild tests and update harness baseline (352 files / 2275 tests). Phone smoke verified the Fotos Compras collection card, list groups and missing-photo labels with unchanged data.

[2026-12-20] refactor | ListlyApp/src/utils/amountFormat.ts, ListlyApp/src/utils/numeric.ts, ListlyApp/tests/utils/amountFormat.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Split amount parsing/formatting helpers (AmountFormatOptions, list format resolution, separators, clampAmountMinor, sanitizeAmountText, parseAmountInput, formatMinor/formatAmount/formatAmountCode, toDisplayAmount, formatAmountInput, formatPercent2) from utils/numeric.ts into utils/amountFormat.ts, keeping clamps/line totals/sums/progress helpers in numeric.ts and re-exporting the moved API.
- Add 5 amountFormat tests and update harness baseline (353 files / 2280 tests). Phone smoke verified the Deuda formatted values and progress with unchanged data.

[2026-12-20] refactor | ListlyApp/src/hooks/useListDetailItemOrdering.ts, ListlyApp/src/hooks/useListDetailItemControls.tsx, ListlyApp/tests/hooks/useListDetailItemOrdering.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract drag/sort ordering, scroll ref/reveal handlers and progress wiring from useListDetailItemControls into useListDetailItemOrdering, keeping search/selection, clipboard, merge, editing, batch, handleAdded, renderItem and noResults with the same public return keys.
- Add 5 useListDetailItemOrdering tests and update harness baseline (354 files / 2285 tests). Phone smoke verified the Deuda list detail header, progress and toolbar with unchanged data.

[2026-12-20] refactor | ListlyApp/src/utils/photoStorage.ts, ListlyApp/src/utils/itemPhotos.ts, ListlyApp/tests/utils/photoStorage.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Split stored-file helpers (itemPhotoFileName, appPhotoUri, StoredPhotoFile, stored listing/read/write/exists, isAppPhotoUri, deleteItemPhotos) from utils/itemPhotos.ts into utils/photoStorage.ts, keeping parse/serialize and savePickedPhoto in itemPhotos.ts with compatibility re-exports.
- Add 5 photoStorage tests and update harness baseline (355 files / 2290 tests). Phone smoke verified the Fotos Compras collection card, list groups and missing-photo labels with unchanged data.

[2026-12-20] refactor | ListlyApp/src/utils/calcExpression.ts, ListlyApp/src/utils/calculator.ts, ListlyApp/tests/utils/calcExpression.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Split the calculator expression engine (operator/operand helpers, tokenizer, precedence/evaluator, roundTo2, evaluate, CalcResult) from utils/calculator.ts into utils/calcExpression.ts, keeping amount/display helpers in calculator.ts with a compatibility re-export.
- Add 5 calcExpression tests and update harness baseline (356 files / 2295 tests). Phone smoke evaluated 2+3×4 = 14 in the Deuda item calculator and cancelled without saving; data unchanged at OS font scale 1.0.

[2026-12-20] refactor | ListlyApp/src/utils/textScale.ts, ListlyApp/src/utils/formatters.ts, ListlyApp/tests/utils/textScale.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Split text scaling helpers (scaleFontSize, effectiveTextScale, isStackedTextScale, usesStackedLayout, scaledControlHeight, typography constants) from utils/formatters.ts into utils/textScale.ts, keeping date/backup formatting in formatters.ts with a compatibility re-export.
- Add 5 textScale tests and update harness baseline (357 files / 2300 tests). Phone smoke opened Ajustes > Personalizacion, confirmed layout controls render unchanged and backed out without changes at OS font scale 1.0.

[2026-12-20] refactor | ListlyApp/src/database/repositories/positions.ts, ListlyApp/src/database/repositories/itemCopy.ts, ListlyApp/src/database/repositories/shared.ts, ListlyApp/tests/database/positions.test.ts, ListlyApp/tests/database/itemCopy.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Split repository position/reorder helpers into database/repositories/positions.ts and item insert/copy helpers into database/repositories/itemCopy.ts, keeping shared.ts as a compatibility facade for existing imports.
- Add positions.test.ts and itemCopy.test.ts (5 cases each) and update harness baseline (359 files / 2310 tests). Phone smoke verified Home tiles and Deuda detail counts/amounts/items render unchanged with no writes at OS 1.0.

[2026-12-20] refactor | ListlyApp/src/hooks/useDragZoneHandlers.ts, ListlyApp/src/hooks/useDragSessionHandlers.ts, ListlyApp/tests/hooks/useDragZoneHandlers.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Split collection drag start and drop-zone/remove-zone handlers from hooks/useDragSessionHandlers.ts into hooks/useDragZoneHandlers.ts, keeping list reorder/pin handlers, runPendingMove and the same handler surface in useDragSessionHandlers.
- Add useDragZoneHandlers.test.ts (5 cases) and update harness baseline (360 files / 2315 tests). Phone smoke verified Home tiles and Deuda detail render unchanged with no drag mutation at OS 1.0.

[2026-12-20] refactor | ListlyApp/src/database/sqliteWebPersistence.ts, ListlyApp/src/database/sqliteWeb.ts, ListlyApp/tests/database/sqliteWebPersistence.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Split the web SQLite persistence lifecycle (DatabaseStorage, PersistenceDb, onPersistenceError, SqlJsPersistence dirty flag, burst coalescing, flush sharing, retry and once-per-session error reporting) from database/sqliteWeb.ts into database/sqliteWebPersistence.ts; SqlJsDatabase keeps statement/transaction handling, delegates requestPersist/flush and re-exports onPersistenceError and DatabaseStorage.
- Add sqliteWebPersistence.test.ts (5 cases) and update harness baseline (361 files / 2320 tests). Phone smoke verified Home tiles and Deuda detail render unchanged with no writes at OS 1.0.

[2026-12-20] refactor | ListlyApp/src/hooks/useCollectionTileRenderer.tsx, ListlyApp/src/hooks/useListsSectionTiles.tsx, ListlyApp/tests/hooks/useCollectionTileRenderer.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Split collection press routing, collection index move actions and renderCollection from hooks/useListsSectionTiles.tsx into hooks/useCollectionTileRenderer.tsx, keeping list tile routing/pin-zone hint and the same options/return surface in useListsSectionTiles.
- Add useCollectionTileRenderer.test.tsx (5 cases) and update harness baseline (362 files / 2325 tests). Phone smoke verified Home tiles and Deuda detail render unchanged with no writes at OS 1.0.

[2026-12-20] refactor | ListlyApp/src/hooks/useQuantityStepperInput.ts, ListlyApp/src/components/QuantityStepper.tsx, ListlyApp/tests/hooks/useQuantityStepperInput.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract quantity input state (text/focus retention, external value sync, digit sanitization, clamped apply and blur/submit normalization) from components/QuantityStepper.tsx into hooks/useQuantityStepperInput.ts; QuantityStepper keeps layout, metrics, bounds-disabled buttons and styling.
- Add useQuantityStepperInput.test.ts (5 cases) and update harness baseline (363 files / 2330 tests). Phone smoke verified Cantidad -/1/Cantidad + and + then - back to 1 without saving at OS 1.0.

[2026-12-20] refactor | ListlyApp/src/hooks/useOptionPickerState.ts, ListlyApp/src/components/settings/OptionPickerSearchField.tsx, ListlyApp/src/components/settings/OptionPickerModal.tsx, ListlyApp/tests/hooks/useOptionPickerState.test.ts, ListlyApp/tests/components/settings/OptionPickerSearchField.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Split option picker draft/search state (temp, query, reset-on-open, filtered options, selectOption, confirm) into hooks/useOptionPickerState.ts and the search input UI into components/settings/OptionPickerSearchField.tsx; OptionPickerModal keeps the same props/defaults as a thin composition shell.
- Add useOptionPickerState.test.ts and OptionPickerSearchField.test.tsx (5 cases each) and update harness baseline (365 files / 2340 tests). Phone smoke opened Ajustes > Regional > Divisa picker, filtered to Euro via search and cancelled without selecting at OS 1.0.

[2026-12-20] refactor | ListlyApp/src/components/photos/MissingPhotosActions.tsx, ListlyApp/src/components/photos/MissingPhotosCard.tsx, ListlyApp/src/hooks/useColorPickerState.ts, ListlyApp/src/components/ColorPickerModal.tsx, ListlyApp/tests/components/photos/MissingPhotosActions.test.tsx, ListlyApp/tests/hooks/useColorPickerState.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Split the missing-photos filter/remove buttons and styles from components/photos/MissingPhotosCard.tsx into components/photos/MissingPhotosActions.tsx; the card keeps its header/message.
- Split the color picker draft/reset/confirm state from components/ColorPickerModal.tsx into hooks/useColorPickerState.ts; the modal keeps shell/header/picker/footer wiring.
- Add MissingPhotosActions.test.tsx and useColorPickerState.test.ts (5 cases each) and update harness baseline (367 files / 2350 tests). Phone smoke toggled the Fotos missing-photos filter and opened/cancelled the color picker without changes at OS 1.0.

[2026-12-20] refactor | ListlyApp/src/hooks/listsSectionProps.ts, ListlyApp/src/hooks/useListsSectionsLayout.ts, ListlyApp/src/database/repositories/photoRewrite.ts, ListlyApp/src/database/repositories/itemPhotoRepo.ts, ListlyApp/tests/hooks/listsSectionProps.test.ts, ListlyApp/tests/database/photoRewrite.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract pure section/remove-target prop builders (buildCollectionsSectionProps, buildListsSectionProps, buildRemoveTargetProps) from hooks/useListsSectionsLayout.ts into hooks/listsSectionProps.ts, preserving grid/list keys, columns, gaps and callbacks.
- Extract the transactional picture rewrite helper (rewriteItemPictures, ItemPicturesRow, PictureRewrite) from database/repositories/itemPhotoRepo.ts into database/repositories/photoRewrite.ts; itemPhotoRepo keeps its public photo operations.
- Add listsSectionProps.test.ts and photoRewrite.test.ts (5 cases each) and update harness baseline (369 files / 2360 tests). Phone smoke verified Home sections and Fotos summary/missing card render unchanged at OS 1.0.

[2026-12-21] refactor | ListlyApp/src/hooks/useRepoItemActions.ts, ListlyApp/src/hooks/useVaultItemActions.ts, ListlyApp/src/hooks/useItemStore.ts, ListlyApp/src/components/VaultAcknowledgeRow.tsx, ListlyApp/src/components/LockListFields.tsx, ListlyApp/tests/hooks/useRepoItemActions.test.ts, ListlyApp/tests/hooks/useVaultItemActions.test.ts, ListlyApp/tests/components/VaultAcknowledgeRow.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Split hooks/useItemStore.ts action paths into hooks/useRepoItemActions.ts and hooks/useVaultItemActions.ts; useItemStore keeps ItemDraft/ItemUpdate exports, item selection memo and the same API by composing the matching action set.
- Extract the unrecoverable-warning checkbox row and styles from components/LockListFields.tsx into components/VaultAcknowledgeRow.tsx; LockListFields keeps the passphrase fields and error rendering.
- Add useRepoItemActions.test.ts, useVaultItemActions.test.ts and VaultAcknowledgeRow.test.tsx (5 cases each) and update harness baseline (372 files / 2375 tests). Phone smoke verified Deuda detail items/counts/amounts and the photos-block lock modal (cancelled) at OS 1.0.

[2026-12-21] refactor | ListlyApp/src/hooks/listDetailBodySections.ts, ListlyApp/src/hooks/listDetailBodyProps.ts, ListlyApp/src/database/repositories/vaultPayload.ts, ListlyApp/src/database/repositories/vaultRepo.ts, ListlyApp/tests/hooks/listDetailBodySections.test.ts, ListlyApp/tests/database/vaultPayload.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Extract pure body prop-group builders (search bar, sticky header/batch, select-all, item list, bottom bar) from hooks/listDetailBodyProps.ts into hooks/listDetailBodySections.ts; buildListDetailBodyProps composes them with unchanged visibility, sort, padding and mapping rules.
- Extract vault payload helpers (VaultItemRecord, UnlockedItems, serializeVaultItems, deserializeVaultItems, sealedVaultOf) from database/repositories/vaultRepo.ts into database/repositories/vaultPayload.ts; vaultRepo re-exports types and keeps repository methods unchanged.
- Add listDetailBodySections.test.ts and vaultPayload.test.ts (5 cases each) and update harness baseline (374 files / 2385 tests). Phone smoke verified Deuda detail header/items/batch controls and open/close search bar without typing at OS 1.0.

[2026-12-21] refactor | ListlyApp/src/components/settings/flagRenderers.tsx, ListlyApp/src/components/settings/FlagIcon.web.tsx, ListlyApp/src/components/ModalFooterLayout.tsx, ListlyApp/src/components/ModalFooter.tsx, ListlyApp/src/components/pickerRowStyles.ts, ListlyApp/src/components/PickerRow.tsx, ListlyApp/src/components/SelectionBarActionButton.tsx, ListlyApp/src/components/SelectionBarActions.tsx, ListlyApp/tests/components/settings/flagRenderers.test.tsx, ListlyApp/tests/components/ModalFooterLayout.test.tsx, ListlyApp/tests/components/pickerRowStyles.test.ts, ListlyApp/tests/components/SelectionBarActionButton.test.tsx, docs/harnesses.md, spec/constitution/3-roadmap.md
- Split web flag renderers into components/settings/flagRenderers.tsx (renderFlag), leaving FlagIcon.web.tsx as a thin wrapper.
- Split modal footer row/danger/actions layout and styles into components/ModalFooterLayout.tsx; ModalFooter keeps state resolution and actions wiring.
- Split pickerStyles into components/pickerRowStyles.ts with a compatibility re-export from PickerRow.
- Split the variant-configured selection button into components/SelectionBarActionButton.tsx; SelectionBarActions keeps row layout and button ordering.
- Add four 5-case test files and update harness baseline (378 files / 2405 tests). Phone smoke verified Regional Divisa picker and Deuda select-mode actions without writes at OS 1.0.

[2026-12-21] refactor | docs/harnesses.md, ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/AddItemNumericFields.tsx, ListlyApp/src/components/BatchToolbar.tsx, ListlyApp/src/components/CalculatorDisplay.tsx, ListlyApp/src/components/CalculatorModal.tsx, ListlyApp/src/components/CollectionDeleteModal.tsx, ListlyApp/src/components/DetailActionsSlot.tsx, ListlyApp/src/components/DetailProgressSection.tsx, ListlyApp/src/components/DrawerFooter.tsx, ListlyApp/src/components/EntityIconBadge.tsx, ListlyApp/src/components/EntityTileRowContent.tsx, ListlyApp/src/components/EntityTimestamps.tsx, ListlyApp/src/components/FullscreenViewer.tsx, ListlyApp/src/components/ItemFormNumericFields.tsx, ListlyApp/src/components/ItemList.tsx, ListlyApp/src/components/ListDetailBody.tsx, ListlyApp/src/components/ListDetailStickyHeader.tsx, ListlyApp/src/components/ListsSectionsContent.tsx, ListlyApp/src/components/LoadingIndicator.tsx, ListlyApp/src/components/ModalFooterButton.tsx, ListlyApp/src/components/ModalFooterLayout.tsx, ListlyApp/src/components/ModalHeader.tsx, ListlyApp/src/components/ModalShell.tsx, ListlyApp/src/components/PhotoSectionTile.tsx, ListlyApp/src/components/ScreenShell.tsx, ListlyApp/src/components/SelectAllRow.tsx, ListlyApp/src/components/SelectionActionBar.tsx, ListlyApp/src/components/SelectionBarActions.tsx, ListlyApp/src/components/SelectionChip.tsx, ListlyApp/src/components/settings/SettingsScrollView.tsx, ListlyApp/src/components/SortChip.tsx, ListlyApp/src/components/TileBadge.tsx, ListlyApp/src/components/TileBadgeCluster.tsx, ListlyApp/src/components/TileCollection.tsx, ListlyApp/src/components/TileName.tsx, ListlyApp/src/components/TileProgress.tsx, ListlyApp/src/constants/testIds.ts, ListlyApp/tests/constants/testIds.test.ts, spec/constitution/3-roadmap.md
- Add grouped component test ID constants in constants/testIds.ts (app, modal, calculator, detail, item-form, selection, tile) and replace raw testID literals across 36 components; photos testIds and test literals stay unchanged.
- Add testIds.test.ts (5 cases pinning groups, uniqueness, kebab-case and photo-ID disjointness) and update harness baseline (379 files / 2410 tests). Phone smoke verified Deuda detail and select-mode actions without writes at OS 1.0.

[2026-12-21] refactor | docs/harnesses.md, ListlyApp/src/components/settings/OptionalFieldsGroup.tsx, ListlyApp/src/components/settings/SettingsLayoutRow.tsx, ListlyApp/src/database/configDefaults.ts, ListlyApp/src/screens/CollectionDetailScreen.tsx, ListlyApp/src/screens/CollectionsScreen.tsx, ListlyApp/src/screens/HomeScreen.tsx, ListlyApp/src/screens/ListsScreen.tsx, ListlyApp/src/screens/ListsScreenBase.tsx, ListlyApp/src/screens/settings/PersonalizationScreen.tsx, ListlyApp/tests/database/configKeys.test.ts, spec/constitution/3-roadmap.md
- Add layout and optional-field config key constants with derived types in database/configDefaults.ts; use them in SettingsLayoutRow, OptionalFieldsGroup, PersonalizationScreen, Home/Collections/Lists screens, ListsScreenBase and CollectionDetailScreen.
- Add configKeys.test.ts (5 cases) and update harness baseline (380 files / 2415 tests). Phone smoke verified Home tiles and Personalizacion layout rows/cards without toggles at OS 1.0.

[2026-12-21] refactor | docs/harnesses.md, ListlyApp/src/components/AddItemNumericFields.tsx, ListlyApp/src/components/ItemFormNumericFields.tsx, ListlyApp/src/components/NumericFieldsLayout.tsx, ListlyApp/src/hooks/useItemDraft.ts, ListlyApp/tests/components/NumericFieldsLayout.test.tsx, spec/constitution/3-roadmap.md
- Export ItemNumericDraft from hooks/useItemDraft.ts and add components/NumericFieldsLayout.tsx to share inline/stacked/wide arrangement and metrics between AddItemNumericFields and ItemFormNumericFields; both components keep their fields/callbacks/testIDs.
- Add NumericFieldsLayout.test.tsx (5 cases) and update harness baseline (381 files / 2420 tests). Phone smoke verified Deuda add bar and item edit modal numeric fields, cancelled without saving at OS 1.0.

[2026-12-21] refactor | docs/harnesses.md, ListlyApp/src/components/photos/PhotoOwnerRow.tsx, ListlyApp/src/components/photos/PhotoOwnersSheet.tsx, ListlyApp/src/constants/layout.ts, ListlyApp/tests/components/photos/PhotoOwnerRow.test.tsx, spec/constitution/3-roadmap.md
- Extract components/photos/PhotoOwnerRow.tsx from PhotoOwnersSheet.tsx (owner row markup, selected border, names/chevron) and add PHOTO_CARD_METRICS.owners tokens for sheet/row spacing.
- Add PhotoOwnerRow.test.tsx (5 cases) and update harness baseline (382 files / 2425 tests). Phone smoke verified Fotos summary/missing card/list groups unchanged at OS 1.0; owners sheet trigger not reachable on single-owner data (covered by tests).

[2026-12-21] refactor | docs/harnesses.md, ListlyApp/src/components/CollectionDeleteModal.tsx, ListlyApp/src/components/ConfirmModal.tsx, ListlyApp/src/components/EntityTile.tsx, ListlyApp/src/components/ErrorBoundary.tsx, ListlyApp/src/components/ErrorFallback.tsx, ListlyApp/src/components/ModalFooterActions.tsx, ListlyApp/src/components/ModalFooterButton.tsx, ListlyApp/src/components/ModalHeader.tsx, ListlyApp/src/components/photos/PhotoCollectionCard.tsx, ListlyApp/src/components/photos/PhotoListGroup.tsx, ListlyApp/src/components/photos/PhotoSectionHeader.tsx, ListlyApp/src/components/QuantityStepper.tsx, ListlyApp/src/components/QuantityStepperButton.tsx, ListlyApp/src/components/SelectionBarActionButton.tsx, ListlyApp/src/components/SelectionBarActions.tsx, ListlyApp/src/components/tileStyles.ts, ListlyApp/src/constants/domainErrors.ts, ListlyApp/src/constants/layout.ts, ListlyApp/src/constants/listIcons.ts, ListlyApp/src/constants/types.ts, ListlyApp/src/database/repositories/itemCopy.ts, ListlyApp/src/database/repositories/itemRepo.ts, ListlyApp/src/database/repositories/shared.ts, ListlyApp/src/database/repositories/vaultPayload.ts, ListlyApp/src/database/repositories/vaultRepo.ts, ListlyApp/src/database/sqliteWeb.ts, ListlyApp/src/utils/itemPhotos.ts, ListlyApp/src/utils/selectionBar.ts, ListlyApp/tests/components/ErrorFallback.test.tsx, ListlyApp/tests/constants/domainErrors.test.ts, spec/constitution/3-roadmap.md
- Share QUANTITY_STEPPER_METRICS between QuantityStepper and QuantityStepperButton, add SELECTION_BAR_TOP_MARGIN for SelectionBarActions and use MODAL_PADDING.default in CollectionDeleteModal.
- Extract components/ErrorFallback.tsx from ErrorBoundary.tsx and move EntityTile shell/accent geometry into tileStyles.ts.
- Add constants/domainErrors.ts and modal/footer/selection variant constants; use them across repos/utils/modal/selection components, use ENTITY_KINDS in photo section headers and ICONS in LIST_ICONS.
- Add ErrorFallback.test.tsx and domainErrors.test.ts (5 cases each) and update harness baseline (384 files / 2435 tests). Phone smoke verified Home tiles, Deuda stepper/select actions and Fotos headers/cards at OS 1.0.

[2026-12-21] refactor | docs/harnesses.md, ListlyApp/src/components/BatchActionButton.tsx, ListlyApp/src/components/componentStyles.ts, ListlyApp/src/components/EntityFormActions.tsx, ListlyApp/src/components/EntityFormOutlineButton.tsx, ListlyApp/src/components/ListDetailHeader.tsx, ListlyApp/src/components/LockListModal.tsx, ListlyApp/src/components/ModalFooterActions.tsx, ListlyApp/src/components/ModalMessage.tsx, ListlyApp/src/constants/layout.ts, ListlyApp/src/constants/types.ts, ListlyApp/src/hooks/listDetailBodyProps.ts, ListlyApp/src/hooks/listDetailBodySections.ts, ListlyApp/src/hooks/listDetailHeaderProps.ts, ListlyApp/src/hooks/useListDetailScreen.tsx, ListlyApp/src/utils/batchActions.ts, ListlyApp/src/utils/modalFooter.ts, ListlyApp/src/utils/photoBands.ts, ListlyApp/tests/constants/uiLiterals.test.ts, ListlyApp/tests/hooks/listDetailHeaderProps.test.ts, spec/constitution/3-roadmap.md
- Export builder option types from listDetailBodySections and compose buildListDetailBodyProps Options from their intersection plus keyboardHeight.
- Add hooks/listDetailHeaderProps.ts (buildListDetailHeaderProps) and use it from useListDetailScreen; export ListDetailHeaderProps.
- Add SPACING tokens and adopt in ModalMessage/BatchActionButton; add MODAL_MESSAGE_TONES, ACTION_TONES, modal footer role constants and PHOTO_CARD_KEYS across components/utils.
- Add listDetailHeaderProps.test.ts and uiLiterals.test.ts (5 cases each) and update harness baseline (386 files / 2445 tests). Phone smoke verified Home, Deuda header/search/select, Regional picker and Fotos without writes at OS 1.0.

[2026-12-21] fix | docs/harnesses.md, ListlyApp/src/hooks/useItemScroll.ts, ListlyApp/src/utils/itemScroll.ts, ListlyApp/tests/hooks/useItemScroll.test.ts, ListlyApp/tests/utils/itemScroll.test.ts, spec/constitution/3-roadmap.md, spec/features/003-list-detail-screen/1-spec.md
- Fix revealScrollTarget so a stale contentHeight cannot clamp a new row's reveal back to the top; clamp cached scroll offset on layout/content changes in useItemScroll when the keyboard closes/viewport grows.
- Add stale-content itemScroll case and viewport-growth/stale-offset useItemScroll regression (+2 tests, 386 files / 2447 tests); clarify feature 003 new-item reveal requirement and update harness baseline.
- Phone verified fresh list threshold flow: Item 09 via keyboard Enter now reveals at the bottom, Item 10 via Anadir also reveals; temporary test lists removed, original data unchanged at OS 1.0.

[2026-12-21] fix | docs/harnesses.md, ListlyApp/src/components/LockListModal.tsx, ListlyApp/src/components/ListDetailLockModals.tsx, ListlyApp/src/components/ModalMessage.tsx, ListlyApp/src/constants/types.ts, ListlyApp/src/context/AppContext.tsx, ListlyApp/src/hooks/useClipboardCopy.ts, ListlyApp/src/hooks/useItemScroll.ts, ListlyApp/src/hooks/useKeyboardEventHeight.ts, ListlyApp/src/hooks/useKeyboardHeight.ts, ListlyApp/src/hooks/useKeyboardInset.ts, ListlyApp/tests/constants/uiLiterals.test.ts, ListlyApp/tests/hooks/useItemScroll.test.ts, ListlyApp/tests/hooks/useKeyboardEventHeight.test.ts, spec/constitution/3-roadmap.md, spec/features/003-list-detail-screen/1-spec.md
- Replace raw copy-action strings in useClipboardCopy with COPY_ACTIONS and raw lock modes in ListDetailLockModals with VAULT_MODES.
- Add MODAL_MESSAGE_SIZES/ModalMessageSize in constants/types.ts, use them in ModalMessage/LockListModal and pin them in uiLiterals.test.ts.
- Extract useKeyboardEventHeight(showEvent, hideEvent, enabled) so useKeyboardHeight and useKeyboardInset share listener/reset logic with unchanged APIs; add useKeyboardEventHeight.test.ts (5 cases).
- Refresh useItemScroll's bottom flag when the viewport grows so a list that now fits or sits at the end re-anchors on the next keyboard open; add a close/grow/reopen regression in useItemScroll.test.ts.
- Guard AppContext startup photo dedupe with an active flag so unmount during the merge skips the follow-up refresh.
- Update harness baseline (387 files / 2453 tests) and feature 003 keyboard-anchor requirement for close/grow/reopen.

[2026-12-21] refactor | docs/harnesses.md, ListlyApp/src/constants/domainTokens.ts, ListlyApp/src/constants/limits.ts, ListlyApp/src/constants/routes.ts, ListlyApp/src/constants/types.ts, ListlyApp/src/constants/uiTokens.ts, ListlyApp/src/database/repositories/collectionRepo.ts, ListlyApp/src/database/repositories/itemRepo.ts, ListlyApp/src/database/repositories/listRepo.ts, ListlyApp/src/database/repositories/photoReferences.ts, ListlyApp/src/database/repositories/shared.ts, ListlyApp/tests/database/repoHelpers.test.ts, spec/constitution/3-roadmap.md
- Add nameExists in repositories/shared.ts and deleteItemsWithPhotos/deleteListsWithPhotos in repositories/photoReferences.ts; use them in listRepo/itemRepo/collectionRepo (including mergeInto photo lookup) with unchanged public APIs.
- Split constants/types.ts into domainTokens.ts, uiTokens.ts, limits.ts and routes.ts behind a compatibility barrel.
- Add repoHelpers.test.ts (5 cases) and update harness baseline (388 files / 2458 tests).
- Phone smoke verified Home counts, Deuda detail header/items/add bar and Fotos summary unchanged without writes at OS font scale 1.0.

[2026-12-21] fix | docs/harnesses.md, ListlyApp/src/hooks/useItemCache.ts, ListlyApp/src/hooks/useDragOrder.ts, ListlyApp/src/hooks/useListDetailItemOrdering.ts, ListlyApp/src/hooks/useListsViewData.ts, ListlyApp/src/hooks/useDragSessionHandlers.ts, ListlyApp/src/utils/backupIO.web.ts, ListlyApp/src/hooks/useItemPhotos.ts, ListlyApp/src/hooks/useEntityForm.ts, ListlyApp/src/hooks/useItemFormModal.ts, ListlyApp/src/hooks/useLockListForm.ts, ListlyApp/src/hooks/useMergeFlow.ts, ListlyApp/tests/hooks/useItemCache.test.ts, ListlyApp/tests/hooks/useDragOrder.test.ts, ListlyApp/tests/hooks/useListsDrag.test.ts, ListlyApp/tests/utils/backupIO.web.test.ts, ListlyApp/tests/hooks/useItemPhotos.test.ts, ListlyApp/tests/hooks/useEntityForm.test.ts, ListlyApp/tests/hooks/useItemFormModal.test.ts, ListlyApp/tests/hooks/useLockListForm.test.ts, ListlyApp/tests/hooks/useMergeFlow.test.ts, spec/constitution/3-roadmap.md
- Add monotonic fetch sequencing to useItemCache so post-clear refetch rows are not overwritten by an older in-flight read; add regression test.
- Keep useDragOrder optimistic order until reorder/refresh settles, then fall back to the stored order on failure; propagate promises through list detail, lists drag and collection reorder; add regressions.
- Cancel and remove the web backup picker focus timer on file change so slow FileReader reads are not treated as cancel; add slow-read test.
- Catch and log committed-photo cleanup failures in useItemPhotos.finalizePhotos so a saved row is not reported as a failed save; add test.
- Add same-tick submit/confirm ref guards to useEntityForm, useItemFormModal, useLockListForm and useMergeFlow; add useMergeFlow.test.ts (5 cases) and regressions; update harness baseline (389 files / 2470 tests).
- Phone smoke verified Home counts and Deuda detail/edit modal open+cancel unchanged without writes at OS font scale 1.0.

[2026-12-21] refactor | docs/harnesses.md, ListlyApp/src/constants/layout.ts, ListlyApp/src/constants/uiTokens.ts, ListlyApp/src/utils/listsSelection.ts, ListlyApp/src/hooks/useListsSelectionActions.ts, ListlyApp/src/utils/photoSummary.ts, ListlyApp/src/utils/calculatorKeys.ts, ListlyApp/src/utils/photoLibraryBuild.ts, ListlyApp/src/components/CalculatorKeyButton.tsx, ListlyApp/src/components/VaultActionButton.tsx, ListlyApp/src/components/VaultUnlockView.tsx, ListlyApp/src/components/photos/PhotoSummaryCard.tsx, ListlyApp/src/components/InfoModal.tsx, ListlyApp/src/components/PickerModal.tsx, ListlyApp/src/components/settings/ConfirmWithTextModal.tsx, ListlyApp/src/components/settings/OptionPickerModal.tsx, ListlyApp/src/components/ListActionsModal.tsx, ListlyApp/src/components/ListDetailListConfirmModals.tsx, ListlyApp/src/components/ListDetailPickerModals.tsx, ListlyApp/src/components/settings/FlagIcon.tsx, ListlyApp/src/components/settings/flagRenderers.tsx, ListlyApp/src/components/settings/flagShapes.tsx, ListlyApp/tests/constants/uiLiterals.test.ts, ListlyApp/tests/components/settings/flagShapes.test.tsx, spec/constitution/3-roadmap.md
- Add CALC_KEY_BG_TONES/CALC_KEY_FG_TONES, VAULT_ACTION_VARIANTS and PHOTO_BACKUP_TONES to uiTokens and LISTS_DELETE_INTENTS to listsSelection; adopt across calculator, vault, photo summary, list selection and modal iconTone defaults; use DATA_URI_PREFIX in photoLibraryBuild.
- Extract shared SenyeraFlag/GalicianFlag/BasqueFlag into settings/flagShapes.tsx used by native FlagIcon and web flagRenderers, removing duplicated SVG drawings.
- Add flagShapes.test.tsx (5 cases) and pin the new token maps in uiLiterals.test; update harness baseline (390 files / 2476 tests) and layout comment.
- Phone smoke verified Regional language flags/picker and Deuda More actions modal unchanged without writes at OS font scale 1.0.

[2026-12-21] fix | docs/harnesses.md, ListlyApp/src/hooks/useVaultPersistence.ts, ListlyApp/src/hooks/useCollectionDeleteFlow.ts, ListlyApp/src/hooks/useBackupImport.ts, ListlyApp/src/hooks/useDataActions.ts, ListlyApp/src/hooks/usePhotoDeleteFlow.ts, ListlyApp/src/database/sqliteWebPersistence.ts, ListlyApp/src/hooks/useRowReveal.ts, ListlyApp/src/hooks/useItemScroll.ts, ListlyApp/src/database/repositories/shared.ts, ListlyApp/src/database/repositories/listRepo.ts, ListlyApp/src/database/repositories/itemRepo.ts, ListlyApp/src/database/repositories/collectionRepo.ts, ListlyApp/src/utils/listDetailState.ts, ListlyApp/src/hooks/useListDetailScreen.tsx, ListlyApp/tests/hooks/useVaultPersistence.test.ts, ListlyApp/tests/hooks/useCollectionDeleteFlow.test.ts, ListlyApp/tests/hooks/useBackupImport.test.ts, ListlyApp/tests/hooks/usePhotoDeleteFlow.test.ts, ListlyApp/tests/hooks/useDataActions.test.ts, ListlyApp/tests/database/sqliteWebPersistence.test.ts, ListlyApp/tests/hooks/useRowReveal.test.ts, ListlyApp/tests/database/repoHelpers.test.ts, ListlyApp/tests/utils/listDetailState.test.ts, spec/constitution/3-roadmap.md
- Guard vault unlock/changePassphrase against relock races, serialize passphrase rotation on writeQueue and resolve the sealing passphrase when queued saves run; add tests.
- Refresh collection delete flow after partial failure; add same-tick guards to backup import, data actions and photo delete; add useDataActions.test.ts (5 cases) and regressions.
- Reschedule SqlJsPersistence flushes for writes in the drain/finally window and make flush await them; add regression.
- Add a reveal token superseding in-flight reveals in useRowReveal; add regression; refresh the useItemScroll resize comment.
- Add updateWithTimestamp repo helper and resetToMergedList list-detail util; extend repoHelpers and listDetailState tests; update harness baseline (391 files / 2492 tests).
- Phone smoke verified Home counts, Deuda detail and Data delete-all confirm open+cancel unchanged without writes at OS font scale 1.0.

[2026-12-21] fix | docs/harnesses.md, ListlyApp/src/context/AppContext.tsx, ListlyApp/src/hooks/useVaultPersistence.ts, ListlyApp/src/hooks/useListDetailActions.ts, ListlyApp/src/hooks/listDetailModalProps.ts, ListlyApp/src/components/ListDetailItemConfirmModals.tsx, ListlyApp/src/components/ListDetailListConfirmModals.tsx, ListlyApp/src/hooks/useSelectMode.ts, ListlyApp/src/hooks/useCollectionDeleteFlow.ts, ListlyApp/src/hooks/useBatchItemActions.ts, ListlyApp/src/hooks/useItemEditing.ts, ListlyApp/src/hooks/useListsSelection.ts, ListlyApp/src/hooks/useBackupExport.ts, ListlyApp/src/hooks/usePhotoLibrary.ts, ListlyApp/tests/context/AppContext.test.tsx, ListlyApp/tests/hooks/useVaultPersistence.test.ts, ListlyApp/tests/hooks/useListDetailActions.test.ts, ListlyApp/tests/hooks/useSelectMode.test.ts, ListlyApp/tests/hooks/useCollectionDeleteFlow.test.ts, ListlyApp/tests/hooks/useBatchItemActions.test.ts, ListlyApp/tests/hooks/useItemEditing.test.ts, ListlyApp/tests/hooks/useListsSelection.test.ts, ListlyApp/tests/hooks/useBackupExport.test.ts, ListlyApp/tests/hooks/usePhotoLibrary.test.ts, spec/constitution/3-roadmap.md
- Sequence AppContext initial/refresh loads so only the newest result applies; unmount invalidates late loads; add race tests.
- Track vault passphrase version to skip queued saves after rotation+relock and ignore wrong-passphrase after relock; add tests.
- Add delete-list busy modal state and delete/move same-tick guards; add useListDetailActions.test.ts (5 cases).
- Add same-tick guards to select mode, collection delete, batch clear, item edit delete, list pin and backup export; add useBatchItemActions.test.ts and useBackupExport.test.ts (5 cases each) and regressions.
- Invalidate usePhotoLibrary load on unmount; add regression; update harness baseline (394 files / 2516 tests).
- Phone smoke verified Home counts, Deuda delete-list confirm open+cancel and Data delete-all confirm open+cancel unchanged without writes at OS font scale 1.0.

[2026-12-21] fix | docs/harnesses.md, ListlyApp/src/components/VaultUnlockView.tsx, ListlyApp/tests/components/VaultUnlockView.test.tsx, spec/constitution/3-roadmap.md
- Add running ref guard in VaultUnlockView so same-tick unlock/remove-lock actions only run once; add component regression.
- Update harness baseline (394 files / 2517 tests), roadmap and changelog.
- Phone smoke verified Home counts and Deuda detail unchanged without writes at OS font scale 1.0.

[2026-12-21] test | docs/harnesses.md, docs/phone-testing.md, ListlyApp/scripts/generate-phone-fixture.mjs, ListlyApp/scripts/fixtures/phone-battery.json, ListlyApp/tests/tooling/phoneBatteryFixture.test.ts, ListlyApp/src/components/PickerModal.tsx, ListlyApp/tests/components/PickerModal.test.tsx, spec/constitution/3-roadmap.md
- Add deterministic scripts/generate-phone-fixture.mjs and committed scripts/fixtures/phone-battery.json (format 2, schema 11) covering pinned/empty collections, standard/numeric lists with per-list overrides, max values, long notes/names, shared/legacy/missing photos, lock-ready lists and full config; canonical photo names hash the stored base64 string like the app.
- Add tests/tooling/phoneBatteryFixture.test.ts (5 cases) validating parseBackup, ids/FKs/positions, photo hashes/shared/legacy/missing references, generator drift and battery states.
- Add docs/phone-testing.md battery checklist and run log; update harness baseline (395 files / 2523 tests) and roadmap.
- Fix searchable picker rows needing a second tap while the keyboard is open: PickerModal now uses keyboardShouldPersistTaps="handled"; add PickerModal.test.tsx regression.
- Phone battery on R5CX303MYNH: full pass over upgrade/fresh reset, fixture import, all screens/flows (Home/Lists/Collections/Collection detail, standard/numeric lists, search/sort/select-all/batch/drag/pin/copy/duplicate/merge, Photos/shared owners/missing/viewer/selection, lock/unlock/wrong passphrase/change/remove/background relock, create/edit forms + custom color picker, gallery + camera, Settings, Large + OS 2.0 layouts, export/factory-reset/import round-trip with vault + photos, Delete all lists, restart persistence); original backup restored, test files removed, OS font scale 1.0.

[2026-12-21] fix | ListlyApp/tests/tooling/phoneBatteryFixture.test.ts
- Normalize checkout line endings in the phone battery fixture drift test so LF Linux checkouts match the CRLF generator output; verified with both CRLF and LF fixture copies.

[2026-12-21] fix | docs/harnesses.md, ListlyApp/src/hooks/useOptionPickerState.ts, ListlyApp/src/components/settings/OptionPickerModal.tsx, ListlyApp/src/components/settings/OptionPickerEmptyState.tsx, ListlyApp/src/i18n/en.ts, ListlyApp/src/i18n/es.ts, ListlyApp/src/i18n/ca.ts, ListlyApp/src/i18n/gl.ts, ListlyApp/src/i18n/eu.ts, ListlyApp/src/i18n/fr.ts, ListlyApp/src/i18n/de.ts, ListlyApp/src/i18n/pt.ts, ListlyApp/src/i18n/it.ts, ListlyApp/tests/hooks/useOptionPickerState.test.ts, ListlyApp/tests/components/settings/OptionPickerEmptyState.test.tsx, ListlyApp/tests/components/NumericFormatPicker.test.tsx, ListlyApp/tests/screens/settings/RegionalScreen.test.tsx, ListlyApp/tests/components/ListDetailModals.test.tsx, ListlyApp/tests/screens/CreateListScreen.test.tsx, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md
- Option pickers confirm only a changed visible draft: useOptionPickerState exposes canConfirm (different from selected and present in visibleOptions), confirm() no-ops otherwise, and OptionPickerModal disables Select via ModalFooter confirmDisabled; returning to the original option, empty search or a search hiding the draft disables Select while Cancel stays available.
- Add OptionPickerEmptyState: compact centered inline no-results state using the picker's own icon, localized message and searchable-only hint (picker_no_results / picker_no_results_hint added to all 9 language packs via the i18n script), without flex:1 so it fits the keyboard-shrunk modal.
- Tests: useOptionPickerState canConfirm/no-match/hidden-draft/confirm-no-op cases, new OptionPickerEmptyState.test.tsx (5 cases), NumericFormatPicker disabled/back/empty-state/icon/hint cases, RegionalScreen currency/language disabled + no-results cases, sort and per-list picker assertions; update harness baseline (396 files / 2535 tests), design-system spec and roadmap.
- Verified on web at 375px (currency/language/separator/per-list currency pickers, no console errors) and on the release APK on R5CX303MYNH (currency/language/sort pickers disabled initial, enabled on change, disabled on return, Spanish no-results state); cancelled without writes and left original data at OS font scale 1.0.

[2026-12-21] fix | ListlyApp/src/components/PickerModal.tsx, ListlyApp/src/components/settings/OptionPickerModal.tsx, ListlyApp/tests/components/PickerModal.test.tsx, ListlyApp/tests/components/NumericFormatPicker.test.tsx, docs/harnesses.md, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md
- Add an optional top slot to PickerModal rendered between the header and the ScrollView (scroll top margin 0 when top is present; keyboardShouldPersistTaps="handled" stays on the scroll view).
- Move OptionPickerSearchField into the fixed top slot so the search input stays visible while option rows and the no-results state scroll beneath it.
- Add PickerModal fixed-top regression and NumericFormatPicker search-outside-scroll assertion; update harness baseline (396 files / 2536 tests), design-system spec and roadmap.
- Verified on web at 375px (search field position unchanged after scrolling the currency list 300px, not inside a scrollable ancestor, empty state + disabled Select, no console errors) and on the release APK on R5CX303MYNH (search stayed fixed while scrolling the currency list, Spanish no-results state, cancelled without writes, original data at OS font scale 1.0).

[2026-12-21] fix | ListlyApp/src/utils/pickerScroll.ts, ListlyApp/src/components/PickerModal.tsx, ListlyApp/src/components/PickerRow.tsx, ListlyApp/src/components/settings/OptionPickerOptionRow.tsx, ListlyApp/src/components/settings/OptionPickerModal.tsx, ListlyApp/tests/utils/pickerScroll.test.ts, ListlyApp/tests/components/OptionPickerOptionRow.test.tsx, ListlyApp/tests/components/settings/OptionPickerModal.test.tsx, docs/harnesses.md, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md
- Add utils/pickerScroll.ts selectedOptionScrollOffset (visible row no scroll, centered above/below, bottom clamp, content-fits/invalid guards) and its 5-case test.
- Add optional scrollRef/onScrollLayout/onScrollContentSizeChange props to PickerModal and onLayout forwarding to PickerRow/OptionPickerOptionRow; OptionPickerModal measures the selected row, viewport and content and scrolls the selected option into view once per open when offscreen (instant, centered/clamped), skipping stale filtered renders after the open search reset.
- Add direct OptionPickerModal.test.tsx (6 scroll-to-selected cases) and OptionPickerOptionRow onLayout test; update harness baseline (398 files / 2548 tests), design-system spec and roadmap.
- Verified on web at 375px (bottom selected currency reopened scrolled to the row, top currency opened at scrollTop 0, search fixed, no console errors) and on the release APK on R5CX303MYNH (Riyal saudí reopened scrolled into view, Euro reopened at top, currency restored to Euro, data unchanged at OS font scale 1.0).

[2026-12-21] fix | ListlyApp/src/hooks/useOptionPickerState.ts, ListlyApp/src/components/settings/OptionPickerModal.tsx, ListlyApp/tests/components/settings/OptionPickerModal.test.tsx, docs/harnesses.md, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md
- Reset useOptionPickerState synchronously during render when opening or when selected changes while visible, replacing the passive useResetOnOpen effect so reopened pickers render the full list with an empty search instead of a stale filtered render.
- Remove the queryRef workaround from OptionPickerModal and ignore undersized/stale content heights (contentHeight must cover the selected row) before consuming the pending open scroll, so layout event order after search + cancel + reopen cannot lose the scroll.
- Add OptionPickerModal regression for filtered reopen with cleared search and stale content height ordering; update harness baseline (398 files / 2549 tests), design-system spec and roadmap.
- Verified on web at 375px and on the release APK on R5CX303MYNH: selecting a bottom currency, searching and cancelling, then reopening re-scrolls to the selected currency with the search cleared; currency restored to Euro, data unchanged at OS font scale 1.0, no console errors.

[2026-12-21] refactor | ListlyApp/src/hooks/useSelectedOptionScroll.ts, ListlyApp/src/components/settings/OptionPickerModal.tsx, ListlyApp/tests/hooks/useSelectedOptionScroll.test.ts, docs/harnesses.md, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md
- Extracted the selected-row measurement, viewport/content tracking and once-per-open scroll effect from OptionPickerModal into hooks/useSelectedOptionScroll.ts (scrollRef, onSelectedRowLayout, onScrollLayout, onContentSizeChange); OptionPickerModal keeps props, modal shell, search slot, empty state and footer and only wires the hook handlers.
- Added useSelectedOptionScroll.test.ts (5 cases) covering offscreen open scroll, visible/consumed no-op, stale content height wait, close/reopen reset and missing row layout; existing OptionPickerModal scroll tests (7 cases) stay integration gates. Baseline 399 files / 2554 tests.
- Updated harness baseline, design-system spec and roadmap; verified web 375 and release APK phone smoke (selected bottom currency re-scrolls after search+cancel+reopen with cleared search, restored Yuan chino, data unchanged at OS font scale 1.0).

[2026-12-21] fix | ListlyApp/src/hooks/useRowReveal.ts, ListlyApp/src/hooks/useItemScroll.ts, ListlyApp/src/utils/itemScroll.ts, ListlyApp/src/components/ListDetailItemRow.tsx, ListlyApp/src/constants/domainErrors.ts, ListlyApp/src/database/repositories/itemRepo.ts, ListlyApp/src/database/access.ts, ListlyApp/src/database/transaction.ts, ListlyApp/src/hooks/useAddItemSubmit.ts, ListlyApp/src/hooks/useItemDraft.ts, ListlyApp/src/hooks/useItemFormModal.ts, ListlyApp/src/hooks/useVaultSession.ts, ListlyApp/patches/expo-modules-core+57.0.26.patch, ListlyApp/patches/README.md, ListlyApp/tests/components/ListDetailItemRow.test.tsx, ListlyApp/tests/constants/domainErrors.test.ts, ListlyApp/tests/database/itemCopy.test.ts, ListlyApp/tests/database/itemRepo.test.ts, ListlyApp/tests/database/transaction.test.ts, ListlyApp/tests/hooks/useAddItemSubmit.test.ts, ListlyApp/tests/hooks/useItemFormModal.test.ts, ListlyApp/tests/hooks/useItemScroll.test.ts, ListlyApp/tests/hooks/useRowReveal.test.ts, ListlyApp/tests/hooks/useVaultSession.test.ts, ListlyApp/tests/utils/itemScroll.test.ts, docs/harnesses.md, spec/features/002-db-design/1-spec.md, spec/features/003-list-detail-screen/1-spec.md, spec/constitution/3-roadmap.md
- Harden new-row reveal in useRowReveal/useItemScroll/ListDetailItemRow: reject zero-height/negative measurements, use measureLayout relative to the content view or validated paired page measurements, wait for stable row and scroll metrics for 4 frames, retry when metrics move, and drop an unstable reveal on timeout instead of scrolling to a stale position; skip/cancel the keyboard-open anchor while a reveal is pending and keep the row ref callback stable.
- Enforce item-name uniqueness at the write boundary: itemRepo.create/update check case-insensitively within the list inside the transaction and throw DuplicateItemNameError; useVaultSession enforces the same for locked-list add/update; useAddItemSubmit/useItemFormModal map duplicates to the inline item_name_duplicate error without a toast; useAddItemSubmit still resets/reports after a successful insert when post-insert cleanup fails and blocks a rapid resubmit until the draft changes.
- Backport Expo PR #49807 into patches/expo-modules-core+57.0.26.patch (retain shared-object argument JS objects during async calls) and serialize all database reads/writes through runSerialized as a second defence against the Android NativeDatabase released-handle race; document both fixes in patches/README.md.
- Add regressions for zero-height/metric-drift/metrics-settle/measureLayout/timeout reveal, pending-reveal keyboard anchor skip, stable row ref, case-insensitive itemRepo create/update uniqueness, vault duplicate rejection, inline duplicate submit/save errors, post-insert cleanup and rapid resubmit, read/write serialization and valid/invalid measurement checks; baseline 399 files / 2574 tests.
- Verified on web at 375px (8-item temp list scrolled to the last row, duplicate A1 inline error with one row and unchanged count, temp list deleted, no console errors) and on the release APK on R5CX303MYNH (12-item temp list with keyboard Done/hide/rapid toggles always revealed the new row, duplicate A1 inline error with unchanged count and no toast, logcat free of NativeDatabase rejections, temp list deleted, Home counts unchanged, app force-stopped at OS font scale 1.0).
- Update list-detail and database specs, roadmap and harness baseline.

[2026-12-21] refactor | ListlyApp/src/utils/frame.ts, ListlyApp/src/utils/itemScroll.ts, ListlyApp/src/hooks/useRowReveal.ts, ListlyApp/src/hooks/useItemScroll.ts, ListlyApp/src/hooks/useAddItemSubmit.ts, ListlyApp/src/database/repositories/itemRepo.ts, ListlyApp/tests/utils/frame.test.ts, ListlyApp/tests/utils/itemScroll.test.ts, docs/harnesses.md, spec/constitution/3-roadmap.md
- Moved FrameHandle/requestFrame/cancelFrame and the 16ms node fallback from useRowReveal into utils/frame.ts; useRowReveal and useItemScroll import the shared helpers.
- Extracted measureRevealRow (measureLayout and validated paired page-measure paths) and sameRevealMeasurement (row/metrics stability tolerance) from useRowReveal into utils/itemScroll.ts; the hook keeps refs, timers, retries, timeout and scrolling, and re-exports RevealMetrics.
- Simplified useAddItemSubmit with one outer try/finally for addingRef/adding cleanup while preserving insert, duplicate, post-insert cleanup and rapid-resubmit behavior.
- Deduplicated itemRepo create/update uniqueness checks through a local assertUniqueItemName helper.
- Added tests/utils/frame.test.ts (5 cases) and 5 direct measureRevealRow/sameRevealMeasurement cases in tests/utils/itemScroll.test.ts; existing useRowReveal, useItemScroll, useAddItemSubmit and itemRepo suites stay integration gates. Baseline 400 files / 2584 tests.
- Updated harness baseline and roadmap; verified non-destructive phone smoke (Home + Deuda detail rendered, cancelled without writes, app force-stopped at OS font scale 1.0).

[2026-12-21] fix | ListlyApp/src/components/VaultUnlockView.tsx, ListlyApp/src/i18n/en.ts, ListlyApp/src/i18n/es.ts, ListlyApp/src/i18n/ca.ts, ListlyApp/src/i18n/gl.ts, ListlyApp/src/i18n/eu.ts, ListlyApp/src/i18n/fr.ts, ListlyApp/src/i18n/de.ts, ListlyApp/src/i18n/it.ts, ListlyApp/src/i18n/pt.ts, ListlyApp/tests/components/VaultUnlockView.test.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, docs/harnesses.md, spec/features/027-locked-lists/1-spec.md, spec/constitution/4-design-system.md, spec/constitution/3-roadmap.md
- Add a warning confirmation modal before removing a list lock in VaultUnlockView: Remove lock opens ConfirmModal with lock-open-outline/warning tone, Cancel keeps the lock screen and passphrase, Confirm runs the existing onRemoveLock path; Unlock stays immediate and wrong passphrases still show inline after confirming.
- Add list_remove_lock_confirm and list_remove_lock_message to all nine language packs via the i18n script.
- Update VaultUnlockView.test.tsx (Remove lock opens confirmation without callback, Cancel preserves passphrase/no removal, Confirm forwards once, disabled/same-tick/wrong-passphrase cases) and ListDetailScreen.test.tsx wrong-passphrase removal flow; baseline 400 files / 2586 tests.
- Update locked-lists spec, design-system modal tone table, roadmap and harness baseline.
- Verified on web at 375px (temp locked list, Cancel kept lock/passphrase, Confirm removed lock, temp list deleted, no console errors) and on the release APK on R5CX303MYNH (Spanish warning modal, Cancel kept Lista bloqueada, Confirm unlocked, temp list deleted, remaining Home counts unchanged, app force-stopped at OS font scale 1.0, logcat clean).

[2026-12-21] fix | ListlyApp/src/hooks/useDragOrder.ts, ListlyApp/src/hooks/useDragSession.ts, ListlyApp/src/hooks/useDragSessionHandlers.ts, ListlyApp/src/hooks/useListsDrag.ts, ListlyApp/src/hooks/useListsViewData.ts, ListlyApp/src/hooks/useListsView.ts, ListlyApp/src/hooks/listsSectionProps.ts, ListlyApp/src/hooks/useListsSectionsLayout.ts, ListlyApp/tests/components/ListsView.test.tsx, ListlyApp/tests/hooks/useDragOrder.test.ts, ListlyApp/tests/hooks/useDragSessionHandlers.test.ts, ListlyApp/tests/hooks/useListsDrag.test.ts, ListlyApp/tests/hooks/useListsSectionsLayout.test.tsx, ListlyApp/tests/hooks/useListsView.test.tsx, ListlyApp/tests/hooks/useListsViewData.test.ts
- Route collection drag end through useDragSessionHandlers (reorderFromDrag/reorder, refresh, endDrag in finally) and own displayCollections/handleCollectionsDragEnd in useListsDrag; useListsViewData keeps filtering and moveCollectionBy.
- Clear the drag session on unchanged/cancelled drags via useDragOrder onNoReorder and forward onActiveItemDropped to the collections grid so frozen grid keys remeasure without overlapping Home tiles.
- Add regression tests for collection drag end/unchanged drag clearing isDragging, collections active-item-dropped forwarding, component drag wiring and per-test unmount cleanup; update specs, roadmap and harness baseline (400 files / 2590 tests).

[2026-12-22] fix | ListlyApp/src/components/CollectionSectionTile.tsx, ListlyApp/src/components/EntityTile.tsx, ListlyApp/src/components/TileShell.tsx, ListlyApp/src/components/ListsSections.tsx, ListlyApp/src/components/ListsSectionsContent.tsx, ListlyApp/src/components/RemoveFromCollectionTarget.tsx, ListlyApp/src/components/componentStyles.ts, ListlyApp/src/constants/icons.ts, ListlyApp/src/hooks/dragSessionReducer.ts, ListlyApp/src/hooks/listsSectionProps.ts, ListlyApp/src/hooks/useCollectionTileRenderer.tsx, ListlyApp/src/hooks/useDragSession.ts, ListlyApp/src/hooks/useDragSessionHandlers.ts, ListlyApp/src/hooks/useDragZoneHandlers.ts, ListlyApp/src/hooks/useListsDrag.ts, ListlyApp/src/hooks/useListsSectionTiles.tsx, ListlyApp/src/hooks/useListsSectionsLayout.ts, ListlyApp/src/hooks/useListsView.ts, ListlyApp/src/utils/listDragEnd.ts, ListlyApp/src/utils/listsSection.ts, ListlyApp/src/i18n/*.ts, ListlyApp/tests/components/CollectionSectionTile.test.tsx, ListlyApp/tests/components/EntityTile.test.tsx, ListlyApp/tests/components/ListsSectionsContent.test.tsx, ListlyApp/tests/components/ListsView.test.tsx, ListlyApp/tests/hooks/listsSectionProps.test.ts, ListlyApp/tests/hooks/useCollectionTileRenderer.test.tsx, ListlyApp/tests/hooks/useDragSession.test.ts, ListlyApp/tests/hooks/useDragSessionHandlers.test.ts, ListlyApp/tests/hooks/useDragZoneHandlers.test.ts, ListlyApp/tests/hooks/useListsDrag.test.ts, ListlyApp/tests/hooks/useListsSectionTiles.test.tsx, ListlyApp/tests/hooks/useListsSectionsLayout.test.tsx, ListlyApp/tests/hooks/useListsView.test.tsx, ListlyApp/tests/mocks/react-native-sortables.tsx, ListlyApp/tests/utils/listDragEnd.test.ts, ListlyApp/tests/utils/listsSection.test.ts
- Remove list drag-to-collection zones and hover highlight from collection tiles, plus the Collection-detail remove-from-collection target and its i18n keys, so dragging a list over a collection no longer suggests or performs a drop.
- Simplify the drag session to reorder-only (list/collection start and endDrag/reset, delete useDragZoneHandlers and listDragEnd) and restore the >1 sort guard on Home and Collection detail; moving lists stays in the list actions menu.
- Update/remove affected tests and add regression coverage for no drop highlight/move and no remove target; update specs 009/016/018/019/024, roadmap and harness baseline (398 files / 2557 tests).

[2026-12-22] refactor | ListlyApp/src/hooks/useDragSessionHandlers.ts, ListlyApp/src/hooks/useListsDrag.ts, ListlyApp/src/hooks/useListsViewData.ts, ListlyApp/src/hooks/useListsView.ts, ListlyApp/src/hooks/useListsSectionsLayout.ts, ListlyApp/src/hooks/dragSessionReducer.ts, ListlyApp/src/components/ListsView.tsx, ListlyApp/src/components/ListsSections.tsx, ListlyApp/tests/hooks/useListsViewData.test.ts, ListlyApp/tests/hooks/useDragSessionHandlers.test.ts, ListlyApp/tests/hooks/useListsDrag.test.ts, ListlyApp/tests/hooks/useListsView.test.tsx, ListlyApp/tests/hooks/useListsSectionsLayout.test.tsx
- Move accessible collection moves into useDragSessionHandlers/useListsDrag and make useListsViewData pure scope/filter derivation without repository or refresh dependencies.
- Read displayCollections, handleCollectionsDragEnd and moveCollectionBy from drag in useListsSectionsLayout and remove duplicated drag props/return fields from ListsView, ListsSections and useListsView.
- Extract shared persistDragReorder and persistAccessibleMove helpers in useDragSessionHandlers and simplify dragSessionReducer; update tests and harness baseline (398 files / 2558 tests).

[2026-12-22] fix | ListlyApp/src/database/backupFormat.ts, ListlyApp/tests/database/backupFormat.test.ts, ListlyApp/tests/database/backup.test.ts
- Reject backup snapshots where a vaulted list also has plaintext items rows, preserving the locked-list invariant and preventing remove-lock conflicts or hidden plaintext data on import.
- Add backupFormat tests for rejecting vault + plaintext items and accepting a vault-only list, plus an applyBackup guard test proving existing data is untouched.
- Update locked-lists spec, roadmap and harness baseline (398 files / 2561 tests).

[2026-12-22] fix | ListlyApp/src/database/wipe.ts, ListlyApp/src/utils/photoStorage.ts, ListlyApp/tests/database/wipe.test.ts, ListlyApp/tests/utils/photoStorage.test.ts
- Sweep every stored app photo file during delete-all/factory-reset, including orphan files and legacy vault photos, deduped with item-referenced URIs and deleted only after the wipe commits.
- Add listStoredPhotoUris to photoStorage and cover stored orphan cleanup, dedupe, failed-wipe preservation and listing failure tolerance in tests.
- Update content-addressing and settings-sections specs, roadmap and harness baseline (398 files / 2563 tests).

[2026-12-22] fix | ListlyApp/src/screens/ListsScreenBase.tsx, ListlyApp/src/screens/CollectionDetailScreen.tsx, ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/src/hooks/useSelectSearchHeader.tsx, ListlyApp/src/hooks/listDetailBodySections.ts, ListlyApp/src/hooks/listDetailBodyProps.ts, ListlyApp/src/components/photos/PhotosHeader.tsx, ListlyApp/tests/components/ListsViewHeader.test.tsx, ListlyApp/tests/components/photos/PhotosHeader.test.tsx, ListlyApp/tests/hooks/listDetailBodySections.test.ts, ListlyApp/tests/hooks/listDetailBodyProps.test.ts, ListlyApp/tests/screens/HomeScreen.test.tsx, ListlyApp/tests/screens/CollectionDetailScreen.test.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, ListlyApp/tests/screens/PhotosScreen.selection.test.tsx
- Keep the search bar visible and functional in select mode on list, item and photo screens, and allow the header search toggle while selecting.
- Keep selection and select-all scoped to the filtered visible set and cover search-in-select behavior in header, hook and screen tests.
- Update bulk-select, selection UX and photos specs, roadmap and harness baseline (398 files / 2568 tests).

[2026-12-22] fix | ListlyApp/src/hooks/useItemEditing.ts, ListlyApp/src/hooks/useItemFormModal.ts, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/components/ListDetailItemEditModal.tsx, ListlyApp/src/hooks/listDetailModalProps.ts, ListlyApp/tests/hooks/useItemEditing.test.ts, ListlyApp/tests/hooks/useItemFormModal.test.ts, ListlyApp/tests/components/ItemFormModal.test.tsx, ListlyApp/tests/components/ListDetailItemEditModal.test.tsx, ListlyApp/tests/components/ListDetailModals.test.tsx, ListlyApp/tests/hooks/listDetailModalProps.test.ts, ListlyApp/tests/screens/ListDetailScreen.test.tsx
- Discard unsaved photos created in the edit-item form after a successful item delete, keeping them and the modal open when the delete fails.
- Return success/failure from useItemEditing.deleteItem and guard concurrent delete, cancel and submit presses in useItemFormModal.
- Update item-pictures and list-detail specs, roadmap, changelog and harness baseline (398 files / 2573 tests).

[2026-12-22] fix | ListlyApp/src/database/storage/indexedDb.ts, ListlyApp/src/database/sqliteWebPersistence.ts, ListlyApp/src/database/sqliteWeb.ts, ListlyApp/src/database/engine.web.ts, ListlyApp/tests/database/indexedDb.test.ts, ListlyApp/tests/database/sqliteWebPersistence.test.ts, ListlyApp/tests/database/sqliteWeb.test.ts
- Clear the cached IndexedDB open handle on failure/blocked/close/versionchange and failed transaction creation so later operations retry, close late connections from blocked opens and reject blocked requests.
- Propagate persistent snapshot failures from SqlJsPersistence.flush() while keeping committed statements resolving and background/durability-hook flushes handled.
- Add indexedDb tests, update persistence tests, db-design spec, roadmap, changelog and harness baseline (399 files / 2582 tests).

[2026-12-22] fix | ListlyApp/src/hooks/useEntityForm.ts, ListlyApp/src/utils/errors.ts, ListlyApp/src/hooks/useDragSessionHandlers.ts, ListlyApp/src/hooks/useItemFormFields.ts, ListlyApp/src/screens/EditListScreen.tsx, ListlyApp/tests/hooks/useEntityForm.test.ts, ListlyApp/tests/hooks/useDragSessionHandlers.test.ts, ListlyApp/tests/hooks/useItemFormFields.test.ts, ListlyApp/tests/screens/EditListScreen.test.tsx
- Catch and log failed debounced duplicate-name checks instead of leaving unhandled rejections.
- Queue rapid accessible moves so each one computes from the latest order, stops at edges and continues after failed writes.
- Clear the delayed note-focus scroll timer on unmount and replace it on re-focus.
- Seed EditListScreen kind/currency/format from the loaded list and remount on list switches, updating specs, roadmap, changelog and harness baseline (399 files / 2591 tests).

[2026-12-22] fix | ListlyApp/src/utils/vaultItems.ts, ListlyApp/src/hooks/useVaultSession.ts, ListlyApp/tests/utils/vaultItems.test.ts, ListlyApp/tests/hooks/useVaultSession.test.ts
- Release legacy/imported vault item photo files after successful unlocked item, selected-item or completed-item deletes, skipping URIs still referenced by remaining vault or plaintext items.
- Keep vault deletes succeeding when photo cleanup fails by logging the cleanup error, and add pure/helper and hook regression tests.
- Update locked-lists, item-pictures and photo-content-addressing specs, roadmap, changelog and harness baseline (399 files / 2596 tests).

[2026-12-22] refactor | ListlyApp/src/constants/domainTokens.ts, ListlyApp/src/constants/domainErrors.ts, ListlyApp/src/constants/uiTokens.ts, ListlyApp/src/constants/currencies.ts, ListlyApp/src/hooks/useNumericLayout.ts, ListlyApp/src/hooks/useAddItemBarLayout.ts, ListlyApp/src/hooks/useItemFormFields.ts, ListlyApp/src/hooks/useItemRow.ts, ListlyApp/src/hooks/useAddItemSubmit.ts, ListlyApp/src/hooks/useItemFormModal.ts, ListlyApp/src/hooks/usePhotoDeleteFlow.ts, ListlyApp/src/components/NumericFieldsLayout.tsx, ListlyApp/src/components/AddItemNumericFields.tsx, ListlyApp/src/components/ItemFormNumericFields.tsx, ListlyApp/src/components/ModalFooterActions.tsx, ListlyApp/src/utils/photoDeleteTargets.ts, ListlyApp/src/utils/modalFooter.ts, ListlyApp/src/utils/vaultItems.ts, ListlyApp/src/hooks/useVaultSession.ts, ListlyApp/src/database/repositories/itemRepo.ts, ListlyApp/tests/constants/uiLiterals.test.ts
- Add numeric layout, photo delete target and item duplicate error tokens and replace repeated literals across hooks and components.
- Derive currency IDs/options and label keys from one definitions table, move modal footer role tokens to uiTokens, and use flag helpers for vault/item checks.
- Update constants tests, roadmap, changelog and harness baseline (399 files / 2598 tests).

[2026-12-22] refactor | ListlyApp/src/hooks/useVaultSession.ts, ListlyApp/src/hooks/useDragSessionHandlers.ts, ListlyApp/src/hooks/useDragSession.ts, ListlyApp/src/utils/order.ts, ListlyApp/src/utils/listsSection.ts, ListlyApp/src/hooks/useListsSectionTiles.tsx, ListlyApp/src/hooks/useCollectionTileRenderer.tsx, ListlyApp/src/hooks/useListKindFields.ts, ListlyApp/src/screens/CreateListScreen.tsx, ListlyApp/src/screens/EditListScreen.tsx, ListlyApp/src/database/sqliteWebPersistence.ts, ListlyApp/tests/hooks/useListKindFields.test.ts, ListlyApp/tests/utils/order.test.ts
- Extract the shared vault delete/release helper and use VaultItemRecord for removal types.
- Add finishDrag, move PinnableItem/MoveDelta/applyAccessibleMove to utils/order, extract useListKindFields for create/edit list, and add SqlJsPersistence.scheduleFlush.
- Add helper tests, update roadmap, changelog and harness baseline (400 files / 2604 tests).

[2026-12-22] refactor | ListlyApp/src/database/constants.ts, ListlyApp/src/database/drizzle/schema.ts, ListlyApp/src/database/backup.ts, ListlyApp/src/database/wipe.ts, ListlyApp/src/database/repositories/listRepo.ts, ListlyApp/src/database/repositories/collectionRepo.ts, ListlyApp/src/database/repositories/itemRepo.ts, ListlyApp/src/database/repositories/vaultRepo.ts, ListlyApp/src/database/storage/indexedDb.ts, ListlyApp/src/database/sqliteWebPersistence.ts, ListlyApp/tests/database/indexedDb.test.ts
- Centralize table names, IndexedDB version and persistence retry attempts in database/constants and use them across schema, backup, wipe, repositories and web storage.
- Add a sqlNowLocal schema default helper while leaving frozen migration SQL untouched.
- Update IndexedDB test expectation and refresh roadmap and changelog.

[2026-12-22] refactor | ListlyApp/src/hooks/useBusyGuard.ts, ListlyApp/src/hooks/useEntityForm.ts, ListlyApp/src/hooks/useAddItemSubmit.ts, ListlyApp/src/hooks/usePhotoDeleteFlow.ts, ListlyApp/src/hooks/useDataActions.ts, ListlyApp/src/hooks/useListDetailActions.ts, ListlyApp/src/hooks/useMergeFlow.ts, ListlyApp/src/hooks/useLockListForm.ts, ListlyApp/tests/hooks/useBusyGuard.test.ts
- Add useBusyGuard with synchronous isBusy/setBusy and a run wrapper for same-tick async guards.
- Migrate entity form, add-item, photo delete, data actions, list detail delete, merge flow and lock form hooks while preserving manual busy lifecycles.
- Add busy guard tests, update roadmap, changelog and harness baseline (401 files / 2609 tests).

[2026-12-22] refactor | ListlyApp/src/hooks/useBackupExport.ts, ListlyApp/src/hooks/useBackupImport.ts, ListlyApp/src/hooks/useBatchItemActions.ts, ListlyApp/src/hooks/useCollectionDeleteFlow.ts, ListlyApp/src/hooks/useItemEditing.ts, ListlyApp/src/hooks/useListsSelection.ts, ListlyApp/src/hooks/useSelectMode.ts, ListlyApp/src/components/VaultUnlockView.tsx, ListlyApp/src/hooks/useItemFormModal.ts
- Migrate the remaining same-tick busy guards to useBusyGuard across backup, batch, collection delete, item editing, list selection, select mode, vault unlock and item form modal hooks.
- Preserve parent-owned import busy state, delete/save mutual exclusion and all existing error/refresh semantics.
- Refresh roadmap and changelog; test suite stays green (401 files / 2609 tests).

[2026-12-22] refactor | ListlyApp/src/constants/limits.ts, ListlyApp/src/database/backupSchemas.ts, ListlyApp/src/database/constants.ts, ListlyApp/src/database/sqliteWeb.ts, ListlyApp/src/hooks/useKeyboardInset.ts, ListlyApp/src/utils/color.ts, ListlyApp/src/utils/formatBytes.ts, ListlyApp/src/utils/formatters.ts, ListlyApp/src/utils/numeric.ts, ListlyApp/src/utils/percent.ts, ListlyApp/src/utils/photoLibrary.ts, ListlyApp/src/utils/photoUri.ts, ListlyApp/src/utils/platform.ts, ListlyApp/src/utils/vaultCrypto.native.ts, ListlyApp/src/utils/vaultCrypto.ts, ListlyApp/src/utils/vaultCryptoCore.ts, ListlyApp/tests/database/backupSchemas.test.ts, ListlyApp/tests/utils/percent.test.ts, ListlyApp/tests/utils/platform.test.ts
- Add shared byte units, config-key/icon-name limits and legacy backup format version; reuse across backup schemas, photo URI validation and byte formatting.
- Centralize SQLite transaction/rowid SQL, vault key/algorithm/hash constants and platform isIOS; add clampPercent, formatter padding helpers and named WCAG constants.
- Add percent tests, update backup/platform tests, roadmap and harness baseline (402 files / 2612 tests).

[2026-12-22] refactor | ListlyApp/src/constants/domainTokens.ts, ListlyApp/src/constants/icons.ts, ListlyApp/src/constants/layout.ts, ListlyApp/src/constants/typography.ts, ListlyApp/src/components/componentStyles.ts, ListlyApp/src/components/BatchActionButton.tsx, ListlyApp/src/components/CharCounter.tsx, ListlyApp/src/components/textStyles.ts, ListlyApp/src/components/FormField.tsx, ListlyApp/src/components/TileName.tsx, ListlyApp/src/components/SortChip.tsx, ListlyApp/src/components/ListHeaderActionButton.tsx, ListlyApp/src/components/NumericBadge.tsx, ListlyApp/src/components/TypeBadge.tsx, ListlyApp/src/components/ColorGrid.tsx, ListlyApp/src/components/ColorSwatchButton.tsx, ListlyApp/src/components/DetailHeader.tsx, ListlyApp/src/components/DetailTitleRow.tsx, ListlyApp/src/components/CollectionDeleteRow.tsx, ListlyApp/src/components/CollectionDeleteOption.tsx, ListlyApp/src/components/CollectionDeleteModal.tsx, ListlyApp/src/components/CalculatorTrigger.tsx, ListlyApp/src/components/settings/OptionalFieldsCard.tsx, ListlyApp/src/components/settings/SettingsSelectRow.tsx, ListlyApp/src/utils/textScale.ts, ListlyApp/tests/components/settings/OptionalFieldsCard.test.tsx, ListlyApp/tests/components/NumericFormatField.test.tsx, ListlyApp/tests/constants/uiLiterals.test.ts
- Replace remaining typography and icon literals with TYPE_SCALE and ICON_SIZES tokens, sharing LINE_HEIGHT_RATIO across tile names and control heights.
- Add shared badge, swatch and detail icon-badge size tokens and reuse them across components; tokenize CalculatorTrigger variants and use LIST_VISIBLE_ROWS in CollectionDeleteModal.
- Update callers, uiLiterals assertions, roadmap and changelog; test suite stays green (402 files / 2612 tests).

[2026-12-22] refactor | ListlyApp/src/constants/layout.ts, ListlyApp/src/components/componentStyles.ts, ListlyApp/src/components/textStyles.ts, ListlyApp/src/utils/selectionBar.ts, ListlyApp/src/utils/textScale.ts, ListlyApp/src/components/AddChooserModal.tsx, ListlyApp/src/components/EntityFormActions.tsx, ListlyApp/src/components/EntityFormSubmitButton.tsx, ListlyApp/tests/constants/uiLiterals.test.ts
- Extend SPACING with xxs/xsMid/smMid/mdMid/xxxl steps and derive existing layout spacing aliases from the scale.
- Derive shared component and utility spacing from SPACING, and replace remaining AddChooserModal, EntityFormActions and EntityFormSubmitButton spacing literals.
- Update the pinned spacing scale test, roadmap and changelog; test suite stays green (402 files / 2612 tests).

[2026-12-22] refactor | ListlyApp/src/components/AddItemBar.tsx, ListlyApp/src/components/AddItemDetailsToggle.tsx, ListlyApp/src/components/AddItemInputRow.tsx, ListlyApp/src/components/AddItemSubmitButton.tsx, ListlyApp/src/components/BatchActionButton.tsx, ListlyApp/src/components/BatchToolbar.tsx, ListlyApp/src/components/CalculatorDisplay.tsx, ListlyApp/src/components/CalculatorKeypad.tsx, ListlyApp/src/components/CalculatorModal.tsx, ListlyApp/src/components/CollectionDeleteModal.tsx, ListlyApp/src/components/CollectionDeleteRow.tsx, ListlyApp/src/components/ColorGrid.tsx, ListlyApp/src/components/ColorPickerModal.tsx, ListlyApp/src/components/DetailActionsSlot.tsx, ListlyApp/src/components/DetailEditButton.tsx, ListlyApp/src/components/DetailHeader.tsx, ListlyApp/src/components/DetailProgressCounterRow.tsx, ListlyApp/src/components/DetailProgressSection.tsx, ListlyApp/src/components/DetailTitleRow.tsx, ListlyApp/src/components/DrawerFooter.tsx, ListlyApp/src/components/DrawerMenuButton.tsx, ListlyApp/src/components/EmptyState.tsx, ListlyApp/src/components/EntityAppearanceFields.tsx, ListlyApp/src/components/EntityForm.tsx, ListlyApp/src/components/EntityNameField.tsx, ListlyApp/src/components/EntityPickerOptionList.tsx, ListlyApp/src/components/EntityTimestampRow.tsx, ListlyApp/src/components/EntityTimestamps.tsx, ListlyApp/src/components/ErrorFallback.tsx, ListlyApp/src/components/FormField.tsx, ListlyApp/src/components/FullscreenViewer.tsx, ListlyApp/src/components/IconGrid.tsx, ListlyApp/src/components/ItemFormAmountField.tsx, ListlyApp/src/components/ItemFormFields.tsx, ListlyApp/src/components/ItemFormFooter.tsx, ListlyApp/src/components/ItemFormModal.tsx, ListlyApp/src/components/ItemFormNameField.tsx, ListlyApp/src/components/ItemFormNoteField.tsx, ListlyApp/src/components/ItemList.tsx, ListlyApp/src/components/ItemRow.tsx, ListlyApp/src/components/ItemRowCheckSlot.tsx, ListlyApp/src/components/ItemRowNumericDetails.tsx, ListlyApp/src/components/ItemRowPreviews.tsx, ListlyApp/src/components/ItemRowTitle.tsx, ListlyApp/src/components/ListDetailBody.tsx, ListlyApp/src/components/LockListFields.tsx, ListlyApp/src/components/LockPassphraseField.tsx
- Replace spacing literals with SPACING tokens across 47 top-level components A-L, preserving exact values.
- Handle expression and local-constant spacing in DetailHeader, DrawerFooter, CollectionDeleteModal, ItemFormFields and DetailProgressSection.
- Refresh roadmap and changelog; test suite stays green (402 files / 2612 tests).

[2026-12-22] refactor | ListlyApp/src/components/ModalFooterButton.tsx, ListlyApp/src/components/ModalHeader.tsx, ListlyApp/src/components/NoteViewer.tsx, ListlyApp/src/components/NumericFieldsLayout.tsx, ListlyApp/src/components/NumericFormatTrigger.tsx, ListlyApp/src/components/NumericListFormatFields.tsx, ListlyApp/src/components/PhotoSourceModal.tsx, ListlyApp/src/components/PhotoSourceOption.tsx, ListlyApp/src/components/PickerModal.tsx, ListlyApp/src/components/SearchBar.tsx, ListlyApp/src/components/SectionTitle.tsx, ListlyApp/src/components/SelectAllRow.tsx, ListlyApp/src/components/SelectionActionBar.tsx, ListlyApp/src/components/SelectionActionButton.tsx, ListlyApp/src/components/SortChip.tsx, ListlyApp/src/components/Toast.tsx, ListlyApp/src/components/VaultAcknowledgeRow.tsx, ListlyApp/src/components/VaultActionButton.tsx, ListlyApp/src/components/VaultUnlockFields.tsx, ListlyApp/src/components/VaultUnlockView.tsx, ListlyApp/src/components/pickerRowStyles.ts, ListlyApp/src/components/tileStyles.ts
- Replace spacing literals with SPACING tokens across top-level components M-Z, preserving exact values.
- Tokenize NumericFieldsLayout metrics, derive SelectAllRow row padding from SPACING and merge the multiline SPACING import in tileStyles.
- Refresh roadmap and changelog; test suite stays green (402 files / 2612 tests).

[2026-12-22] refactor | ListlyApp/src/components/itemFields/itemFieldStyles.ts, ListlyApp/src/components/photos/PhotoItemCard.tsx, ListlyApp/src/components/photos/PhotoSummaryCard.tsx, ListlyApp/src/components/settings/CheckboxRow.tsx, ListlyApp/src/components/settings/ConfirmTextField.tsx, ListlyApp/src/components/settings/OptionPickerSearchField.tsx, ListlyApp/src/components/settings/SelectorInline.tsx, ListlyApp/src/components/settings/SelectorInlineOption.tsx, ListlyApp/src/components/settings/SettingsPickerRow.tsx, ListlyApp/src/components/settings/SettingsPickerTrigger.tsx, ListlyApp/src/components/settings/settingsStyles.ts, ListlyApp/src/navigation/CustomDrawerContent.tsx, ListlyApp/src/navigation/StackHeader.tsx, ListlyApp/src/screens/settings/RegionalScreen.tsx
- Replace spacing literals with SPACING tokens across settings, photos, itemFields, navigation and settings screens, preserving exact values.
- Derive ConfirmTextField field spacing from SPACING and merge SPACING into the existing PhotoItemCard and PhotoSummaryCard layout imports.
- Refresh roadmap and changelog; test suite stays green (402 files / 2612 tests).

[2026-12-22] refactor | ListlyApp/src/components/AddItemNumericFields.tsx, ListlyApp/src/components/CharCounter.tsx, ListlyApp/src/components/CopyActions.tsx, ListlyApp/src/components/ItemFormNumericFields.tsx, ListlyApp/src/components/ListHeaderActionButton.tsx, ListlyApp/src/components/NumericFieldsLayout.tsx, ListlyApp/src/components/NumericListFormatFields.tsx, ListlyApp/src/constants/domainTokens.ts, ListlyApp/src/hooks/useItemFormFields.ts, ListlyApp/src/hooks/usePhotoPicker.ts, ListlyApp/src/screens/settings/RegionalScreen.tsx, ListlyApp/src/utils/amountFormat.ts, ListlyApp/src/utils/calcExpression.ts, ListlyApp/src/utils/calculator.ts, ListlyApp/src/utils/listDetailProgress.ts, ListlyApp/src/utils/modalShell.ts, ListlyApp/src/utils/numeric.ts, ListlyApp/src/utils/percent.ts, ListlyApp/src/utils/photoLibrary.ts, ListlyApp/tests/constants/uiLiterals.test.ts, ListlyApp/tests/utils/percent.test.ts, ListlyApp/tests/tooling/spacing.test.ts
- Replace remaining local spacing constants with SPACING and centralize amount decimal separators and percent constants across formatting, calculator and progress utilities.
- Add NUMERIC_FIELDS_VARIANTS and SETTINGS_PICKERS tokens, local photo-picker constants, and a tooling guard for raw non-zero spacing literals.
- Update token tests, roadmap and harness baseline (403 files / 2613 tests).

[2026-12-22] fix | ListlyApp/src/components/ListsView.tsx, ListlyApp/src/hooks/useListDetailSearchSelection.ts, ListlyApp/src/hooks/useListsSelectionActions.ts, ListlyApp/src/hooks/useListsView.ts, ListlyApp/src/screens/CollectionDetailScreen.tsx, ListlyApp/src/screens/ListsScreenBase.tsx, ListlyApp/tests/components/ListsView.test.tsx, ListlyApp/tests/components/ListsViewReorder.test.tsx, ListlyApp/tests/hooks/useListDetailItemControls.test.tsx, ListlyApp/tests/hooks/useListDetailSearchSelection.test.tsx, ListlyApp/tests/hooks/useListsSelectionActions.test.ts, ListlyApp/tests/hooks/useListsView.test.tsx, ListlyApp/tests/screens/CollectionDetailScreen.test.tsx, ListlyApp/tests/screens/HomeScreen.test.tsx, ListlyApp/tests/screens/ListDetailScreen.test.tsx, ListlyApp/tests/screens/ListsScreen.test.tsx
- Reconcile list-detail item selection with the filtered item ids while select mode is active.
- Reconcile selected collections and pass list/collection reconciliation callbacks through ListsView/useListsView so hidden selections are dropped.
- Add regression tests, update roadmap and harness baseline (403 files / 2616 tests).

[2026-12-22] fix | ListlyApp/src/utils/search.ts, ListlyApp/tests/utils/search.test.ts
- Combine list name and item names into one multi-term haystack in filterListsByQuery so queries like 'groceries milk' match.
- Add cross-field multi-term list search tests; suite stays green (403 files / 2616 tests).

[2026-12-22] fix | ListlyApp/src/components/ListDetailSearchBar.tsx, ListlyApp/src/components/ListsView.tsx, ListlyApp/src/components/ListsViewHeader.tsx, ListlyApp/src/components/SearchBar.tsx, ListlyApp/src/components/SelectSearchHeader.tsx, ListlyApp/src/components/photos/PhotosHeader.tsx, ListlyApp/src/components/settings/OptionPickerSearchField.tsx, ListlyApp/src/hooks/listDetailBodyProps.ts, ListlyApp/src/hooks/listDetailBodySections.ts, ListlyApp/src/hooks/useListDetailScreen.tsx, ListlyApp/src/hooks/usePhotosScreen.tsx, ListlyApp/src/i18n/ca.ts, ListlyApp/src/i18n/de.ts, ListlyApp/src/i18n/en.ts, ListlyApp/src/i18n/es.ts, ListlyApp/src/i18n/eu.ts, ListlyApp/src/i18n/fr.ts, ListlyApp/src/i18n/gl.ts, ListlyApp/src/i18n/it.ts, ListlyApp/src/i18n/pt.ts, ListlyApp/src/screens/CollectionDetailScreen.tsx, ListlyApp/src/screens/ListsScreenBase.tsx, ListlyApp/src/screens/PhotosScreen.tsx, ListlyApp/tests/components/ListDetailBody.test.tsx, ListlyApp/tests/components/ListDetailSearchBar.test.tsx, ListlyApp/tests/components/ListsView.test.tsx, ListlyApp/tests/components/ListsViewHeader.test.tsx, ListlyApp/tests/components/ListsViewReorder.test.tsx, ListlyApp/tests/components/NumericFormatPicker.test.tsx, ListlyApp/tests/components/SearchBar.test.tsx, ListlyApp/tests/components/photos/PhotosHeader.test.tsx, ListlyApp/tests/components/settings/OptionPickerSearchField.test.tsx, ListlyApp/tests/hooks/listDetailBodyProps.test.ts, ListlyApp/tests/hooks/listDetailBodySections.test.ts, ListlyApp/src/components/SearchClearButton.tsx, ListlyApp/tests/components/SearchClearButton.test.tsx, ListlyApp/tests/components/SelectSearchHeader.test.tsx
- Add shared SearchClearButton used by SearchBar and OptionPickerSearchField, shown only when the query has text and clearing text without closing search or the picker.
- Remove the duplicate in-field close control and dead close callbacks; keep closing search on the header toggle and label it Close while active.
- Add common_clear_search to all nine language packs, new component tests and updated search/picker/body tests; update specs, roadmap and harness baseline (405 files / 2629 tests).

[2026-12-22] refactor | ListlyApp/src/hooks/useListDetailItemControls.tsx, ListlyApp/src/hooks/useListDetailSearchSelection.ts, ListlyApp/src/utils/search.ts, ListlyApp/tests/hooks/useListDetailItemControls.test.tsx, ListlyApp/tests/hooks/useListDetailScreen.test.tsx, ListlyApp/tests/hooks/useListDetailSearchSelection.test.tsx
- Remove dead openSearch/closeSearch return fields from list-detail search hooks while keeping internal header and handleAdded close behavior.
- Parse the search query once in searchHidesItem and reuse matchesTerms.
- Update hook test assertions/mocks and roadmap; suite stays green at 405 files / 2629 tests.

[2026-12-22] fix | ListlyApp/src/components/SearchBar.tsx, ListlyApp/src/components/settings/OptionPickerSearchField.tsx, ListlyApp/src/database/drizzle/proxy.ts, ListlyApp/src/hooks/useBackupExport.ts, ListlyApp/src/hooks/usePhotoSection.ts, ListlyApp/tests/hooks/useBackupExport.test.ts, ListlyApp/tests/hooks/usePhotoSection.test.ts, ListlyApp/src/hooks/useSearchClear.ts, ListlyApp/tests/hooks/useSearchClear.test.ts
- Add useSearchClear so SearchBar and OptionPickerSearchField clear text and refocus their inputs.
- Guard the Android backup share alert action with the busy guard and handle rejected photo-section callbacks through runSafely/logError.
- Remove the unused runResultOf Drizzle helper; add hook/guard/rejection tests and update specs, roadmap and harness baseline (406 files / 2636 tests).

[2026-12-23] docs | AGENTS.md, README.ca.md, README.de.md, README.es.md, README.eu.md, README.fr.md, README.gl.md, README.it.md, README.md, README.pt.md, docs/assets.md, docs/harnesses.md, docs/programming-concepts.md, docs/upgrade-testing.md, spec/constitution/1-mission.md, spec/constitution/2-tech-stack.md, spec/constitution/5-validations.md, spec/constitution/6-screens.md, spec/constitution/7-platform-differences.md, spec/features/002-db-design/1-spec.md
- Sync all 9 READMEs with the current feature set (Photos library, calculator, quantity stepper, Money format, photo backup/vaults, metadata, selection UX), fix the six stale 1.2.0 version rows to 1.3.0, and refresh tech-stack, commands and project layout.
- Update AGENTS, tech-stack, mission, validation, screens and platform-difference docs for Expo 57.0.34, schema 11, current modules/repositories/limits, Photos, and remove stale web splash documentation.
- Refresh harness docs (sharp devDependency, tooling guards, generic E2E note), programming concepts (drawer, snake_case keys, FlatList, ScreenShell, CNG) and the database design spec to schema 11.

[2026-12-23] chore | AGENTS.md, ListlyApp/app.json, ListlyApp/package-lock.json, ListlyApp/package.json, ListlyApp/scripts/screenshots/fixture.json, ListlyApp/scripts/screenshots/manifest.mjs, ListlyApp/tests/database/upgrade.test.ts, ListlyApp/tests/tooling/screenshots.test.ts, README.ca.md, README.de.md, README.es.md, README.eu.md, README.fr.md, README.gl.md, README.it.md, README.md, README.pt.md, docs/harnesses.md, docs/screenshots.md, docs/upgrade-testing.md, spec/constitution/3-roadmap.md, ListlyApp/tests/fixtures/upgrade/v1.3.0.sql, images/screenshots/v1.3.0-*.png, images/screenshots/v1.4.0-*.png
- Bump the app to 1.4.0 (versionCode 5, iOS buildNumber 1.4.0) across app.json, package.json, package-lock.json and the 9 README version rows.
- Enrich the screenshot fixture to schema 11 with entity updated_at timestamps, 4 photo-bearing items / 3 distinct data-URI photos (one shared) and replace the book title with The Hitchhiker's Guide to the Galaxy.
- Add the Photos screen screenshot (07-e-photos), recapture the 24-screen v1.4.0 set, remove v1.3.0 images, and update READMEs, screenshot docs, AGENTS and harness baseline (406 files / 2639 tests).
- Add the frozen v1.3.0 schema-10 upgrade fixture and tests, update upgrade-testing docs and add the Release 1.4.0 roadmap entry.

[2026-12-23] docs | docs/upgrade-testing.md, docs/phone-testing.md, spec/constitution/3-roadmap.md
- Record the v1.4.0 EAS Android/iOS build IDs, artifact sizes and SHA-256 hashes.
- Record the in-place 1.3.0 to 1.4.0 upgrade and schema 10 to 11 verification, locked-list/photo/numeric checks and the 22 December real backup restore.
- Mark Release 1.4.0 as released in the roadmap and add the 1.4.0 phone run log.
