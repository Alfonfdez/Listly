# 038 - Plan

## Database
- Migration `011_entity_updated_at`: idempotently add nullable `updated_at` to
  `lists` and `collections`; `SCHEMA_VERSION` 11.
- Drizzle + Zod: add the nullable field (Zod keeps it optional so legacy
  fixtures/backups stay valid).
- `ListWithCounts`/`CollectionWithCounts` expose an optional `updated_at`.

## Repositories
- `listRepo`: `withCounts` selects the column; `update`, `moveToCollection` and
  `removeFromCollection` stamp `dbTimestamp()`. `setPinned`/`reorder` do not.
- `collectionRepo`: `withCounts` selects it; `update` stamps. `setPinned` does
  not.
- Creates leave it `NULL`; `INSERT … RETURNING` already validates the row.

## Backups
- Export (`SELECT *`) includes the column; `applyBackup` inserts it with
  `?? null`; old backups produce `NULL`.

## UI
- `EntityTimestamps`: `Created` always, `Updated` only when it differs from
  `created_at`; `testID`s `entity-created`/`entity-updated`.
- `ItemList`/`ListsView`/`ListsSections` accept an optional `footer`.
- List detail, collection detail and `ItemFormFields` render the component.
- i18n: `meta_created`, `meta_updated`, `months_short` (9 packs).
- `parseDbDate`, `formatDateTimeShort`, `formatDbTimestamp` in
  `utils/formatters`.

## Tests
- Formatters (parse/format/invalid), timestamps component, list detail and item
  modal integration.
- Repo stamping: edit/move stamp; pin/reorder do not; created stays null.
- Migration chain ends at 11, v9 fixture migrates losslessly, drift, backup
  round-trip and schema 11.

## Docs
- Feature spec, roadmap, changelog, harness counts, upgrade-testing note.
