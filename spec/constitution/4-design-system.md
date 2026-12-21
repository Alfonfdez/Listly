# Design System

## Colors

### ColorPalette Interface
```typescript
interface ColorPalette {
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  primary: string;
  accent: string;
  green: string;
  red: string;
  star: string;
  warning: string;
  border: string;
}
```

### Dark Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `background` | `#0F172A` | Page background |
| `surface` | `#1E293B` | Cards, headers, elevations |
| `text` | `#E2E8F0` | Primary text |
| `textSecondary` | `#94A3B8` | Secondary text, labels |
| `primary` | `#22D3EE` | Accents, buttons, links |
| `accent` | `#A78BFA` | Details, highlights, hover |
| `green` | `#34D399` | Positive values, completed items |
| `red` | `#F87171` | Negative values, errors, delete |
| `star` | `#F9A825` | Pinned star indicator |
| `warning` | `#F9A825` | Caution actions (e.g. Merge, destructive confirmations) |
| `border` | `#334155` | Input borders, dividers |

### Light Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `background` | `#FFFFFF` | Page background |
| `surface` | `#F1F5F9` | Cards, headers, elevations |
| `text` | `#1E293B` | Primary text |
| `textSecondary` | `#64748B` | Secondary text, labels |
| `primary` | `#0891B2` | Accents, buttons, links |
| `accent` | `#7C3AED` | Details, highlights, hover |
| `green` | `#059669` | Positive values, completed items |
| `red` | `#DC2626` | Negative values, errors, delete |
| `star` | `#F59E0B` | Pinned star indicator |
| `warning` | `#F59E0B` | Caution actions (e.g. Merge, destructive confirmations) |
| `border` | `#E2E8F0` | Input borders, dividers |

### Usage Rules
- Always use tokens via `useConfig()` → `activeColors` (`c.background`, `c.primary`, etc.).
- Never hardcode hex values in components.
- Theme switchable from Settings (Dark / Light / System) with real-time switching.

## Typography

### Scaling System
- `useFontSize()` hook returns `fs(size)` that scales based on user preference.
- Factors: Small = x0.85, Medium = x1.0, Large = x1.15.
- All font sizes in the app must use `fs()` — never hardcoded values.
- The function rounds to the nearest integer to avoid sub-pixels.

### Font Sizes by Element

| fs(N) | Usage | Examples |
|-------|-------|----------|
| `fs(11)` | Auxiliary text, small labels | char counters, hint text |
| `fs(12)` | Badges, metadata, secondary labels | progress counts, error messages |
| `fs(13)` | Secondary labels, hints | progress text, empty-state hints |
| `fs(14)` | **Standard** — body text, names, buttons | list names, buttons, modals |
| `fs(15)` | List item names, search input | item names, SearchBar |
| `fs(16)` | Screen titles, section headers | section headers |
| `fs(17)` | Stack navigator header titles | All `headerTitle` in AppNavigator.tsx |
| `fs(18)` | List/collection detail names, modal titles | header names, totals |
| `fs(24)` | Drawer title | "Listly" app name in the drawer header |

### Font Weights

| fontWeight | Usage | Examples |
|------------|-------|----------|
| `'500'` | Normal body text, item names | ItemRow names, list names |
| `'600'` | **Most used** — names, buttons, trigger text, headers | buttons, headerTitle, active tabs |
| `'700'` | Totals, modal titles, active labels | progress totals, modal titles |

