# Listly

[Español](README.es.md) · [Català](README.ca.md) · [Galego](README.gl.md) · [Euskara](README.eu.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md) · [Italiano](README.it.md)

**Listly** is a local-first list manager for everyday things. Create as many lists as you need — shopping, tasks, packing, pantry stock — organize them into collections, and check items off as you go. Lists can be plain checklists or numeric lists that track an amount and quantity per item with a running total.

Everything runs **on-device**: your data lives in a local SQLite database (sql.js + IndexedDB on the web), nothing leaves your phone, and there is no account or subscription required.

| | |
|---|---|
| **Platforms** | iOS, Android, and Web |
| **Version** | 1.4.0 |
| **Languages** | English, Spanish, Catalan, Galician, Basque, French, German, Portuguese, Italian |
| **Data** | 100 % local (SQLite on native, sql.js + IndexedDB on web) |
| **Themes** | Dark, Light, and Automatic (follows the system) |

## Features

- **Lists** — create as many lists as you like, each with its own icon and color, and pick between two kinds of list: **Standard** checklists or **Numeric** lists with an amount and quantity per item.
- **Items** — add items quickly from the bottom bar, check them off, and open an item to add a **note** or a **photo** (gallery on every platform, camera on iOS and Android).
- **Numeric lists** — give each item an amount and a quantity; the list header shows a **value progress bar** (always visible, e.g. `3.20 / 22.17 · 14.43 %`) and each item shows its line total (amount × quantity). Tapping an item's amount when it is empty or `0.00` clears the field so you can type a price straight away, adjust quantities with the stepper or keyboard, and use the built-in **calculator** for quick sums.
- **Collections** — group lists into collections (folders) such as *Home* or *Work*, and drag a list onto a collection to move it in.
- **Drag & drop** — reorder lists and items by long-press and drag; persisted through a `position` column.
- **Locked lists** — protect a list with a passphrase; its items are encrypted **on-device** with AES-256-GCM. If you forget the passphrase there is no recovery.
- **Duplicate, copy & merge** — duplicate a whole list, copy a list with or without its notes, copy selected items into another list, or merge items into another list. Copying a numeric list also includes each item's amount × quantity = line total and the Total/Done sums.
- **Sorting** — sort a list manually, by name, or by the time each item was added, ascending or descending.
- **Select mode** — enter select mode from the header to pick everything visible with **Select all / Deselect all**, then bulk-delete items, lists, collections or photos in one go; selection and select-all act only on the filtered visible set.
- **Search** — filter lists, collections, items and photos from the header search; multi-term queries match across list names and item names, and the in-field clear button resets the query without closing search.
- **Photos library** — browse every item photo by collection and list, with a summary of total size and backup usage, missing-reference cleanup, search, shared-owner details, a fullscreen viewer and bulk selection/delete.
- **Settings** — theme, text size, language, **Money format** (currency and decimal separator), per-screen layouts (grid or rows), and per-list-kind optional fields (notes and photos on the item display and the edit screen).
- **Data backup** — export and import a JSON snapshot that embeds resized photos and encrypted vaults (up to 100 MB), with guarded delete-all and factory-reset actions.
- **Metadata** — edit forms show Created and Updated timestamps for lists, collections and items.

## Screenshots

