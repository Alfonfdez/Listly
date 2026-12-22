# 045 - Plan

## Indicators (PR 1)
- New `components/SelectionCheckbox` ports Finly's glyph: `checkbox` filled in
  the primary colour when selected, `checkbox-outline` in the secondary colour
  otherwise.
- `SelectAllRow` swaps its circle for the checkbox.
- `ItemRow` uses the checkbox in its leading slot while in select mode.
- `EntityTile`:
  - row layout prepends the checkbox before the badge;
  - card layout drops the corner circle and, when selected, uses the entity
    colour for the border (`TileShell.selectionColor`), a stronger tint and a
    checkmark badge on the icon (`TileBadge.selected`).
- `PhotoItemCard` drops the circle; the selected tile gets a primary 2 px
  border and a primary check badge.
- Remove `SelectionCheck`, its test and the `SELECTION_CHECK_*` tokens.

## Select all (PR 2)
- `useSelectMode` gains `allSelected(ids)`, `toggleSelectAll(ids)` and
  `setSelection(ids)` (mirrors Finly's `useSelectAndSearch`).
- `ListsView` computes the visible ids from its existing `filteredLists` and
  `displayCollections` (mode-aware) and renders the row between the search bar
  and the sections; a new `onToggleSelectAll(listIds, collectionIds)` prop
  hands the visible ids to the screen.
- `ListsScreenBase` toggles both sets (Home = collections + lists; Lists and
  Collection detail = lists; Collections = collections).
- `CollectionDetailScreen` and `ListDetailScreen` use the hook directly;
  List detail passes `displayItems` ids so filtering/sorting is respected.
- Photos keeps its own selection hook and row.

## i18n
- New `select_all`, `deselect_all`, `select_count(n)` ("n items") in the nine
  packs, added with the i18n script.
- Photos keeps `photos_select_all`, `photos_deselect_all`, `photos_count`.

## Tests
- `SelectionCheckbox` glyph/colour; `SelectAllRow`, `EntityTile`, `ItemRow`
  indicator assertions.
- `useSelectMode` select-all/allSelected/setSelection.
- Screen flows: Home combined selection, Lists, Collections, Collection
  detail, List detail and Photos; select-all + delete.
- Tooling harness counts.
