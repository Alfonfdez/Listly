# 045 - Tasks

## PR 1 - indicators
- [x] `SelectionCheckbox` component (checkbox glyph, primary when selected).
- [x] `SelectAllRow` uses the checkbox.
- [x] `ItemRow` leads with the checkbox in select mode.
- [x] `EntityTile`: leading checkbox on rows; entity-colour border, stronger
      tint and corner check on cards.
- [x] `PhotoItemCard`: primary border + check badge, no circle.
- [x] Remove `SelectionCheck`, its test and the unused tokens.
- [x] Update component tests (`EntityTile`, `ItemRow`, `SelectAllRow`,
      `SelectionCheckbox`); screen suites untouched.
- [x] Web 375 + phone check of every selection surface.

## PR 2 - select all
- [x] `useSelectMode` select-all API.
- [x] `ListsView` select-all row + `onToggleSelectAll`.
- [x] `ListsScreenBase` (Home/Lists/Collections) and `CollectionDetailScreen`.
- [x] `ListDetailScreen` row over `displayItems`.
- [x] 9-pack `select_all` / `deselect_all` / `select_count` strings.
- [x] Hook + screen tests for select-all and delete.
- [x] Web 375 + phone check; spec criteria flipped.
- [x] Roadmap 045, harness, changelog.
