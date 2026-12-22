# AGENTS.md — Listly
- Project built using Specification-Driven Development (SDD). The spec/ folder is the single source of truth.

## IMPORTANT RULES
- Apply project skills (.agents/skills/).
- If asked about the code, only respond: take no action and make no changes.
- Do not paint code in the terminal while generating code.
- Work only within that folder.
- English content, English code.
- The agent always communicates in English.
- If asked for a commit message, the agent only returns the summary in standard git format. Never executes commit, push, pull, fetch, or checkout — the developer does it manually.

## TECH STACK
- React Native 0.86.3 + Expo SDK 57 (`expo@57.0.34`)
- TypeScript strict mode, no `any`
- Drizzle ORM (query builder over a shared `DatabaseHandle`; no `drizzle-kit`, migrations stay on `PRAGMA user_version`)
- Zod 4 (`src/database/schemas.ts`) — single source of truth for row shapes, `z.infer` types, read-path validation
- SQLite (native, expo-sqlite) / sql.js WASM (web, persisted to IndexedDB) — same schema and repositories on both platforms
- React Navigation 7 (Native Stack + Drawer)
- Context API for global state
- Platforms: iOS, Android, Web

## ENVIRONMENT
- Host: Windows, PowerShell 5.1 shell. There is NO ripgrep in the shell — use the grep/glob/read tools for searching.
- **Never write non-ASCII text through the shell**: PowerShell here-strings, pipes and `>` redirects re-encode with the console codepage and turn accents/dashes into `?` or mojibake. Write such files with the Write/Edit tools (UTF-8), or put the text in a JSON/values file written with Write and let a script read it. `scripts/i18n.mjs` only edits `src/i18n/*.ts` — never the READMEs or other files.
- **Never rewrite JSON/config files through PowerShell either**: PS 5.1 `Set-Content -Encoding utf8` prepends a BOM (EF BB BF), and Expo then fails with `JsonFileError: Error parsing JSON`. Use the Write/Edit tools or Node. `npm run lint` (ESLint `unicode-bom`) and `tests/tooling/noBom.test.ts` reject BOMs across source, config and docs.
- `opencode.jsonc` is gitignored (it contains the Context7 API key). A secret-free `opencode.example.jsonc` is committed as a template.
- Web verification uses the Playwright MCP browser against the Expo web dev server at `http://localhost:8081`.
- Dev-server lifecycle: start `npx expo start --web` (port 8081) in the background, poll the URL until it serves HTML, and always terminate it when done (free port 8081). Concrete commands are in `docs/harnesses.md` and the `verification-loop` skill.

## GIT WORKFLOW
- `main` — stable releases only, merged from `develop`
- `develop` — active development branch
- Feature branches: `feature/NNN-description` off `develop`, merge back via PR
- Never commit directly to `main` or `develop` — the GitHub branch rulesets require a PR (with approval) for every change.
- The agent always suggests a branch name for each implementation (see COMMIT CONVENTION -> After every implementation)
- The agent never creates or switches branches — the developer does. If the developer explicitly says "do not create a branch" for a task, follow that instruction.

## COMMIT CONVENTION
Conventional Commits format:
```
<type>(<scope>): <description>
```
Types: `feat`, `fix`, `refactor`, `docs`, `style`, `test`, `chore`
- Scope is optional (e.g., `feat(lists):`, `fix(home):`)
- Description in English, imperative mood, lowercase, no period
- Max 50 chars for subject line

### After every implementation
- Before reporting done, inspect the work with read-only `git status --short`,
  `git diff --stat` and `git diff --cached --stat`.
- Then reply with exactly two blocks, ready to copy-paste:
  1. **Branch:** the suggested branch name (`feature/NNN-description`,
     `fix/...`, `docs/...`, `refactor/...`).
  2. **Commit message:** Conventional Commit (subject <= 50 chars) whose body is
     a bullet list of the actual changes - behaviour, files, tests - never a
     generic summary:
     ```
     fix(scope): short imperative subject

     - What changed and why, one bullet per real change.
     - New/removed files and the tests that cover them.
     ```
  Nothing else: no PR title or PR description unless the developer asks for them.