## Icons
- **Library:** `@expo/vector-icons` (Ionicons)
- **Usage:** `Ionicons` used throughout the app.
- **List icons:** defined in `constants/listIcons.ts` (`LIST_ICONS`), reused by collections.
- **Quick colors:** defined in `constants/listColors.ts` (`QUICK_COLORS`).
- **Type identity:** the collection identity icon is `albums-outline`; lists use `list-outline`.
- **Entity icon badges:** the icon sits in a **solid circle of the entity colour**, and the glyph is white or near-black (`#0F172A`) chosen by WCAG contrast (`contrastInk`), so light colours (amber, lime) stay readable in both themes. Grid cards and list rows use the same 40px circle; detail headers, pickers and the create/edit preview use the same rule. A 1px `withAlpha(textSecondary, 25)` hairline keeps the circle visible when the entity colour is close to the page.
- **Colour swatches:** the selected check and the “more” glyph use the same contrast ink instead of a fixed white.
- **Collection pill:** a list row shows its collection as a pill filled with the collection colour, with the collection icon and name in `contrastInk(collection.color)` (never colour-on-tint text, which is unreadable for light colours). Height follows the caption line; long names ellipsize.
- **Locked lists:** no “Locked” text. A 16px lock badge (surface circle + border) sits on the bottom-right of the 40px entity icon badge, the progress line is hidden but keeps its height, and the tile's accessibility label gains the locked state. The list detail unlock screen keeps its explanatory lock view.

## Progress bars
- The list-detail header bars (item count and numeric value) fill with the list colour, adjusted to at least **3:1** against the theme background (`ensureContrast`) only when the colour is too close to the surface; the icon badge and the list name keep the exact colour.
- The track is a neutral `textSecondary` tint (20%) with a 1px `textSecondary` 40% border, 8px high with a 6px fill, so an empty bar is still visible in both themes for any list colour.

## Empty states
- The 64px icon, message and hint all use `c.textSecondary`, so the placeholder reads in both themes. Empty states never paint the icon with the entity colour (it can match the surface); the colour identity stays in the header badge and name.
- A no-results search state uses the same neutral `EmptyState` with a search glyph.
- Picker no-results: a compact centered inline state inside the picker scroll (not the full `EmptyState`), with the dialog's own 40px icon in `c.textSecondary`, `fs(14)`/500 message and `fs(12)` hint in `c.textSecondary`, `SPACING.xxl` vertical / `SPACING.lg` horizontal padding and `SPACING.sm` gap. The hint is shown only for searchable pickers; the block never uses `flex: 1` so it works with the keyboard-shrunk modal.

## Action buttons

### Header icon buttons
- 20px icon, 4px padding, `HIT_SLOP` (44px target), 8px gap, right-aligned under the progress bars.
- Direct header actions are the clipboard copies (*Copy list*, *Copy list with notes*) and the lock; anything that opens a picker, a confirmation or another screen lives in the *More actions* menu.
- Every icon-only button has an `accessibilityLabel`; the header never shows text labels.

### More actions menu
- One row per action: 36px tinted badge (`withAlpha(tone, ALPHA_TINT)`), label `fs(15)`/600 and a one-line description `fs(12)`/500 in `c.textSecondary`.
- Order: **Move to collection → Copy items → Duplicate list → Merge into… → Delete list** (reversible first, destructive last).
- Tones: Move `c.textSecondary` (neutral), Copy `c.primary`, Duplicate `c.accent`, Merge `c.warning`, Delete `c.red`.
- A row is hidden when the action cannot apply (move: nowhere to move; copy: no items or no other list; merge: cannot merge; duplicate: locked list). Delete is always available.

### Selection action bar
- Two rows: the count (`N selected`, `fs(14)`/600) sits alone on the first row, left-aligned; the actions sit on the second.
- Delete (filled red) is first at the left; Pin and Cancel keep their content widths on the right while they fit.
- If the natural widths do not fit the row (narrow screen, large text, long translation such as German *Anheftung aufheben*), every button switches to `flex: 1` and fills the row, Delete still first.
- Icons are 20px; at 0 selected the count and buttons stay visible but dimmed.

