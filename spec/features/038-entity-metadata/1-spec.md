# 038 - Entity metadata (created / modified)

Show a read-only creation and modification timestamp for lists, collections and
items, so every record carries the same metadata Finly already shows for
transactions.

## Requirements

1. **Timestamps**
   - Every list and collection stores `created_at` (already present) and a
     nullable `updated_at`.
   - Items keep `created_at` + `updated_at` (already stored) and surface them in
     the UI.
2. **Semantics**
   - `updated_at` is `NULL` until the first metadata edit. Creating, pinning,
     reordering or changing items does **not** stamp it.
   - List/collection edits that stamp it: name, colour, icon, kind, currency,
     amount format, and moving the list into/out of a collection (including the
     keep-lists mode of a collection delete).
   - Item edits keep stamping `updated_at` as before (edit, toggle, reorder, vault
     save). The automatic content-address photo dedupe is background maintenance
     and does **not** change an item's `updated_at`.
3. **Display**
   - A read-only block shows `Created: <timestamp>` always, and
     `Updated: <timestamp>` only when `updated_at` exists and differs from
     `created_at`, each with a small decorative mark (`time-outline` for
     Created, `refresh-outline` for Updated, like Finly).
   - Placement: the list Edit screen and collection Edit screen (above the
     delete/save actions, after the form fields), and under the fields in the
     item edit modal. Create screens and the list/collection detail screens do
     not show it.
   - Format: `HH:mm - d mmm yyyy` with the active language's short month names
     (e.g. `10:37 - 5 dec 2026`). Months are lowercase in most locales; German
     month nouns keep their capitalisation (`10:37 - 5 Mär 2026`).
   - A timestamp with an out-of-range time (`24:00`, `12:99`, `12:00:99`) is
     treated as invalid and renders no Created/Updated block.
4. **Storage and backups**
   - `SCHEMA_VERSION` 10 → 11 with one idempotent migration adding
     `lists.updated_at` and `collections.updated_at`.
   - Backups carry the new column; older backups (schema ≤ 10) import with
     `updated_at = NULL`.
   - The schema-v9 upgrade fixture still upgrades losslessly.

## Acceptance criteria

- [x] A new list/collection shows only `Created`; after renaming (or changing its
      colour/icon/kind/format/collection) it also shows `Updated`.
- [x] Pinning and reordering a list/collection do not change `Updated`; adding,
      editing or toggling items does not change the list's `Updated`.
- [x] Background photo dedupe leaves item `Updated` untouched, and moving
      members out of a deleted collection stamps the list's `Updated`.
- [x] The list and collection Edit screens show `Created` and, once edited,
      `Updated`; create screens show none.
- [x] The item edit modal shows the item's `Created` and, when it differs,
      `Updated`.
- [x] Dates are localized in all 9 languages (`HH:mm - d mmm yyyy`).
- [x] Invalid or out-of-range timestamps hide the timestamp block instead of rendering a wrong date.
- [x] Dates keep the language casing: lowercase month abbreviations in most
      locales and capitalised German nouns (`Mär`).
- [x] An existing schema-9/10 database upgrades to 11 without losing rows; an old
      backup without `updated_at` imports and shows `Created` only.
- [x] `npm run test:all` is green.

Spec: spec/features/038-entity-metadata/.
