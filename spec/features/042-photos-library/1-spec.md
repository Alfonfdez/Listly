# 042 - Photos library

Give item photos a home across lists: where they are, how much they cost, how
close the data is to the 100 MB backup cap, which references are broken, and the
tools to delete or clean them.

## Requirements

1. **Entry**
   - New drawer item **Photos** (between Lists and the separator), opening a
     screen with the drawer menu and a select/search header.
2. **Summary**
   - Total photos and local size.
   - A bar with the **estimated embedded-backup size vs `MAX_BACKUP_BYTES`**
     (100 MB), amber at 80% and red at 95%; a 1% sliver keeps a small library
     visible. The estimate combines the item/list JSON base (UTF-8 bytes) with
     the embedded photo files; on web the base already contains the base64 data
     URIs. Only metadata is serialized for the estimate; photo payload lengths
     are measured without copying them.
   - A missing-photos chip that filters the list, with a *Remove missing*
     action.
   - The size of photos that cannot be listed (locked-list payloads/orphans).
3. **Content**
   - Photos grouped by list (icon, name, count and size), then by item (name,
     count/size, up to 3 thumbnails with their own size). Collection and list
     section headers share one component and metric tokens.
   - Tap a thumbnail → fullscreen viewer; tap an item → its list detail.
   - Search by list or item name; empty and no-results states.
  - The search bar stays visible and functional in select mode, so select-all applies to the filtered visible photos.
   - Native sizes come from the stored files; web sizes come from the inline
     data URIs.
4. **Select and delete**
   - Select mode picks individual photos (selection overlay on the thumbnails).
   - **Select all / Deselect all** applies to the currently visible photos
     (respecting search and the missing filter), with a visible count.
   - Deleting asks for confirmation, removes the URI from every item that
     references it in one transaction, and deletes the app-owned files only
     after the commit.
5. **Missing references**
   - Broken file references are shown with a warning placeholder and counted in
     the summary.
   - *Remove missing* drops the broken references; no file is touched because
     none exists.
6. **Locked lists**
   - Encrypted payloads are never decrypted. Their photo bytes are included in
     the unlinked size; their photos are not listed or selectable.

## Acceptance criteria

- [x] Photos opens from the drawer and lists every item photo grouped by list,
      with per-photo and per-group sizes.
- [x] The summary shows the total size, the backup estimate against 100 MB and
      the unlinked size; the bar turns amber/red at the thresholds.
- [x] The summary's backup estimate includes the JSON base and uses encoded
      data on web; a stale library load never overwrites a newer one.
- [x] Missing references are counted, filterable and removable without touching
      files.
- [x] Tapping a photo opens the viewer and tapping an item opens its list.
- [x] Select mode offers select all/deselect all for the visible photos and
      deletes the selected references + files after confirmation.
- [x] Search by list/item name and the empty states work.
- [x] Search stays visible and functional in select mode, with select-all acting on the filtered visible photos.
- [x] `npm run test:all` is green and the flow is checked on the web and phone.

Spec: spec/features/042-photos-library/.
