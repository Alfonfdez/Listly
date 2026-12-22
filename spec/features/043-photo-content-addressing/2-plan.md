# 043 - Plan

## Naming
- `utils/photoUri`: `PHOTO_FILE_RE` accepts
  `item_photo_<64 lowercase hex>.<ext>` and the legacy
  `item_photo_<timestamp>_<counter>.<ext>`. It drives `isPhotoFileName`,
  `parsePhotoFilePath`, `isAppPhotoUri`, the stored-file listing and backup
  validation.
- `utils/itemPhotos.itemPhotoFileName(hash)` -> `item_photo_<hash>.jpg`.

## Save
- `savePickedPhoto` re-encodes as before, then:
  - web: uses the returned base64 as the data URI (`created: false`);
  - native: reads the cache file's base64, hashes it with
    `platformCrypto.sha256Hex`, and returns `{ uri, created }`, where `created`
    is false when the destination already exists. The cache copy is always
    removed.
- `useItemPhotos` records `created` URIs for draft cleanup, calls the repo's
  reference-aware delete when a saved photo is removed, and ignores a URI the
  draft already shows. Discarding/removing a file this draft created can delete
  it directly (it did not exist before).
- `duplicateItemPhotos` returns the same URIs; `shared.duplicateItemPictures`
  serializes them unchanged.

## Reference-aware deletion
- `repositories/shared.referencedPhotoUris(db)` reads every item's `pictures`.
- `writeDeletingPhotos(run)` collects the removed rows inside the transaction,
  scans the remaining references (skipped on web), and deletes only unreferenced
  files after the commit.
- `itemRepo.deletePhotosIfUnreferenced(uris)` does the same scan for the add/edit
  form, whose draft lives outside the repositories.
- `itemRepo.removePhotos` keeps removing a URI from every item, so the file is
  free by the time it is deleted.
- Wipe uses the raw `deleteItemPhotos` (everything is deleted); the failed-import
  rollback deletes only files this import created.

## Backups
- No format change: `data.photos` already maps a name to a base64 data URI, so a
  shared file is embedded once. The import writes both name formats and keeps
  files that existed before it.

## Tests
- `photoUri`: hash and legacy names accepted, malformed hashes rejected.
- `itemPhotos`: hashed save, reused file (`created: false`), same-URI duplicates,
  hash-name listing.
- `useItemPhotos`: created-only cleanup, repo delete for saved removals, draft
  dedupe, a reused photo is never deleted.
- Repositories: shared photo survives the first owner's deletion and goes with
  the last; copy/merge share URIs; rollback keeps files; list/collection cascade.
- Backup: hash names validate/import and round-trip.

## Deferred
- 044: shared badge/count, per-reference selection and the merge-duplicates
  action.
- 045: optimize existing photos with content-aware re-encoding.
