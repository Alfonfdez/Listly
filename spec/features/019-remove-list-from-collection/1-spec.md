# 019 - Remove a list from a collection (removed)

- **Status**
  Removed. Moving a list out of a collection (to standalone) is done from the list actions menu (**Move to collection → Standalone / No collection**, feature 024).

- **Objective (historical)**
  In Collection detail, let the user long-press-drag a member list and drop it on a "Remove from collection" target that appears at the bottom of the screen while dragging.

---

## Current requirements

- Collection detail has no bottom "Remove from collection" drop target and no `collection_remove_label` / `collection_remove_hint` strings.
- Dragging a member list in Collection detail only reorders it; releasing it anywhere never calls `removeFromCollection`.
- A single member list is not draggable (`sortEnabled` requires more than one list), since there is nothing to reorder.
- Moving a member list to standalone uses the list actions menu (feature 024).

---

## Acceptance criteria

- [x] Collection detail renders no bottom remove-from-collection target while dragging a member list.
- [x] Releasing a member list drag never removes it from the collection.
- [x] Member lists still reorder by drag, and moving to standalone remains available from the list actions menu (feature 024).
- [x] `npm run test:all` passes.
