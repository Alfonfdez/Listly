# 043 - Content-addressed photos

Store each photo once, named by the SHA-256 of its bytes, so identical photos in
the same item, another item, a copy or a merge share one file. File deletion must
never remove a file another item still uses. This is the storage half of dedupe;
the shared badge, per-reference deletion and the existing-duplicate merge live in
044.

## Requirements

1. **Content-addressed save**
   - After the existing JPEG re-encode/downscale, hash the stored base64
     (`platformCrypto.sha256Hex`) and write `item_photo_<64hex>.jpg` in the
     documents directory.
   - If that file already exists, reuse it (`created = false`); never write a
     second copy. Web keeps the inline data URI (same bytes -> same string) and
     reports `created = false`.
   - Legacy `item_photo_<timestamp>_<counter>.<ext>` names stay valid for reads,
     deletion and backups.
2. **Shared by copies**
   - Item duplicate, copy-to-list and merge reuse the same URIs instead of
     copying files (reference-aware deletion below keeps them alive).
   - Adding the same photo twice to one draft keeps a single occurrence.
3. **Reference-aware deletion**
   - Deleting items, selected items, completed items, lists or collections, and
     removing a photo in the add/edit form, deletes an app file only when no item
     still references it. Deleting legacy vault items in an unlocked session
     applies the same rule (remaining vault items + plaintext items); locked
     vault payloads stay encrypted and wipe sweeps them.
   - The reference scan runs after the row mutation inside the transaction; the
     files are deleted after the commit, so a rollback deletes nothing.
   - Wipe (factory reset/delete all) still removes every stored app photo file —
     including orphan files and legacy vault photos, not only item-referenced
     URIs — after the row wipe commits; a failed import removes only the files
     it created; the import cleanup treats every embedded or written file as
     referenced.
4. **Backups**
   - `data.photos` keeps one entry per file name; both name formats are
     importable. No format bump and no schema change.
5. **No UI change**
   - The Photos library still lists references as today. The shared badge,
     per-reference deletion and the merge action are feature 044.

## Acceptance criteria

- [x] Saving the same image twice stores one file and reuses it.
- [x] Copies and merges share the file; deleting one owner keeps it, deleting
      the last owner removes it.
- [x] Legacy timestamp names still list, delete and import correctly.
- [x] Backups export a shared file once and import both name formats.
- [x] Delete-all and factory reset delete every stored app photo file (item references, orphans and legacy vault photos) only after the wipe commits.
- [x] `npm run test:all` is green and the flows are checked on the web and phone.

Spec: spec/features/043-photo-content-addressing/.