### Footer buttons
- One primary button per dialog; secondary (surface) for Cancel; an outlined red third button for an inline destructive trigger (e.g. *Delete item*); filled red only for the final destructive confirmation.
- Three-button footers pin the inline destructive trigger to the **left edge** as a 46px icon-only outlined red button (bin), with the action label kept for screen readers; Cancel and the primary action stay grouped on the right.
- Confirmations keep the standard pair: Cancel left, filled destructive confirm right.
- Destructive actions are never plain text: the inline trigger is an icon-only outlined red button, the confirmation is a filled red labeled button.
- Single-action dialogs use a neutral full-width close button (`ModalFooter closeLabel`), never a primary-filled button.
- Above an effective text scale of 1.5 the footer stacks its buttons full-width vertically (including the inline destructive trigger), so localized labels like Seleccionar/Cancelar never wrap mid-word.
- A running action shows a spinner inside the primary and disables both buttons.

## Modals

### Primitives
- `ModalShell` owns the overlay, card, keyboard lift and `maxHeight`; `PickerModal` adds the standard header + scroll + footer; `FullscreenViewer` is only for the note/photo viewers.
- Geometry: max width 380 (item form 400), padding 20 (item form 16), max height 70% (item form 90%), radius 16, fade animation.

### Standard header
- `ModalHeader` renders a centered lockup: tinted icon badge, then the title, with an optional centered subtitle underneath.
- Badge 32×32, radius 12, background `withAlpha(tone, ALPHA_TINT)`, Ionicon 18 in the tone colour, hidden from screen readers (the title is the dialog name).
- Title `fs(18)`/700, `numberOfLines={2}`, `textAlign: 'center'`; subtitle `fs(13)`/500 in `c.textSecondary`, centered.
- Two-line titles: the badge is vertically centered with the title block (for a wrapped title it sits in the middle of the two lines); the title lines stay centered.
- Tones: `primary` (default), `accent`, `warning`, `danger`, `neutral`. The header icon mirrors the action: merge/lock warn, deletes are red, duplicate is accent, copy/move/options are primary/neutral.

### Icons per dialog
| Dialog | Icon | Tone |
|---|---|---|
| More actions | `ellipsis-horizontal` | neutral |
| Copy items / list picker | `duplicate-outline` | primary |
| Move to collection | `albums-outline` | primary |
| Merge into… (picker + confirm) | `git-merge-outline` | warning |
| Sort / language / currency / separator | `swap-vertical` / `language-outline` / `cash-outline` / `calculator-outline` | primary |
| Item form add / edit | `add-circle-outline` / `create-outline` | primary |
| Lock / change passphrase | `lock-closed-outline` / `key-outline` | primary |
| Remove lock confirmation | `lock-open-outline` | warning |
| Color picker | `color-palette-outline` | primary |
| Add chooser | `add-circle-outline` | primary |
| Photo source | `image-outline` | primary |
| Confirm delete (item, selection, list, collection) | `trash-outline` | danger |
| Delete all / factory reset | `warning-outline` | warning |
| Vault unsupported info | `lock-closed-outline` | primary |

### Picker confirm state
- `OptionPickerModal` (language, currency, decimal separator, sort and per-list currency/format) confirms only a changed, visible option: Select is disabled when the draft equals the current value, when the search hides the draft, or when no options are visible. Cancel stays available.
- The selected row's radio/tint communicates the current value; the Select button communicates a pending change, not the current selection.
- Searchable pickers keep the search field fixed below the header (`PickerModal` `top` slot, outside the `ScrollView`); option rows and the no-results state scroll beneath it, so the search stays reachable on long lists.
- On open, the selected option is scrolled into view only when it is outside the picker viewport: centered when possible, clamped to the content bounds, instant (`animated: false`) and once per open. Already-visible rows do not move; later search/selection changes do not re-trigger it. `useSelectedOptionScroll` owns the selected-row/viewport/content measurements and scroll callbacks; `OptionPickerModal` wires them to the selected row and `PickerModal`.
- Picker open reset is synchronous during render (empty query + current selection), so reopening after a search never renders a stale filtered list; the pending scroll also waits until the measured content height covers the selected row before consuming, so layout event order cannot lose it.

### Viewers
- `NoteViewer` and `PhotoViewer` stay fullscreen: no title header, backdrop tap or X closes them.

