# 003 — List detail screen

- **Objective**
  List detail — shows the items of a single list with a checkbox per item (toggle done/undone), a progress indicator, inline add for new items, and edit/delete for existing ones. Opened from the Home grid (route param `{ listId }`).

---

## Functional requirements

### 1. Header
- In-screen header with:
  - **Title row:** the list icon, the list name (theme text color, up to **2 lines**, ellipsizing at the tail), and the circular edit button.
  - **Item count row:** the `N/total` counter (`home_progress`, computed from `items` with `checked = 1`) on the left and its percentage on the right (2 decimals, list separator), followed by the count bar.
  - **Value row (numeric lists):** the done/all amount on the left and its percentage on the right, followed by the value bar.
  - **Actions row:** the clipboard copy / copy-with-notes / lock actions and the *More actions* button (20px icons with a 44px touch target and 8px between them), right-aligned below the bars; actions that open a picker or another screen live in the menu.
- Both counter rows start at the same left edge (full header width) and their percentages align at the same right edge.
- The item count percentage uses the active decimal format (list override or global) for every list; the value percentage does the same on numeric lists.
- The list header card (title row, counters, bars, actions row and the reserved feedback line) uses the card surface (`c.surface`) with a 1px bottom border (`c.border`), mirroring the bottom composer so the list content is clearly separate.
- The item-level batch toolbar (sort, complete all, uncomplete all, clear completed) sits **outside** that card, on the screen background, because it acts on items rather than on the list.
- Inside that toolbar, the sort chip is **filled** with the card surface (`c.surface`) and switches to the primary tint + primary border when a non-manual order is active; the three bulk actions stay transparent outline pills, so the control reads differently from the actions.
- Copy feedback (`List copied`, `List + notes copied`, `Items copied into "…"`) appears in a reserved line **under** the actions row, right-aligned, so the buttons and the content below never move; it clears automatically and is announced politely.
- The icon badge, progress bars and empty-state icon keep the list color; the name and action icons use the theme text color (`c.text`) so long names and buttons stay readable with any list color in both themes.
- Native stack header stays "Listly" (default); the list identity lives in the screen body.

### 1b. Sticky top area
- The header (icon, name, count bar, and — on numeric lists — the value bar), the transient notices, and the batch toolbar stay **fixed** above the scrolling item list, so tapping items always keeps the list identity, progress bars, and batch actions in view.
- The area sits **above** the pinned add/selection bar. On Android, while the keyboard is open, the whole body keeps its `paddingBottom = keyboard height` (feature added with the add bar), so the sticky area is pushed up and stays above the bottom bar, never hidden behind the keyboard.
- Always visible (no collapsing header); the item list scrolls in the remaining space below it.
- Record metadata (`Created`/`Updated`) lives on the list's Edit screen (spec 038), not in the detail body.
- **While the keyboard is open**, the copy/lock actions row and the item batch toolbar are hidden: neither is usable mid-typing, and hiding them frees the height the composer needs so the note and photo rows stay above the keyboard. The title, counters and bars stay visible and return with the actions when the keyboard closes.
- With the toolbar hidden by the keyboard, the item list supplies the missing gap: its content keeps a 12px top padding (`ITEM_LIST_EDGE_GAP`, the same as the bottom edge above the composer), so the first row never touches the header border. Closing the keyboard removes the extra padding and the toolbar returns.

