# 045 - Bulk selection UI

Adopt the Finly selection pattern so every list surface can select everything
visible in one tap, and make the per-item selection state readable: a leading
checkbox on rows and a tinted tile with a primary-coloured border and a checkbox
chip on cards, instead of a small circle drawn over the icon.

## Requirements

1. **Select-all row**
   - Tapping the header select toggle (next to Search) shows a fixed
     **Select all / Deselect all** row above the list, on Home, Lists,
     Collections, Collection detail, List detail and Photos.
   - The row toggles every **visible** entity of that screen in one tap: lists,
     collections (Home), member lists (Collection detail), items (List detail),
     photo references (Photos). The first section — including List detail's item
     grid — keeps a 12 px gap under the row so nothing touches its bottom
     border.
   - It shows the visible count on the right ("N items"; Photos keeps "N
     photos") and is hidden when nothing is visible.
   - Tapping again (or selecting everything manually) switches the label to
     **Deselect all** and clears the selection.
   - At an effective text scale above 1.5 the select-all row stacks the label
     above the count, with the label allowed to wrap to two lines, so long
     localized labels such as Seleccionar todo remain fully readable; normal
     scales keep the label left and count right on one line.
2. **Row indicator**
   - In select mode, rows (list-layout tiles, item rows, the select-all row)
     show a **leading checkbox glyph**: outline when unselected, filled primary
     when selected. No small circle overlaying the entity icon.
   - The tile's accessibility label stays the entity name (plus the locked
     hint); selection is announced through the checkbox role and checked
     state, never as a fabricated "1 selected" count.
3. **Tile indicator**
   - Cards keep their normal layout; in select mode a **checkbox chip sits at
     the card's top-right** (outline when unselected, filled primary when
     selected), and a selected card also gets a border in the **theme primary**
     and a stronger tint. The primary border keeps the selection readable over
     the entity-coloured tint (a border in the entity colour would blend into
     the card).
   - Grid photos use the same tile language with the primary colour: a 2 px
     primary border and a **checkbox chip on the top-left of every tile in
     select mode** (outline when unselected, filled primary when selected).
     Tapping the tile or its chip toggles that reference; unselected keeps the
     neutral border.
   - Chip size/radius, the tile corner inset, the list row gap and the photo
     cell line caps/border widths come from named tokens/constants, never
     inline literals.
   - The collection pill on a list tile stays visible in select mode, so the
     tile keeps its normal height and content when selection is toggled.
4. **Behaviour kept**
   - Bulk delete, pin/unpin, drag/reorder, search filtering, locked-list rules
     and the existing confirmations are unchanged.
   - Selection acts on the filtered/visible set only.
  - The header search toggle and inline search bar stay visible and functional in select mode, so the filtered set can always be seen and edited.
5. **No new gestures**; the header toggle and the action bar stay as they are.

## Acceptance criteria

- [x] The select toggle shows a Select-all row above the list on Home, Lists,
      Collections, Collection detail and List detail (Photos already had one).
- [x] One tap selects/deselects every visible entity; the count shows the
      visible total; the row hides when nothing is visible.
- [x] At maximum app + OS text scale, the select-all row stacks its label above
      the count so both remain fully readable.
- [x] Rows and grid cards use the standard checkbox (leading glyph / corner
      chip) and a selected tile takes the theme-primary border; photos show a
      checkbox chip on every tile; no circle is drawn over an icon or photo.
- [x] The collection pill stays visible in select mode and List detail keeps
      the same 12 px gap under the select-all row as the other screens.
- [x] The Photos select-all row stays pinned while the photo list scrolls,
      like the other screens.
- [x] Bulk delete, pin and drag/reorder keep working; locked lists stay out of
      totals and selection.
- [x] `npm run test:all` is green and the flows are checked on the web and on
      the phone.

Spec: spec/features/045-selection-ux/.
