# 003 — List detail screen

- **Objective**
  List detail — shows the items of a single list with a checkbox per item (toggle done/undone), a progress indicator, inline add for new items, and edit/delete for existing ones. Opened from the Home grid (route param `{ listId }`).

---

## Functional requirements

### 1. Header
- In-screen header with:
  - **Title row:** the list icon, the list name (theme text color, up to **2 lines**, ellipsizing at the tail), and the circular edit button.
  - **Actions row:** the copy / copy-with-notes / copy-to-list / lock actions, right-aligned under the title.
  - **Item count row:** the `N/total` counter (`home_progress`, computed from `items` with `checked = 1`) on the left and its percentage on the right (2 decimals, list separator), followed by the count bar.
  - **Value row (numeric lists):** the done/all amount on the left and its percentage on the right, followed by the value bar.
- Both counter rows start at the same left edge (full header width) and their percentages align at the same right edge.
- The item count percentage uses the active decimal format (list override or global) for every list; the value percentage does the same on numeric lists.
- The icon badge, progress bars and empty-state icon keep the list color; the name and action icons use the theme text color (`c.text`) so long names and buttons stay readable with any list color in both themes.
- Native stack header stays "Listly" (default); the list identity lives in the screen body.

### 1b. Sticky top area
- The header (icon, name, count bar, and — on numeric lists — the value bar), the transient notices, and the batch toolbar stay **fixed** above the scrolling item list, so tapping items always keeps the list identity, progress bars, and batch actions in view.
- The area sits **above** the pinned add/selection bar. On Android, while the keyboard is open, the whole body keeps its `paddingBottom = keyboard height` (feature added with the add bar), so the sticky area is pushed up and stays above the bottom bar, never hidden behind the keyboard.
- Always visible (no collapsing header); the item list scrolls in the remaining space below it.

### 2. Item list
- Items ordered by `position`.
- Each row: checkbox (Ionicons circle → checkmark-circle when done), item name (secondary color + a faint green row tint when `checked = 1`; no strikethrough; wraps to up to **2 lines** before ellipsizing), a tappable note preview when the item has a `note` (up to **3 lines**, then ellipsized), and a circular edit button.
- Tapping the note preview opens the full note viewer; it closes with the X button **or by tapping outside** the note card (the shared viewer's backdrop).
- Tapping a row toggles the item (check/uncheck) via `itemRepo.toggle`; progress updates on refresh.

### 3. Add item
- Inline input at the bottom of the screen (placeholder `item_add_placeholder`, submit via "Add" button or keyboard return).
- New items are appended at the end: `position = max(existing positions) + 1`, `checked = 0`, note `null`.
- Validation (`item_name_*` messages, per constitution 5-validations):
  - Trimmed name non-empty after trim.
  - Max `MAX_ITEM_NAME_LENGTH = 200`.
  - Duplicate name within the same list rejected (case-insensitive). The check runs against the list's items already loaded in memory — no extra round-trip required.

### 4. Edit / delete
- Tapping the row's circular edit button opens the item form modal (`item_edit_title`) with name + note fields.
- The modal's **name** is a 2-line multiline field and the **note** shows 5 lines, both with internal vertical scrolling (fixed heights) so long text doesn't grow the dialog. The field area scrolls while the Delete/Cancel/Save buttons stay fixed.
- Save applies `itemRepo.update` with the same validations as add.
- The modal shows a Delete action (`item_delete`) that asks for confirmation (`item_confirm_delete`) before `itemRepo.delete`.

### 5. Empty state
- When the list has no items: icon + `item_empty` ("No items yet") + hint `item_empty_hint`. The add input remains visible.

### 6. Data loading
- Items refresh on focus (`AppContext.refresh()`); row state, progress, and header stay consistent with persisted data.

---

## Non-functional requirements

- **Multilingual**: all new texts go through `t()` (en/es).
- **Reuse**: `ScreenShell`, `EmptyState`.
- **Theme/text size**: all components use `useConfig().activeColors` and `useFontSize()`.
- **No schema changes**: reads and writes the existing `items` table only.
- **Tests**: pure-logic tests for the item validation helper; component test for the item row; screen test for add/edit/delete/toggle flows.

---

## Acceptance criteria

- [x] Opening a list from Home shows its icon, name, color, and "N/total" progress.
- [x] The name wraps to two lines with tail ellipsis; the copy/lock actions sit in a row under the title.
- [x] The item count and amount counters start at the same left edge and both show a right-aligned percentage.
- [x] The name and action icons use the theme text color (not the list color), while the icon badge and bars keep the list color.
- [x] The header, progress bars, notices, and batch toolbar stay pinned while the items scroll; on Android the pinned area stays above the bottom bar when the keyboard is open.
- [x] Item rows show a checkbox, the name (secondary color + faint green tint when done, no strikethrough), a tappable note preview (up to 3 lines), and a circular edit button.
- [x] Tapping a row toggles the item and updates the progress bar.
- [x] Typing in the add input creates the item at the end of the list; empty and duplicate names are rejected with a message.
- [x] Editing an item updates its name and note; deleting removes it after confirmation.
- [x] The edit modal's name wraps to 2 lines and its note shows 5 lines, both scrolling internally while the action buttons stay fixed.
- [x] A list with no items shows the empty-state message and keeps the add input visible.
- [x] All texts are multilingual and respect theme + text size.