### 2. Item list
- Items ordered by `position`.
- Each row: checkbox (Ionicons circle → checkmark-circle when done), item name (secondary color + a faint green row tint when `checked = 1`; no strikethrough; wraps to up to **2 lines** before ellipsizing), a tappable note preview when the item has a `note` (up to **3 lines**, then ellipsized), and a circular edit button.
- Tapping the note preview opens the full note viewer; it closes with the X button **or by tapping outside** the note card (the shared viewer's backdrop).
- Tapping a row toggles the item (check/uncheck) via `itemRepo.toggle`; progress updates on refresh.

### 3. Add item
- The bottom add composer uses the card surface (`c.surface`) with a 1px top border (`c.border`), so it reads as a distinct bottom area; its inputs, details toggle, quantity stepper and compact photo tiles use the screen background (`c.background`). The select-mode action bar already used the same surface/border treatment.
- The details area stays compact: the note is a 3-line field whose text starts at the **top-left** (8px inset, top vertical alignment) so typing begins on line 1, the amount row sits 8px below the name row, and the compact photo tiles are 48px with a 6px gap and no extra bottom margin.
- The composer hides the name/note character counters to save height. At `MAX_ITEM_NAME_LENGTH` / `MAX_ITEM_NOTE_LENGTH` the fields stop accepting input and expose a screen-reader hint plus a one-time announcement; the border keeps its normal color because the value is still valid and the item can be added. The edit modal keeps its visible counters.
- Inline input at the bottom of the screen (placeholder `item_add_placeholder`, submit via "Add" button or keyboard return). Item names are single-line: pasted line breaks/tabs collapse to spaces (`toSingleLine`), so the composer height never changes.
- Single-line composer controls (name, amount, details toggle, Add, quantity stepper) derive their height from the scaled control text and OS font scale (never below 40px), so placeholders and typed text stay vertically readable. At maximum OS scaling the stacked numeric Total moves to its own right-aligned line inside the composer instead of overflowing the bar.
- New items are appended at the end: `position = max(existing positions) + 1`, `checked = 0`, note `null`. The position is computed by `itemRepo.create` inside the write when the caller omits it.
- The insert is awaited before the composer clears, so a second tap on "Add" (or a second keyboard return) while it runs is ignored instead of inserting the same item twice; after a successful insert the just-created name stays blocked until the reset draft renders, so a rapid resubmit cannot insert it again. Once the row is written, a later photo-cleanup or callback failure still clears/reports the row instead of leaving the draft open for a duplicate retry.
- A newly inserted row appears immediately at full size: the sortable grid disables the library's scale-in/out item animation, so expanding the note/photo details and closing the keyboard or picker can never leave the new row stuck at half scale.
- After a successful insert the list scrolls the minimum distance needed to show the new row (12px edge gap), so the new item is revealed in every sort; a row that is already visible does not move. If the active search would hide the new item, the search closes so the row can be shown. A failed insert keeps the draft, does not run the add callback and does not scroll. This also holds when the new row first makes the list scrollable or the keyboard closes during submit (stale cached scroll offset/content height must not send the list back to the top): the reveal waits for a real row height and a stable content-relative position, retries when the scroll/content view moves between paired measurements or when viewport/content/offset metrics change, and drops an unstable reveal on timeout instead of scrolling to a stale position.
- When the keyboard opens while the list is at (or within 24px of) the bottom, the list stays anchored to the end so the last rows remain visible above the add bar; a mid-list position is not moved. Closing the keyboard refreshes that bottom state, so if the viewport grows enough for the list to fit (or the list sits at the end), reopening the keyboard still anchors it.
- The gallery and camera keep working after Android re-creates the activity (system font/display-size change, locale change, or returning from another app): `patches/expo-modules-core+57.0.26.patch` re-registers the dropped activity-result launcher against the live activity on demand. If a launcher is still rejected, the photo action shows `item_photos_picker_unavailable` / `item_photos_picker_restart` telling the user to force-close and reopen Listly.
- Validation (`item_name_*` messages, per constitution 5-validations):
  - Trimmed name non-empty after trim.
  - Max `MAX_ITEM_NAME_LENGTH = 200`.
  - Duplicate name within the same list rejected (case-insensitive). The check runs against the list's items already loaded in memory for instant feedback, and `itemRepo.create`/`update` repeat the check inside the write transaction (and `useVaultSession` for locked lists) so stale UI after a failed refresh or a rapid resubmit cannot insert a duplicate. Repository duplicates map to the inline `item_name_duplicate` error without a generic error toast.

### 4. Edit / delete
- Tapping the row's circular edit button opens the item form modal (`item_edit_title`) with name + note fields.
- The modal's **name** is a 3-line multiline field and the **note** shows 7 lines, both with internal vertical scrolling (fixed heights) so long text doesn't grow the dialog. The field area scrolls while the Delete/Cancel/Save buttons stay fixed. The name still normalizes pasted line breaks/tabs to spaces; only the note keeps them. More actions modal rows allow labels to wrap to 2 lines and descriptions to 4 lines; at effective text scale above 1.5 the modal footer stacks its buttons full-width vertically.
- Modals lift above the keyboard (shared `ModalShell` avoidance) and their card height is clamped to the visible area; focusing the note scrolls the fields area so the whole note stays visible, and the delayed scroll timer is cleared when focus moves again or the form unmounts.
- Save applies `itemRepo.update` with the same validations as add. A failed save
  or delete keeps the modal open with the current draft and photos; only a
  successful repository write closes it.
- The modal shows a Delete action (`item_delete`) that asks for confirmation (`item_confirm_delete`) before `itemRepo.delete`. A successful delete also discards the photo files created in the form that were never saved; a failed delete keeps them (and the modal) so the user can retry or cancel.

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
- [x] The name wraps to two lines with tail ellipsis; the copy/lock actions sit after the counters and bars.
- [x] The item count and amount counters start at the same left edge and both show a right-aligned percentage.
- [x] The header card uses the card surface with a bottom border, and the item batch toolbar sits outside it on the screen background.
- [x] The name and action icons use the theme text color (not the list color), while the icon badge and bars keep the list color.
- [x] The header, progress bars, notices, and batch toolbar stay pinned while the items scroll; on Android the pinned area stays above the bottom bar when the keyboard is open.
- [x] Item rows show a checkbox, the name (secondary color + faint green tint when done, no strikethrough), a tappable note preview (up to 3 lines), and a circular edit button.
- [x] Tapping a row toggles the item and updates the progress bar.
- [x] Typing in the add input creates the item at the end of the list; empty and duplicate names are rejected with a message.
- [x] A second tap on Add while the insert is running is ignored, so the item is never created twice; a rapid resubmit after success and a stale refresh cannot create a duplicate either.
- [x] Duplicate names are rejected case-insensitively at the repository boundary (create/update) and in the vault session, and are shown as the inline name error without a generic toast.
- [x] The add composer has a surface background + top border, with its fields/tiles on the screen background.
- [x] The note field starts typing at the top-left, and the composer's details rows fit above the keyboard (actions row and batch toolbar hide while it is open).
- [x] At maximum app + OS text scale, the composer placeholder/text is not clipped vertically and the numeric Total stays inside the bar padding.
- [x] The composer hides the char counters; at the maximum length the field keeps its normal border (the value is still valid) and screen readers get a hint, without adding a visible row.
- [x] The copy confirmation shows under the actions in a reserved slot, so neither the buttons nor the list move.
- [x] The sort chip is filled (surface, primary tint when active) and the three bulk actions stay transparent outline pills.
- [x] Editing an item updates its name and note; deleting removes it after confirmation.
- [x] The edit modal's name wraps to 3 lines and its note shows 7 lines, both scrolling internally while the action buttons stay fixed.
- [x] A failed item save or delete keeps the edit modal open with its draft and
      photos; only a successful write closes it, and a successful delete discards
      the unsaved photos created in the edit form.
- [x] Modals lift above the keyboard and clamp their height; focusing the item note scrolls the whole field into view, and re-focusing or unmounting clears the pending scroll timer.
- [x] At maximum app + OS text scale, More actions labels/descriptions wrap readably, its footer buttons stay on one line, and the list scrolls to Delete list.
- [x] A list with no items shows the empty-state message and keeps the add input visible.
- [x] Adding an item reveals the new row in every sort (and with a search that would hide it), including when the new row first makes the list scrollable or the keyboard closes during submit; an already-visible row does not move and a failed insert leaves the view put. Reveal measurement ignores zero-height/negative rows, waits for stable row and scroll metrics, retries when the content view moves between measurements, and never scrolls on an unstable timeout.
- [x] Opening the keyboard while the list was at the bottom keeps the last rows visible above the add bar; a mid-list position stays put, and closing/reopening the keyboard after the viewport grows re-anchors a list that now fits or sits at the end.
- [x] While typing (keyboard open, toolbar hidden), the first row keeps a 12px gap below the header border; closing the keyboard restores the toolbar and the normal spacing.
- [x] Gallery/camera photo capture still opens after an Android activity recreation (font-size change or app switch); a rejected launcher shows the restart message.
- [x] All texts are multilingual and respect theme + text size.