![Home screen](images/screenshots/v1.4.0-01-a-home-empty.png)<br>*Home screen before any collection or list exists.*<br><br>
![Home with data](images/screenshots/v1.4.0-01-b-home.png)<br>*Home with two collections and standalone lists, with per-collection progress.*<br><br>
![Hamburger menu](images/screenshots/v1.4.0-02-hamburger.png)<br>*Drawer with Home, Collections, Lists, Photos, and Settings — and the app version at the bottom.*<br><br>
![Create list](images/screenshots/v1.4.0-03-create-list-v2.png)<br>*Create a list: name, kind (Standard or Numeric), icon, and color.*<br><br>
![List detail](images/screenshots/v1.4.0-04-a-list-detail.png)<br>*A standard list with checked items, notes, a photo, the sort control, and batch actions — the list header stays pinned while you scroll.*<br><br>
![Numeric list](images/screenshots/v1.4.0-04-b-numeric-list.png)<br>*A numeric list with a value progress bar, line totals, and the amount/quantity row.*<br><br>
![Edit list](images/screenshots/v1.4.0-05-edit-list-v2.png)<br>*The Edit list screen: rename, change kind, icon and color, and move the list to a collection.*<br><br>
![Add item expanded](images/screenshots/v1.4.0-06-a-add-item-expanded-v2.png)<br>*The add bar expanded to attach a note and photos to the new item.*<br><br>
![Edit item](images/screenshots/v1.4.0-06-b-item-edit-v2.png)<br>*Editing an item: a two-line name, a note, and photos.*<br><br>
![Lists](images/screenshots/v1.4.0-07-a-lists.png)<br>*The Lists screen, showing collection membership and per-list progress.*<br><br>
![Collections](images/screenshots/v1.4.0-07-b-collections.png)<br>*The Collections screen.*<br><br>
![Collection detail](images/screenshots/v1.4.0-07-c-collection-detail.png)<br>*A collection with its member lists.*<br><br>
![List actions](images/screenshots/v1.4.0-07-d-list-actions.png)<br>*The list actions menu: copy items to another list, move to a collection, merge, duplicate, or delete the list.*<br><br>
![Photos library](images/screenshots/v1.4.0-07-e-photos.png)<br>*Photos: library summary, collection/list bands and photo thumbnails.*<br><br>
![Lock list](images/screenshots/v1.4.0-08-a-lock-list.png)<br>*Locking a list with a passphrase.*<br><br>
![Locked list](images/screenshots/v1.4.0-08-b-locked-list.png)<br>*A locked list, waiting for the passphrase.*<br><br>
![Select mode](images/screenshots/v1.4.0-09-select-mode.png)<br>*Select mode with the bottom action bar.*<br><br>
![Settings](images/screenshots/v1.4.0-10-a-settings.png)<br>*Settings: Appearance, Regional, Personalization, and Data.*<br><br>
![Appearance settings](images/screenshots/v1.4.0-10-b-appearance.png)<br>*Appearance: theme and text size.*<br><br>
![Regional settings](images/screenshots/v1.4.0-10-c-regional.png)<br>*Regional settings: language.*<br><br>
![Language picker](images/screenshots/v1.4.0-10-d-language.png)<br>*The language picker with all nine languages and their flags.*<br><br>
![Currency picker](images/screenshots/v1.4.0-10-e-currency-picker.png)<br>*The currency picker: every supported currency with its symbol, searchable.*<br><br>
![Personalization settings](images/screenshots/v1.4.0-10-f-personalization.png)<br>*Personalization: layouts per screen and optional fields per list kind.*<br><br>
![Data settings](images/screenshots/v1.4.0-10-g-data.png)<br>*Data: export/import and the guarded delete and reset actions.*<br><br>

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native with Expo (SDK 57) |
| Language | TypeScript |
| Navigation | React Navigation (Stack + Drawer) |
| Icons | @expo/vector-icons (Ionicons) |
| Drag & drop | react-native-sortables |
| Color picker | reanimated-color-picker |
| Encryption | quick-crypto (AES-256-GCM for locked lists) |
| Persistence | SQLite (expo-sqlite) on native, sql.js (WASM) + IndexedDB on web |
| ORM | Drizzle ORM (query builder over a shared `DatabaseHandle`) |
| Validation | Zod schemas as single source of truth for stored rows |
| Web | react-native-web |
| State | Context API (AppContext + ConfigContext + ToastContext) |
| Photos | expo-image-picker, expo-image-manipulator, expo-file-system |
| Backup | expo-sharing, expo-document-picker, local listly-share module |
| i18n | Custom system (en, es, ca, gl, eu, fr, de, pt, it) |

## Development

This section is for contributors and for anyone who wants to run, fork, or extend the app.

### Requirements

- Node.js 20+ (Node 24 recommended)
- npm
- An optional Android emulator (the `android/` folder is generated by CNG — see below)

### First time after cloning

```bash
cd ListlyApp
npm install
npx expo start
```

This starts Metro Bundler. Then:

