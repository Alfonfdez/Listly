# 013 — Edit list

- **Objective**
  Let users edit an existing list's name, icon, and color from the List detail screen, persisting changes via the existing `listRepo.update`.

---

## Functional requirements

### 1. Data layer
- Reuses the existing `listRepo.update(id, { name, icon, color })` — no schema change.
- Name-uniqueness validation reuses `listRepo.existsByName(name, excludeId?)` so a list keeps its own name without a false "duplicate" error.

### 2. Shared list form (create + edit reuse one component)
- A `ListForm` component (extracted from `CreateListScreen`) provides: name input, icon grid, color grid (+ custom color picker), debounced duplicate-name validation, and a submit button.
- `CreateListScreen` keeps its exact current behavior by wrapping the form.
- `EditListScreen` renders the same form pre-filled with the list's `name`, `icon`, and `color`, passing the list id as `excludeId`.
- `ListForm` accepts an optional `deleteLabel` / `onDelete`; when provided (edit mode) it renders an outlined-red delete button above the submit button.
- No in-screen heading (the nav header shows "Edit list"); field labels use the shared section-title typography (`textStyles.sectionTitle`).

### 3. EditListScreen
- New route `EditList: { listId: number }`.
- Pre-fills name/icon/color from the targeted list.
- Seeds the numeric overrides (`kind`, `currency`, `amount_format`) from the loaded list; the form is keyed by the list id so a list that arrives after mount or a route switch to another list re-seeds instead of keeping stale defaults.
- A missing/invalid list id renders the existing not-found empty state.
- Save calls `listRepo.update(listId, { name, icon, color })`, refreshes app state, and goes back.
- The submit button label is "Save"; screen/nav titles use "Edit list".
- Renders an outlined-red *Delete list* button above *Save*; confirming deletes the list (`listRepo.delete`) and returns to the overview (`popToTop`).
- Renders a *Duplicate list* button and, when the list has items and another (unlocked) list exists, a *Merge into…* button between *Delete list* and *Save* (order: Delete → Merge → Duplicate → Save). Merge reuses the merge flow (025): picker excluding self + destructive confirmation, then reset the stack to the target with the *Merged into* notice.

### 4. Entry point: List detail header
- A pencil button sits at the right edge of the list header block on `ListDetailScreen` (next to the list icon/name/progress).
- Tapping it navigates to `EditList` for the current list. It is always available (list exists) and does not conflict with item select/search modes.
- List deletion moved here: the List detail header no longer shows a delete (trash) icon — delete is reached via the pencil → Edit List.

---

## Non-functional requirements

- **Multilingual**: new strings in `en` and `es` (`edit_list_title`, `list_edit_label`, `list_save`), existing validation/color/icon keys reused.
- **Theme/text size**: form renders with the current theme tokens and `fs()` font scaling, same as create.
- **Tests**: `EditListScreen` tests (prefill, duplicate-excludes-self, save+refresh+goBack, not-found, delete confirm → `listRepo.delete` → popToTop); `ListDetailScreen` pencil navigation test; existing `CreateListScreen` tests stay green after the shared-form extraction.
- **Verification**: web loop at 375px (open edit from the pencil, change name/icon/color, save, see the header update; duplicate name error; same-name save allowed; delete via Edit List returns to the overview).

---

## Acceptance criteria

- [x] A pencil button on the List detail screen opens the Edit List screen for that list.
- [x] The form is pre-filled with the list's current name, icon, and color.
- [x] Edit List seeds and re-seeds its kind and currency/format overrides when the list loads after mount or the route switches lists.
- [x] Changing the name/icon/color and saving persists the change and the list detail header reflects it after returning.
- [x] Saving without changing the name does not trigger a duplicate-name error.
- [x] A different existing list's name triggers the duplicate-name error and blocks saving.
- [x] Create list still works exactly as before (shared form, no behavior change).
- [x] Edit List shows an outlined-red *Delete list* button above Save; confirming deletes the list and returns to the overview.
- [x] Edit List groups Delete → Merge into… (only with items + another list) → Duplicate list → Save; confirming a merge lands on the target with the *Merged into* notice.