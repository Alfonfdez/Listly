# 044 - Photo owners, automatic dedupe and missing UI

Make sharing understandable and the cleanup invisible: name the items that use a
shared photo, clean legacy duplicate files automatically, and give the
missing-photo actions a real, centred UI.

## Requirements

1. **Shared owners**
   - The library returns each photo's owner items (list + item).
   - A shared thumbnail shows a count badge plus an **"Also in <item>"** caption
     (or **"Also in N items"** for more than one other owner).
   - Tapping the caption/badge opens a **"Used in"** sheet listing every owner
     (`item` + `list`); each row navigates to that list, and the current item is
     highlighted.
2. **Per-reference selection and deletion**
   - Selection keys are `itemId:uri`: the same photo under two items is selected
     independently. Select all covers the visible references.
   - Deleting removes only the selected references in one transaction; a file is
     deleted only when no item references it. The confirmation explains that.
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
5. **Invariants**
   - Rows are written before files are removed (rollback deletes nothing).
   - No schema change; the existing Photos screen is reworked in place.

## Acceptance criteria

- [x] A shared tile names the other item(s) and the "Used in" sheet lists and
      navigates to every owner.
- [x] Removing one reference keeps the photo for the other item; removing both
      deletes the file; select all covers the visible references.
- [x] Legacy duplicates are cleaned automatically at startup and after import,
      with no manual action (covered by the service/repo tests).
- [x] The missing-photo card shows its explanation and two centred buttons; the
      filter toggles the list and Remove missing stays a proper button.
- [x] `npm run test:all` is green and the flows are checked on the web and phone.

Spec: spec/features/044-photo-sharing/.
