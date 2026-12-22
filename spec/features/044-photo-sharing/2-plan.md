# 044 - Plan

## Library
- `buildPhotoLibrary` pre-scans the items into `uri -> PhotoOwner[]`
  (`listId`, `listName`, `itemId`, `itemName`) and stores `sharedWith` plus
  `owners` on every `PhotoEntry`.
- `visiblePhotoRefs` / `photoRefKey` still drive per-reference selection.

## Screen
- Shared tile: count badge + a tappable caption ("Also in <item>" or "Also in N
  items"); the caption opens a `ModalShell` "Used in" sheet listing every owner
  with list + item, each row navigating to the list.
- Per-reference selection keys, select-all over the visible refs, delete through
  `itemRepo.removePhotoRefs`.
- Missing references move out of the summary into a warning card under it:
  title + explanation + two centred buttons (`Show only missing` / `Show all
  photos`, and `Remove missing`), wrapping at large text.
- No merge button/confirm/success UI.

## Automatic dedupe
- `utils/photoMerge.scanPhotoDuplicates` groups by file size first and hashes
  only same-size candidates.
- New `database/photoDedupe.autoMergeDuplicatePhotos()` runs
  scan + prepare + `itemRepo.replacePhotoUris`; logs failures and returns the
  files/freed bytes.
- `AppProvider` runs it once after the initial load (refresh if it merged
  something); `importBackup` runs it after a successful import.
- The manual merge strings are removed from the 9 packs.

## i18n
- New: `photos_also_in`, `photos_also_in_count`, `photos_used_in`,
  `photos_missing_message`, `photos_show_missing`, `photos_show_all`.
- Removed: `photos_merge_*`. The delete copy stays reference-based.

## Tests
- Library owners/shared counts and refs.
- Screen: owner caption + sheet navigation, missing card/buttons, per-ref
  delete, select all.
- Merge grouping/mapping, size prefilter, `replacePhotoUris`, `removePhotoRefs`.
- `autoMergeDuplicatePhotos` (no groups, merged, failure logged).