- Name untracked paths the developer must `git add` (e.g.
  `?? ListlyApp/src/hooks/useFoo.ts`) and warn about anything already staged.
- Use repo-relative paths (`ListlyApp/src/...`, `spec/...`), never absolute paths.
- Never run the git write commands (`commit`, `push`, `pull`, `fetch`,
  `checkout`, `merge`, `rebase`, `tag`).

## CHANGELOG
Every code/asset change appends an entry to `docs/changelog.md`. **Always use the script** (never hand-edit):
```bash
node scripts/append-changelog.mjs --type <type> --files "<paths>" --bullet "<line>"
```
- `--type`: `+` (added), `~` (modified), `-` (removed), or `feat`/`fix`/`docs`/`refactor`/`style`/`test`/`chore`.
- `--bullet` repeatable (one line each); `--dry-run` to preview; `--date` optional.
- The script guarantees a blank line between entries, CRLF, and refuses to write if the existing tail looks truncated. See the `changelog` skill.

## RUN
```bash
cd ListlyApp
npx expo start
```

## BUILD & RELEASE (EAS)
The **official Android artifact** is an EAS Build; local `gradlew` is a dev smoke-test path only. iOS gets a **simulator** build for compile verification (not device-signed).

```bash
cd ListlyApp
npx eas-cli login                     # once
npx eas-cli init                      # once — writes extra.eas.projectId into app.json
npx eas-cli build --platform android --profile preview   # installable APK (internal)
npx eas-cli build --platform android --profile production --no-wait  # store AAB
npx eas-cli build --platform ios --profile preview-simulator         # simulator .tar.gz (compile check only)
```
- `ListlyApp/eas.json` defines four profiles (`development`, `preview`, `preview-simulator`, `production`) with `cli.appVersionSource: "local"` — EAS reads `version` / `android.versionCode` / `ios.buildNumber` straight from `app.json`.
- **Simulator builds are a profile, not a flag**: `preview-simulator` extends `preview` with `ios.simulator: true`. The artifact is a `.tar.gz` for the iOS Simulator; it is not signed for devices and cannot be installed on an iPhone.
- **Bump `android.versionCode` (and `ios.buildNumber`) for every release**: `versionCode` must strictly increase or Google Play rejects the upload; it is what makes an update install *over* the previous one.
- **Signing keys are managed by EAS** (generated on the first production build and stored on Expo's servers for the project's `projectId`), so consecutive releases share one signature and update in place — no uninstall. Keep an offline backup: `npx eas-cli credentials` → Android → download the keystore + passwords. Never commit a keystore (`.jks`/`.p12`/`.key` are gitignored; `.easignore` also excludes them).
- A locally built `gradlew assembleRelease` APK is signed with the **debug** keystore (`app/build.gradle` uses `signingConfigs.debug`), so it has a different signature than the EAS release — use it only for local smoke tests, and expect to uninstall the debug APK before installing an EAS build.
- **No Google Play production AAB** unless the developer explicitly asks: the GitHub release APK (EAS `preview`) is the distribution path.
- **Android auto-backup stays off** (`expo.android.allowBackup: false` in `app.json` → `android:allowBackup="false"` in the packaged manifest). The SQLite database is app-private, so with Android's default `true` the OS cloud backup copied it and **restored it on reinstall**, which brought a previous install's data back into a fresh install (and could undo an in-app factory reset). With it off a reinstall starts empty; data moves only through Settings → Data → Export/Import. Changing the flag needs `npx expo prebuild --platform android` (the generated `android/` is gitignored) and a new build.

