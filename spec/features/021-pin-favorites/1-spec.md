# 021 - Pin/favorite lists and collections

- **Objective**
  Let the user pin (star) lists and collections so they stay pinned at the top of their sections. Pinning is driven from the existing select-mode action bar, and pinned items show an amber star indicator on their card/row.

---

## Functional requirements

### 1. Data model (SCHEMA_VERSION 6)
- New columns `lists.pinned` and `collections.pinned` (`INTEGER NOT NULL DEFAULT 0`, allowed values 0/1), added to the `001_initial` DDL, the Drizzle schema (`.$type<0 | 1>()`), the Zod row schemas (`z.union([z.literal(0), z.literal(1)])`), and the derived `List`/`Collection` plus `ListWithCounts`/`CollectionWithCounts` types.
- `create` returns `pinned: 0`; `NewList`/`NewCollection` omit the column.

### 2. Repository operations and ordering
- `listRepo.setPinned(id, pinned)` and `collectionRepo.setPinned(id, pinned)` — single scoped `UPDATE... SET pinned`.
- `listRepo.list()`, `listRepo.withCounts()`, `collectionRepo.list()`, `collectionRepo.withCounts()` order by `pinned DESC, position, id` so pinned items float to the top while the rest keep their manual order.
- `moveToCollection` / `removeFromCollection` leave `pinned` untouched (a pinned member or standalone list keeps its star).

### 3. Pin action (select-mode action bar)
- On Home, Lists, Collections, and Collection detail, the select-mode `SelectionActionBar` shows a star action between Cancel and Delete (rendered only when `onPin` is provided). The bar's count and buttons wrap within the bar so no action (including the star) is clipped on narrow screens with long labels (en/es) or scaled text; above an effective text scale of 1.5 the compact buttons stack vertically full-width so their labels stay on one line.
- Pressing it pins every selected list and collection; if all selected items are already pinned it unpins them all instead (single toggle). Both are no-ops when nothing is selected (button disabled at 0 selected).
- The label/icon flip with the action intent: "Pin" + `star` when at least one selected item is unpinned, "Unpin" + `star-outline` when everything selected is pinned (the icon depicts the result of pressing the button).
- Runs under `ERROR_SCOPE.pinLists` / `ERROR_SCOPE.unpinLists` and refreshes after applying, even when a write fails, so the partial result is shown.

### 4. Star indicator
- Pinned lists and collections render a filled `star` icon (theme token `c.star`, amber) in the first slot of a fixed top-right badge cluster (`star` + numeric badge + type badge) used identically on grid cards and list rows. The numeric and type slots are always reserved (empty for standard lists/collections and in select mode); cards show the selection chip in the type slot in select mode, while rows keep their leading checkbox. The progress count sits bottom-right in both views (fixed-width tabular-numeral slot on rows, stretched right-aligned line on cards). Titles fill the remaining width and wrap to max 2 lines so stars, counts and badges never shift with title length, count digits or entity type. Accessibility label `home_pinned`.

### 5. Immediate reflow + cross-boundary pin toggle on drag (A2)
- Pinning/unpinning reorders the items (pinned first) **without leaving select mode**; the grid/list must **re-measure and re-layout immediately** so the reordered cards never overlap or keep stale slots. The sortable grids are keyed on the **ordered** item ids (not the sorted set), so an order-only change remounts them; the key is **frozen during an active drag** so an in-flight reorder does not force a mid-gesture remount.
- **Cross-boundary drop toggles the pin:** dragging a single item so it lands **at or above the pinned block** **pins** it; dragging a pinned item so it lands **below the block** **unpins** it; a move that stays within its group keeps the flag. The dropped order is preserved (no snap-back), and the change is applied atomically (position + `pinned`) and refreshed — the result is **deterministic** (no optimistic-order/refresh race).
- While a **non-pinned** card is being dragged, the pinned block shows a **faint accent tint/border** hinting that dropping there pins it.
- Applies to every lists/collections grid: Home, Lists (grid + list layouts), Collections, and Collection detail. Group drags (rare) fall back to a plain reorder without a pin toggle; items (which have no pin) are unaffected.
- **Reordering without a gesture:** every tile in those grids exposes `Move up` / `Move down` accessibility actions (only the directions that exist at the edge). They persist through the same `reorderFromDrag` path as a drag, including the cross-boundary pin rule, so screen-reader users get identical results. Rapid moves are queued and each one computes from the latest order produced by the previous move (so two quick "Move down" actions advance two positions; a queued move that reaches the edge is a no-op), and a failed write still logs and lets the queue continue.