## Typography and sizes
- **Type scale:** `TYPE_SCALE` in `src/constants/typography.ts` names the shared font roles — `micro` 11, `caption` 12, `label` 13, `body` 14, `control` 15, `subtitle` 16, `heading` 18. Components pass `fs(TYPE_SCALE.<role>)`; one-off sizes stay literal. `tests/tooling/typeScale.test.ts` fails if a mapped literal reappears.
- **Money units:** `MINOR_UNITS = 100` and `DECIMALS = 2` in `utils/numeric.ts` replace the money literals in parsing and formatting.
- **Modal presets:** `MODAL_SIZES` (360 / 380 / 400), `MODAL_PADDING` (16 / 20 / 24), `MODAL_OVERLAY_PADDING` (0 / 24 / 32) and `MODAL_MAX_HEIGHT` (`70%` / `90%`) live in `componentStyles.ts`; dialogs take a preset instead of raw numbers.

## Layout & Spacing
- **Screen padding:** `paddingHorizontal: 12`
- **Section spacing:** `marginTop: 8` for section titles; `gap: 12` between grid items
- **Border radius:** `10` for inputs/buttons, `12` for cards, `16` for modals, `999` for pill/circle
- **Grid gap:** `12` for icon/color grids

## Forms: counters and validation
- **Counters:** a field with a maximum length shows `current/max`. If it has a label, the counter is right-aligned in the label row (`FormField right`); label-less inline inputs (list-detail add bar) keep it under the input. `CharCounter` is muted/500 normally and red/700 at or over the limit.
- **Red border:** every invalid field gets `c.red` as its border color, in every form type.
- **Message placement:** every form shows the message **inline under the invalid field** (red, `role="alert"`, polite live region). There is no hint band above the submit button: with the keyboard open it sat below the fold. The inline add bar shows the message above its input row.
- **Implementation:** inline errors render through `FieldError` (colour/size/alert role owned by it; callers pass layout only) and the red border comes from `fieldBorderColor(colors, invalid)` in `componentStyles`.
- **Which field turns red:** mark the field the user must fix (e.g. the lock modal reds only the passphrase, confirm or current field for its specific error).
- **Focus ring (web):** the platform focus ring is kept, not restyled. It is painted *outside* the field, so a `ScrollView` holding full-width fields must leave ~4 px of horizontal room inside its clip (the item modal does this with a negative `marginHorizontal` plus matching content padding); otherwise the ring's left and right sides are cut off. Do not wrap full-width fields in a horizontally clipping container without that room.

## Header
- Stack navigator header titles are centered (`headerTitleAlign: 'center'` in `screenOptions`).
- Drawer screens show the hamburger on the left.

## Shared vocabulary
- **Routes:** `ROUTES` in `constants/types.ts` mirrors `RootStackParamList` (`satisfies`), so navigation uses constants and a typo fails typecheck. `Main` (the drawer wrapper) stays literal because it is not a stack route.
- **Icons:** `ICONS` in `constants/icons.ts` is the single source for icon names — navigation screens, the drawer, settings rows, pickers, state icons (star/check/close) and photo actions all use it.
- **Enums:** `ENTITY_KINDS`, `TILE_LAYOUTS`, `VAULT_MODES` and `CONFIRM_ACTIONS` follow the same key = value pattern; `LIST_KINDS` also drives the repository and Drizzle defaults.
- **Flags and updates:** booleans stored in `pinned`/`checked` go through `toFlag()`; repository updates build their partial row with `pickDefined()` (only `undefined` is dropped).
- **Palettes:** `constants/listColors.ts` defines the quick colours once as `{ value, label }` pairs and derives `QUICK_COLORS`/`QUICK_COLOR_LABELS`; `constants/flagColors.ts` holds every flag colour used by `FlagIcon`.

## No External UI Library
- Styles using React Native's `StyleSheet.create()`.
- No Tailwind, no NativeBase, no React Native Paper.