| To view on… | Do this |
|---|---|
| **Browser** | Open http://localhost:8081 or run `npx expo start --web` |
| **Android (emulator)** | Run `npx expo run:android` |
| **iOS (simulator)** | Run `npx expo run:ios` (macOS only) |

> Note: locked lists and the share sheet rely on native modules, so use a development or release build rather than Expo Go.

### Commands

| Command | Description |
|---|---|
| `npm start` | Start Expo in dev mode |
| `npm run web` | Start and open in browser |
| `npm run android` | Start on Android emulator |
| `npm run ios` | Start on iOS simulator (macOS only) |
| `npm run typecheck` | TypeScript check (`tsc --noEmit`) |
| `npm run lint` | ESLint through `expo lint` |
| `npm test` | Run the Vitest suite |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run test:all` | typecheck + lint + tests (the full local gate) |
| `npm run screenshots` | Capture the release screenshot set (Playwright) |
| `npm run i18n` | Manage translation keys across all 9 language packs |

### Testing

- **Unit / integration** — Vitest. The suite covers the database repositories on both SQLite backends (native + sql.js), backup round-trips, encryption, and components rendered with `@testing-library/react-native`.
- **Web verification** — the acceptance criteria of each feature are verified in a real browser at 375px with Playwright.
- The CI pipeline runs the full `npm run test:all` gate on every push and pull request to `develop` and `main`.

> **Local gate:** a change is only done when `npm run test:all` passes.

### Project layout

```
ListlyApp/
  modules/       — local Expo module (listly-share)
  patches/       — patch-package native fixes
  scripts/       — asset, i18n, screenshot and fixture tooling
  src/
    components/    — reusable UI components
    constants/     — themes, types, colors, icons
    context/       — AppContext, ConfigContext, ToastContext (global state)
    database/      — SQLite/sql.js engines, repositories, migrations, Drizzle schema
    hooks/         — custom hooks
    i18n/          — translations (en, es, ca, gl, eu, fr, de, pt, it)
    navigation/    — AppNavigator (Drawer + Stack)
    screens/       — screen components (PascalCase)
    utils/         — formatters, search, numeric, photos, platform
```

### Database

- One engine interface (`DatabaseHandle`) on all platforms: expo-sqlite on native, sql.js (WASM) with IndexedDB persistence on web.
- The schema is created from a canonical `createSchema` and versioned with `PRAGMA user_version`; migrations run once, inside a transaction.
- Repositories are written with the Drizzle query builder over the shared handle; stored rows are validated with Zod schemas.
- On web the exported SQLite bytes are persisted to IndexedDB, so the same data outlives reloads.

### Generating an Android APK / AAB (EAS Build)

**Listly** ships with EAS Build, which manages the Android signing key so consecutive releases share one signature and update in place. Requires an Expo account and the EAS CLI:

```bash
npm install -g eas-cli
eas login
cd ListlyApp
```

| Profile | Command | Output |
|---|---|---|
| Development | `eas build --profile development` | dev-client build (internal) |
| Preview | `eas build --platform android --profile preview` | installable APK (internal) |
| Production | `eas build --platform android --profile production --no-wait` | publishable AAB (store) |

The `production` profile in `eas.json` uses `"distribution": "store"` and `"buildType": "app-bundle"`, producing an AAB for store submission. `cli.appVersionSource` is `"local"`, so the version metadata is read straight from `app.json` — **bump `android.versionCode` (integer, strictly increasing) and `ios.buildNumber` for every release**. EAS generates and stores the release keystore on first production build; back it up with `eas credentials` and never commit it (keystores are gitignored).

For a quick local smoke test you can still build a debug-signed APK from the generated native folder (this uses a different, debug signing key — not for distribution):

```bash
cd ListlyApp
npx expo prebuild --platform android   # regenerate native project after assets/config changes
cd android
./gradlew assembleRelease   # APK → app/build/outputs/apk/release/app-release.apk
```

### Methodology

This project uses **Specification-Driven Development (SDD).** Specs live in `spec/` and are the single source of truth — what to build is defined first in `1-spec.md` docs, then implemented, then verified against the acceptance criteria. The roadmap is tracked in `spec/constitution/3-roadmap.md`.

## License

Listly is licensed under the MIT License — see the [LICENSE](LICENSE) file.