### Local dev build (icons/splash regeneration)
```bash
cd ListlyApp
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease   # APK → app/build/outputs/apk/release/app-release.apk
```
- `ListlyApp/android/` is a **generated** native project (gitignored). Expo copies `assets/*` and the `app.json` icon/splash config into native resources (`res/mipmap-*/ic_launcher*.webp`, `res/drawable-*/splashscreen_logo.png`) **only during `expo prebuild`**.
- **After changing `assets/` or the icon/splash config in `app.json`, run `npx expo prebuild --platform android` before building** — otherwise the APK keeps the stale icons/splash (Gradle won't regenerate them).
- **After bumping `version` / `android.versionCode` / `ios.buildNumber` in `app.json`, run `npx expo prebuild --platform android` before a local `gradlew assembleRelease`** — `android/app/build.gradle` keeps the version captured by the last prebuild, so the APK would still install as the old `versionName`/`versionCode` (EAS is unaffected: it regenerates the native project on every build).
- Web favicon is injected only at export time: `npx expo export --platform web` (dev `expo start --web` serves no favicon).

## LINT / FORMATTING
```bash
npm run lint       # expo lint . --max-warnings 0 (src, tests, scripts, configs)
npm run lint:fix   # the same with --fix (indent, quotes, commas, EOL)
```
- Formatting is **machine-enforced**: 2-space indent (`case` one level deeper), single quotes, double JSX quotes, semicolons, trailing commas in multiline literals, no trailing spaces, a final newline, no BOM. `.editorconfig` mirrors it; ESLint is the gate.
- `eslint-plugin-boundaries` enforces the layer import rules (`constants` → `utils` → `i18n` → `database` → `context` → `hooks` → `components` → `screens` → `navigation`).
- Deprecated APIs **fail the gate**: type-aware `@typescript-eslint/no-deprecated` runs on `src/**` and `tests/**`, so anything marked `@deprecated` in its types (e.g. Vitest's `toThrowError`, `toBeCalled*`, `toReturn*` aliases) must use the replacement. One inline suppression exists in `FlagIcon.web.tsx` (react-native-svg merges the deprecated transform `x`/`y` into `Rect`'s shape props).
- The deprecated `pointerEvents` JSX prop is banned by `no-restricted-syntax`; set `pointerEvents` in `style` instead.
- Node scripts are linted with Node globals; tests get a test-only React override.
- Run `npm run lint:fix` before committing style changes; never hand-fix indentation. `npm run lint` must report **0 problems and 0 warnings**.

## SCREENSHOTS
```bash
cd ListlyApp
npm run screenshots                        # full v1.4.0 set into images/screenshots/
npm run screenshots -- --only 03-create-list   # one screen (imports the fixture when needed)
npm run screenshots -- --no-server             # reuse a dev server already on :8081
```
- The harness (`scripts/screenshots/capture.mjs` + `manifest.mjs` + `fixture.json`) starts Expo web on 8081 with `--clear`, imports the fixture through Settings -> Data -> Import, captures 24 screens at 375x812 (DPR 1, English, dark) and always stops the server it started.
- **Bump the version first** (`app.json` `version` / `ios.buildNumber` / `android.versionCode`, `package.json` / `package-lock.json`, the 9 README version rows) **and** `SET` in `manifest.mjs`: the drawer footer renders the app version, so a capture taken before the bump shows the old one.
- Filenames are `<set>-<key>.png` (`v1.4.0-01-a-home-empty.png`). The 9 READMEs must reference the same files in manifest order; `tests/tooling/screenshots.test.ts` enforces it and validates the fixture.
- `scripts/screenshots/fixture.json` is a real Listly backup (schema 11) with fixed dates, entity `updated_at` values and enriched data-URI photos; keep ids/FKs/config keys consistent. See `docs/screenshots.md`.

## VERIFICATION
- A change is only "done" when `npm run test:all` passes (typecheck + lint + tests).
- Changes to `src/utils/` or `src/database/` logic must include or update tests.
- A feature's "verification" task is done only via the `verification-loop` skill: run `test:all`, boot `npx expo start --web`, then check the spec's acceptance criteria in a real browser (viewport 375px for mobile criteria).
- Criteria that cannot be checked on web (e.g. camera capture) are reported as "not checkable on web", never marked done.
- Spec-docs convention: a code change updates only `spec/features/<NNN>/1-spec.md` (requirement bullets) + `spec/constitution/3-roadmap.md` (entry + Status), and flips the feature's acceptance criteria `[ ]` → `[x]` after verification. Never edit `2-plan.md` or `3-tasks.md` for feature updates. New feature folders must seed all three docs (`1-spec.md`, `2-plan.md`, `3-tasks.md`) at creation.

## DATABASE
- One `DatabaseHandle` interface on all platforms (`src/database/types.ts`); `engine.ts` (native) / `engine.web.ts` (web) select the engine.
- The migration chain lives in `src/database/migrations/index.ts`: `MIGRATIONS` is an ordered list of `{ version, run }` steps and `SCHEMA_VERSION` (11; 10 added per-list currency/format, 11 added entity `updated_at`; 9 was v1.0.0) is the version this build writes to `PRAGMA user_version`.
- **Never drop a database at or above `RELEASED_BASELINE` (9).** Bumping `SCHEMA_VERSION` means appending one idempotent step to `MIGRATIONS`; `tests/database/migrations.test.ts` fails if the chain does not end at `SCHEMA_VERSION`. Only pre-release databases (`1..8`) are rebuilt.
- `tests/fixtures/upgrade/v1.0.0.sql` is a frozen v9 snapshot; `tests/database/upgrade.test.ts` proves an upgrade keeps every row. See `docs/upgrade-testing.md`.
- Drizzle schema in `src/database/drizzle/schema.ts`; repositories written with the Drizzle query builder.
- Every stored row is validated at the storage boundary with Zod (`src/database/schemas.ts`); `src/database/types.ts` re-exports the `z.infer` types.
- Repositories: list, item, itemPhoto (photo references/rewrite), config, collection, vault.

## I18N
- Languages: English, Spanish, Catalan, Galician, Basque, French, German, Portuguese, Italian (en, es, ca, gl, eu, fr, de, pt, it).
- `t()` returns the language object.
- All UI strings go through `src/i18n/`; every pack is typed against `en`'s `Translations`, so key parity is enforced at typecheck (plus `tests/i18n/parity.test.ts` and the encoding guard in `tests/i18n/encoding.test.ts`).
- i18n key naming: `snake_case` (e.g. `home_empty`, `settings_title`).

## I18N KEYS
Every key must exist in all nine language files with the same key set. **Always use the script** (never hand-edit the nine files):
```bash
npm run i18n -- list --check                                        # key counts + parity problems
npm run i18n -- list --key home_                                    # show matching keys per language
npm run i18n -- add --key foo --value "Foo" --after bar --dry-run
npm run i18n -- add --key foo --values-file keys.json --after bar
npm run i18n -- set --key foo --value "Foo" --lang es
npm run i18n -- remove --key foo
```
- `--values-file` takes a JSON object keyed by language code; use it for anything containing a quote, backslash, `$` or backtick (never `--value` on the command line).
- The script is all-or-nothing, keeps comments/sections/CRLF, and writes UTF-8; it is covered by `tests/tooling/i18n.test.ts`.
- After any i18n change run `npm run test:all` (the parity + encoding tests must pass).

## PROJECT STRUCTURE
```
ListlyApp/
  modules/         — local Expo module (listly-share)
  patches/         — patch-package native fixes
  scripts/         — assets, i18n, screenshots and fixtures
  src/
    components/    — Reusable UI components
    constants/     — Themes, types, colors, icons, layout, typography
    context/       — AppContext, ConfigContext, ToastContext (global state)
    database/      — Drizzle schema, Zod schemas, repos, migrations, types
    hooks/         — Custom hooks
    i18n/          — Translations (en, es, ca, gl, eu, fr, de, pt, it)
    navigation/    — AppNavigator (Drawer + Stack)
    screens/       — Screen components (PascalCase)
    utils/         — Formatters, search, numeric, photos, platform, validation
```

## NAMING CONVENTIONS
- Screens: `PascalCaseScreen.tsx` (e.g., `ListDetailScreen.tsx`)
- Components: `PascalCase.tsx` (e.g., `ItemRow.tsx`)
- Repositories: `camelCaseRepo.ts` (e.g., `listRepo.ts`)
- Hooks: `useHookName.ts` (e.g., `useListsView.ts`)
- i18n keys: `snake_case` (e.g., `home_empty`, `settings_title`)