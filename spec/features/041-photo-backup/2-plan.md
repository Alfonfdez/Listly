# 041 - Plan

## Photo pipeline
- `constants/types`: `MAX_PHOTO_DIMENSION = 1600`; `MAX_BACKUP_BYTES` 50 -> 100 MB.
- `utils/itemPhotos.savePickedPhoto`: `ImageManipulator.manipulate(uri)` ->
  optional `resize` (only above 1600 px) -> `renderAsync` ->
  `saveAsync({ compress: 0.7, format: JPEG, base64: isWeb })`; native copies to
  `Paths.document` and deletes the cache file; web returns the JPEG data URI.
- Storage helpers: `appPhotoUri`, `listStoredPhotoFiles` (Directory listing),
  `readStoredPhotoBase64`, `writeStoredPhotoBase64`, `storedPhotoExists`.
- `useItemPhotos` uses `savePickedPhoto` for both platforms; the old
  `FileReader`/fetch web path is gone.

## Backup format
- `BACKUP_FORMAT_VERSION = 2`; `parseBackup` accepts 1 and 2.
- `data.photos: Record<name, data URI>` (default `{}`), validated with
  `isPhotoFileName`, `isDataPhotoUri` and `MAX_PHOTO_URI_LENGTH`.
- `buildBackup` returns `photos: {}`; `serializeBackup` unchanged.

## Export
- `backupService.exportBackup`: serialize the rows, estimate
  `base + sum(name + 32 + 4*ceil(size/3))`, throw `BackupTooLargeError` if over
  the cap, read each file with `File.base64()`, fill `data.photos`, serialize
  again and re-check.
- Unreadable files are skipped with a warning (import counts them).

## Import
- `prepareImportedPhotos`: write every `photos` entry to the document directory
  (track files that existed before), rewrite `items.pictures` from foreign
  paths to `appPhotoUri(name)`; on web, replace the file URI with the embedded
  data URI. Count file references without bytes (`missingPhotos`).
- `importBackup`: prepare, `applyBackup`, delete only newly created files when
  the transaction fails, then delete old photos not referenced by the snapshot
  (restored payload files always count as referenced). Return
  `{ missingPhotos }`.

## UI / i18n
- `DataScreen`: export catches `BackupTooLargeError`; import shows the partial
  warning after a successful refresh. 9-language keys
  `settings_export_too_large_title/_message`,
  `settings_import_photos_missing(count)`; `settings_import_too_large_message`
  updated to 100 MB.

## Tests
- `backup`: format-2 round trip, format-1 import, unsafe payload rejection.
- `backupService`: export embeds files and enforces the cap; import writes +
  rewrites, counts missing photos, keeps restored locked-list photos.
- `itemPhotos`: resize/JPEG/cache cleanup, no upscale, directory listing.
- `useItemPhotos`: replaced save path; lifecycle unchanged.
- `DataScreen`: export-too-large and partial-import alerts.
- Setup mocks: `expo-image-manipulator`, `Directory` and the new File methods.
