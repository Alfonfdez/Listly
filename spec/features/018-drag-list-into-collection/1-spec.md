# 018 - Drag a list into a collection (removed)

- **Status**
  Removed. Moving a list into a collection is done from the list actions menu (**Move to collection**, feature 024).

- **Objective (historical)**
  On Home, let the user long-press-drag a standalone (base) list and drop it onto a collection card or row to move that list into the collection, appended at the last position, with the target collection highlighted while hovering.

---

## Current requirements

- List drag gestures on Home/Lists/Collection detail are **reorder-only**.
- Collection tiles are plain tiles: no drop zone, no hover border/tint, no `home_drop_hint` accessibility hint.
- Releasing a list drag over a collection never calls `moveToCollection` and never moves the list.
- A single list is not draggable (`sortEnabled` requires more than one list), since there is nothing to reorder.
- Moving a list into a collection or back to standalone uses the list actions menu (feature 024).

---

## Acceptance criteria

- [x] Collection cards and rows show no drop-target border/tint/hint while dragging a list.
- [x] Releasing a list drag over a collection does not move the list into it.
- [x] Lists can still be moved into a collection or to standalone from the list actions menu (feature 024).
- [x] `npm run test:all` passes.
