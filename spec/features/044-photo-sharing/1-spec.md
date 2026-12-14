# 044 - Photo owners, collection context, automatic dedupe and missing UI

Make sharing understandable and the cleanup invisible: name the items that use a
shared photo, group the lists under their collection, clean legacy duplicate
files automatically, and give the missing-photo actions a real, centred UI.

## Requirements

1. **Shared owners**
   - The library returns each photo's owner items (list + item).
   - A shared thumbnail shows a count badge plus an **"Also in <item>"** caption
     (or **"Also in N items"** for more than one other owner). The caption
     wraps inside the 56 px photo cell (up to 3 lines) so a long item name
     never widens the cell or shifts the grid.
   - Tapping the caption/badge opens a **"Used in"** sheet listing every owner
     (`item` + `list`); each row navigates to that list, and the current item is
     highlighted.
2. **Per-reference selection and deletion**
   - Selection keys are `itemId:uri`: the same photo under two items is selected
     independently. Select all covers the visible references.
   - Deleting removes only the selected references in one transaction; a file is
     deleted only when no item references it. The confirmation explains that.
   - Removing a photo from the item form confirms with a message that says the
     photo is removed from this item and the file is permanently deleted only if
     no other item uses it.
   - *Remove missing* stays URI-level (broken references have no files).
3. **Automatic duplicate cleanup (native)**
   - There is **no merge button**. After the database loads and after a backup
     import, the app groups stored files by size, hashes only same-size
     candidates, repoints every item to the canonical `item_photo_<hash>.jpg`
     and deletes the old copies after the commit.
   - Silent; failures are logged; web is a no-op (identical data URIs are one
     string).
4. **Missing-photo card**
   - When missing references exist, a warning card under the summary shows the
     count, a one-line explanation and two centred buttons: a **Show only
     missing / Show all photos** toggle and a proper **Remove missing** button.
   - The buttons wrap and stack at large text; the confirm modal stays.
5. **Collection context**
   - The list sections are grouped into the collections that own them, keeping
     the collection order and the list order inside each band.
   - Each collection is one container card: the band is its header row (icon,
     colour, name, totals, chevron), a hairline separates it from the lists, and
     a left accent bar carries the collection colour. The lists and their item
     cards live inside that card; item cards use the screen background fill so
     the collection > list > item nesting reads without extra borders.
   - A collection band shows the collection icon/colour, name and totals, and
     opens that collection; lists keep their own header and open their list.
   - Lists with no collection (or a deleted one) go in a final **"Not in a
     collection"** label above a neutral card; when the user has no collections
     at all the label is omitted and the lists still live in one card.
   - Search also matches the collection name; a band stays while any of its
     lists or items match.
   - Every list, collection and card total counts **distinct photo files** (a
     shared URI counts once), so a card agrees with the summary; an item header
     keeps the references it shows.
6. **Invariants**
   - Rows are written before files are removed (rollback deletes nothing).
   - No schema change; the existing Photos screen is reworked in place.

## Acceptance criteria

- [x] A shared tile names the other item(s) and the "Used in" sheet lists and
      navigates to every owner; the caption wraps under the tile (max 3 lines)
      without widening the photo cell.
- [x] Removing one reference keeps the photo for the other item; removing both
      deletes the file; select all covers the visible references.
- [x] Legacy duplicates are cleaned automatically at startup and after import,
      with no manual action (covered by the service/repo tests).
- [x] The missing-photo card shows its explanation and two centred buttons; the
      filter toggles the list and Remove missing stays a proper button.
- [x] Lists sit under their collection band (standalone lists in the final band,
      now shown only when a collection exists) and both headers navigate.
- [x] Each collection is one card with its lists and item cards nested inside,
      the standalone label sits above its own card, and a user without
      collections sees no label.
- [x] A photo shared by two lists counts once in each list, in the collection
      card and in the summary.
- [x] `npm run test:all` is green and the flows are checked on the web and phone.

Spec: spec/features/044-photo-sharing/.
