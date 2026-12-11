# 045 - Tasks

## PR 1 - indicators
- [ ] `SelectionCheckbox` component (checkbox glyph, primary when selected).
- [ ] `SelectAllRow` uses the checkbox.
- [ ] `ItemRow` leads with the checkbox in select mode.
- [ ] `EntityTile`: leading checkbox on rows; entity-colour border, stronger
      tint and corner check on cards.
- [ ] `PhotoItemCard`: primary border + check badge, no circle.
- [ ] Remove `SelectionCheck`, its test and the unused tokens.
- [ ] Update component tests (`EntityTile`, `ItemRow`, `SelectAllRow`,
      `SelectionCheckbox`); screen suites untouched.
- [ ] Web 375 + phone check of every selection surface.

## PR 2 - select all
- [ ] `useSelectMode` select-all API.
- [ ] `ListsView` select-all row + `onToggleSelectAll`.
- [ ] `ListsScreenBase` (Home/Lists/Collections) and `CollectionDetailScreen`.
- [ ] `ListDetailScreen` row over `displayItems`.
- [ ] 9-pack `select_all` / `deselect_all` / `select_count` strings.
- [ ] Hook + screen tests for select-all and delete.
- [ ] Web 375 + phone check; spec criteria flipped.
- [ ] Roadmap 045, harness, changelog.