### 5. Backup
- `pinned` is serialized on export and restored on import for both tables.
- Backups from before this feature (schema 5, no `pinned` row) import successfully with `pinned: 0` (lenient `backupPinnedSchema` default), so data never downgrades.

### 6. i18n
- New keys en/es: `select_pin` ("Pin"/"Fijar"), `select_unpin` ("Unpin"/"Desfijar"), `home_pinned` ("Pinned"/"Destacado").

---

## Non-functional requirements

- **TypeScript strict**, no `any`; theme `star` token added to both palettes (dark `#F9A825`, light `#F59E0B`) exposed through `useConfig`; `ERROR_SCOPE.pinLists` / `ERROR_SCOPE.unpinLists`; no new dependencies.
- **Tests**: repo tests (`setPinned` + pinned-first ordering for `list()`/`withCounts()`, `create` returns 0, move/remove keep the flag, unpin restores order); backup tests (pinned round-trip, legacy schema-5 backup imports unpinned); component tests (star on pinned cards/rows, hidden when unpinned and kept visible in select mode; action-bar pin button render/press/disabled); `ListsView` select-flow tests (Pin/Unpin labels, pin/unpin calls for lists and collections); reflow regression (the grid follows the pinned-first order after refresh, and `useFrozenKey` holds the key during a drag).
- **Verification**: `npm run test:all`; web loop at 375px (pin a list and a collection → both float to the top of their sections with an amber star; repeat → Unpin restores order; disabled at 0 selected; star persists across reload; Spanish labels; 0 console errors).

---

## Acceptance criteria

- [x] Pinning a selection of lists/collections from the select-mode star action moves them to the top of their sections and shows an amber star on their cards/rows.
- [x] Repeating the action on already-pinned items shows **Unpin** and restores their previous order.
- [x] Grid cards and list rows share the same corners: fixed top-right badge cluster (`star`, numeric, type) and bottom-right progress count, staying aligned across lists and collections regardless of title length, count digits, entity type or select mode.
- [x] The pin action is inert (disabled) when nothing is selected.
- [x] A failed pin write still refreshes the lists, so any applied pins are visible and the grid is not stale.
- [x] Pinned items keep their star after reloading the app (persisted).
- [x] Collections pin together with lists on Home and Collections; lists pin on Lists and Collection detail.
- [x] Backup/restore preserves the pinned flags; backups made before pinning (schema 5) import with everything unpinned.
- [x] `select_pin`, `select_unpin`, `home_pinned` exist in en and es.
- [x] The action-bar star action is never clipped: the bar wraps its buttons on narrow screens with long labels (es) and scaled text.
- [x] Pinning/unpinning from the select-mode action bar updates the amber star on the selected cards/rows immediately, without leaving select mode (lists and collections).
- [x] Pinning/unpinning reflows the grid/list immediately (cards re-measure; no overlap or stale slots) in grid and list layouts and for collections, including Home, Lists, Collections, and Collection detail.
- [x] Dragging a non-pinned item to or above the pinned block pins it and keeps it where it was dropped (no snap-back).
- [x] Dragging a pinned item below the pinned block unpins it, keeping the dropped order.
- [x] The pinned block shows a faint accent tint/border while a non-pinned card is being dragged.
- [x] Every lists/collections tile offers `Move up` / `Move down` accessibility actions that persist exactly like a drag (including the pin boundary), and rapid queued moves apply sequentially against the latest order.
- [x] The drop result is deterministic (no random re-sort between drags).
- [x] `npm run test:all` passes.