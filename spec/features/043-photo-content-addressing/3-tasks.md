# 043 - Tasks

- [x] Accept hash and legacy photo names in `photoUri`.
- [x] Content-addressed `savePickedPhoto` with reuse and `{ uri, created }`.
- [x] Draft dedupe and created-only cleanup in `useItemPhotos`.
- [x] Share URIs for item copy/duplicate/merge instead of copying files.
- [x] Reference-aware deletion in `writeDeletingPhotos` and
      `itemRepo.deletePhotosIfUnreferenced`.
- [x] Backup validation/import for hash names, no format change.
- [x] Tests (utils, hook, item/list/collection repos, backup service).
- [x] Web 375 px check (same image in two items, delete one owner).
- [x] Phone check (shared photo survives one owner, export/import).
- [x] Spec 043, roadmap, changelog, harness.
