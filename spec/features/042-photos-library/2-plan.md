# 042 - Plan

## Navigation
- `ROUTES.Photos` + `RootStackParamList.Photos`.
- Drawer item between Lists and the separator; treat Photos as a root screen
  (stack reset like Home/Lists/Collections) so it opens with the drawer menu.
- Stack screen `PhotosScreen` with `headerLeft` (drawer button); the screen sets
  its own select/search header through `useSelectSearchHeader`.

## Data
- `utils/photoLibrary.buildPhotoLibrary({ items, lists, files, web })`:
  - flatten every item's `pictures`, group by list/item and sort by position;
  - per-photo size from the file map (native) or the base64 data URI (web);
  - missing = native file URI whose name is not in the document directory (or a
    file URI on web);
  - totals: unique visible bytes, missing count, stored bytes (all app files on
    native), unlinked = stored - visible, backup estimate = 4/3 x stored + JSON
    overhead.
- `utils/photoLibrary.filterPhotoLibrary(groups, query, missingOnly)`,
  `visiblePhotoUris`, `missingPhotoUris`, `backupPercent`.
- `utils/formatBytes` (B/KB/MB/GB, obeys the amount decimal separator).
- `hooks/usePhotoLibrary`: `itemRepo.listAll` + `listRepo.list` +
  `listStoredPhotoFiles`; reloads when `dataVersion` changes; `reload()`.
- `hooks/usePhotoSelection`: `Set<string>` keyed by URI, toggle, allSelected,
  toggleSelectAll over visible URIs, reconcileSelection, exit.

## Screen
- `SectionList` of list sections; header = summary card + search + `SelectAllRow`.
- Summary card: count/size, `ProgressBar` (backup estimate / 100 MB), missing
  chip + *Remove missing*, unlinked caption.
- Section header: `EntityIconBadge` + name + `N photos · size`.
- Item card: name + count/size; photo strip with 56 dp thumbs and size captions;
  missing thumb is a warning placeholder; selection check overlay.
- Actions: `SelectionActionBar` (delete/cancel), `ConfirmModal` for delete and
  missing cleanup, `PhotoViewer` for the tapped item.
- Delete/cleanup: `itemRepo.removePhotos(uris)`; then `clearListItemsCache`,
  `refresh` (bumps `dataVersion`) and `reload`.

## Repository
- `itemRepo.removePhotos(uris)`: in one transaction, rewrite each matching
  item's `pictures` JSON (and stamp `updated_at`); after the commit delete the
  removed app-owned files. Handles multiple items sharing a URI, missing files,
  and an empty selection. A rollback deletes nothing.

## i18n
- `nav_photos`, `photos_count`, `photos_section_count`, `photos_backup_estimate`,
  `photos_missing_count`, `photos_unlinked`, `photos_search_placeholder`,
  `photos_empty`, `photos_empty_hint`, `photos_select_all`,
  `photos_deselect_all`, `photos_delete_title`, `photos_delete_message`,
  `photos_remove_missing`, `photos_remove_missing_title`,
  `photos_remove_missing_message`, `photos_missing_photo`, `photos_photo_label`
  in the 9 packs.

## Tests
- Pure library: grouping, sizes native/web, missing, unlinked, estimate,
  filters, URIs, percent.
- `formatBytes`.
- `itemRepo.removePhotos`: one/many refs, last photo -> null, other fields and
  timestamps, multi-item, empty no-op, file deletion after commit.
- Hooks: selection semantics, library load/reload/error.
- `SelectAllRow`: labels/state/toggle.
- `PhotosScreen`: summary/sections/sizes, missing filter/cleanup, viewer,
  navigation, empty/loading; selection version with select-all and delete.

## Docs
- Feature 042, `6-screens` (Photos + nav map), roadmap, changelog, harness.
