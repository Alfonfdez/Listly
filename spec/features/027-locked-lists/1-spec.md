# 027 — Locked lists (encrypted vault)

- **Objective**
  Let the user lock a list with a passphrase so its items are stored **encrypted at rest** and are unreadable without that passphrase — not searchable, not counted, not visible in any list/collection total, and not present as plaintext in a backup. This is real confidentiality (per-list key), not a UI hide: a locked list's items live only as ciphertext until unlocked.

---

## Threat model and scope

- **What this protects.** The item rows of a locked list (names, notes, checked state, numeric fields) are encrypted in the database file and in exported backups. Someone who obtains the database/backup cannot read a locked list's contents without its passphrase.
- **What this does NOT protect (v1).** The list's metadata stays plaintext: name, color, icon, kind, pinned, position, collection membership. The existence of the list and its name are visible. Photos are **not allowed** in locked lists (v1), so no photo file can leak a locked list's contents.
- **No recovery.** There is no backdoor, escrow, or recovery code. A lost passphrase means permanent, unrecoverable loss of the locked list's items. The UI warns about this before locking.
- **Per-list model.** Each locked list has its own passphrase and its own derived key. A compromised passphrase exposes only that list.

---

## Functional requirements

### 1. Locking a list
- Locked lists require real native cryptography (`react-native-quick-crypto`) on device and `crypto.subtle` on web, so they are **unavailable in Expo Go** (which ships no such native module). The app must not crash there: the native crypto is loaded lazily, and when it is missing the vault actions show an explanatory message while every other feature keeps working. See `docs/locked-lists.md`.
- List detail offers a *Lock list* action for any list that is not already locked (with or without items — the user may lock a list before adding anything, then add items after unlocking).
- Locking asks for a passphrase (entered twice to confirm) and requires an explicit acknowledgement that the passphrase is unrecoverable if lost.
- Passphrase rule: **minimum 6 characters**, no maximum. The UI states that longer is stronger (a 6-char passphrase is weak against offline brute force) — the work factor compensates as far as possible.
- On confirm, the list's items are encrypted into the vault and the plaintext item rows are **deleted** from the `items` table in one transaction. From that moment the items exist only as ciphertext.
- A list that contains photos **cannot** be locked: the *Lock list* action is blocked with a clear message (photos are not encrypted in v1), and the user is told to remove the photos first. `vaultRepo.lock` enforces the same rule (it rejects items with pictures), so the invariant does not depend on the screen.

### 2. Locked state
- A locked list shows a **lock badge** wherever the list is displayed (Home, Lists, Collections screen, Collection detail, list detail header).
- While locked, the list's progress is hidden (a lock marker instead of `N/total`) and its items are excluded from search results. It is not counted in any aggregate total.
- Opening a locked list shows a **lock screen** (not the items): passphrase input + *Unlock*, with a hint that the passphrase is not recoverable.
- The lock state is derived from the existence of the list's vault row.

### 3. Unlocking
- Entering the correct passphrase decrypts the items **into memory only** (a session view); nothing is written back as plaintext.
- A wrong passphrase is rejected with a clear error (verified without exposing whether decryption returned garbage).
- The unlocked session lasts while the list screen is open and is **re-locked automatically when the user leaves the screen**: the in-memory items and derived key are discarded, and the list returns to the locked state. It also re-locks when the app goes to the **background** while the list is open (immediate, no grace period); the transient `inactive` state (iOS control centre, notification shade, permission prompts) does not lock.
- While unlocked, the list behaves like a normal list (view, toggle, add, edit, delete, reorder, sort, copy clipboard, etc.), except that edits are persisted **encrypted**: every write re-encrypts the vault payload rather than inserting plaintext rows.
- Photos remain disallowed while unlocked in a locked list (consistent with §1): the add bar and the edit-item modal hide the photo affordance whenever the list is locked (`locked`, regardless of the unlocked session), so a photo can never enter a locked list - the v1 rule is enforced at the add/edit step, not only at lock time.
- Legacy/imported vault items that already carry `pictures` stay editable; deleting an item, selected items, or completed items in an unlocked session releases the removed rows' app-owned photo files after the vault save succeeds, skipping files still referenced by remaining vault items or plaintext items. A cleanup failure is logged without undoing the delete. Photos inside a list deleted while still locked cannot be inspected (encrypted payload); wipe sweeps every stored photo file and removing the lock restores pictures as plaintext rows.

### 4. Removing the lock
- An *Unlock permanently* / *Remove lock* action (from the locked/unlocked list) requires the passphrase. Tapping *Remove lock* with a non-empty passphrase opens a confirmation modal warning that the list's items will no longer be encrypted on this device or in future backups; *Cancel* closes it and keeps the lock screen/passphrase, while confirming decrypts and re-inserts the items as plaintext rows and deletes the vault row in one transaction, so the list becomes a normal list again. A wrong passphrase is still rejected inline after confirming and changes no data.

### 4b. Changing the passphrase
- A locked list (once unlocked) offers a *Change passphrase* action instead of *Lock list*. It requires the **current** passphrase plus the new passphrase (entered twice) and the unrecoverable warning; a wrong current passphrase is rejected inline.
- On success the vault is re-sealed with the new key under a **fresh salt** (same `kdf_iterations`/`kdf_digest`), the items are unchanged, and a transient confirmation is shown. The unlocked session continues with the new passphrase so later edits re-encrypt correctly.
- A not-yet-locked list keeps the plain *Lock list* action (set passphrase ×2 + warning).

### 5. Cross-list and global guards
- A locked list cannot be the **source or target** of copy-to-list, merge, or a full duplicate while locked (its items are not readable). These actions are hidden/disabled for a locked list (and hidden when a locked list is the only candidate target).
- Drag a list into/out of a collection, rename, recolor, reicon, change kind, pin/unpin, and delete the list remain allowed while locked — they only touch plaintext metadata. Deleting a locked list deletes its vault row and ciphertext with it.
- The *locked* list stays in its normal position/section ordering (metadata is plaintext), it is simply not openable without the passphrase.

### 6. Persistence, crypto, and backup
- A new `vaults` table stores, per locked list: `list_id` (PK, FK → lists, `ON DELETE CASCADE`), `salt`, `kdf_iterations`, `kdf_digest`, `kdf_version`, `verifier`, `payload`, `updated_at`. Schema `SCHEMA_VERSION` 8 → 9.
- **Key derivation:** PBKDF2-HMAC-SHA-512, **600,000 iterations** (measured ≈ 165 ms on the dev-build emulator; the count and digest are stored per vault row for future upgrades). Web uses `crypto.subtle` PBKDF2; native uses `react-native-quick-crypto`.
- **Encryption:** AES-256-GCM; the sealed blob is stored as base64. A `verifier` (a salted hash of the derived key) lets the app reject a wrong passphrase without decrypting, and the GCM tag rejects tampered ciphertext.
- The derived key and passphrase are **never** stored anywhere (not in the DB, not in backups, not in a keystore).
- **Backup:** the vault row is exported as-is (still encrypted) and restored on import; locked items are **absent** from the plaintext `items` array. A backup of a locked list is unusable without its passphrase. Backups made before this feature import with no vaults (all lists unlocked, lenient). Import validation rejects any snapshot where a vaulted list still carries plaintext `items` rows.

### 7. i18n and error handling
- New keys in en/es covering: lock/unlock/remove-lock actions, passphrase label + confirm, the unrecoverable warning, the min-length hint, the "photos not allowed" message, wrong-passphrase error, the locked badge/progress placeholder, and the lock screen copy.
- New error scopes for the vault operations (`lockList`, `unlockList`, `removeLock`, `saveLockedList`); failures surface through the existing error path and leave the state untouched (transactions).

---

## Non-functional requirements

- **TypeScript strict**, no `any`; theme tokens + `fs()`; accessibility labels/roles on the passphrase fields, lock/unlock buttons, and the lock badge.
- **Pure crypto core** (`utils/vaultCrypto.ts`) is platform-agnostic and unit-testable: `deriveKey`, `makeVerifier`, `encryptPayload`, `decryptPayload` — with native/web KDF branches behind one interface.
- **Performance:** unlocking must feel instant — target well under ~500 ms for key derivation on a mid device (spike: 165 ms at 600k SHA-512 on the emulator).
- **Secret hygiene:** passphrases are held in component state only for the duration of the action; derived key buffers are zeroed after use; no logging of passphrases or keys.
- **Tests:** crypto unit tests (derive determinism, verifier accept/reject, encrypt/decrypt round-trip, wrong passphrase + tamper rejection, unicode payloads); repo tests (lock deletes plaintext rows, unlock returns them, re-encrypt on edit, remove-lock restores rows, cascade delete, guards for photos/cross-list ops); backup tests (vault exported encrypted, plaintext items absent, legacy import); screen tests (lock flow, unlock, wrong passphrase, locked badge, hidden progress, excluded from search/totals, re-lock on leaving the screen and on app background, disabled unlock/remove buttons on an empty passphrase).
- **Verification:** `npm run test:all` green; web loop at 375px (lock a list → items disappear from the list/search/counts → unlock → visible → leave the screen → re-locked; wrong passphrase rejected; remove lock restores). Native KDF timing is verified by a documented dev-build spike (see `docs/harnesses.md`); camera/photo and native-only paths are reported as not checkable on web where applicable.

---

## Acceptance criteria

- [x] A list can be locked with a passphrase (min 6 chars, entered twice, unrecoverable warning acknowledged), whether or not it has items; the *Lock list* action is always available for a non-locked list.
- [x] A list containing photos cannot be locked (blocked with a clear message).
- [x] The add bar and the edit-item modal hide the photo affordance whenever the list is **locked** (even while unlocked in a session), so photos cannot enter a locked list.
- [x] Deleting legacy vault items in an unlocked session releases their unreferenced app-owned photo files only after the vault save succeeds, and cleanup failures are logged without failing the delete.
- [x] *Change passphrase* is never blocked by photos (a locked list can always rotate its passphrase).
- [x] Locking encrypts the items and deletes the plaintext item rows in one transaction; the vault row stores salt, iterations, digest, verifier, and ciphertext.
- [x] A locked list shows a lock badge and hides its progress everywhere it appears, and its items are excluded from search and from all totals.
- [x] Opening a locked list shows a passphrase lock screen; the correct passphrase unlocks it, a wrong passphrase is clearly rejected.
- [x] Unlocking decrypts into memory only; the unlocked session re-locks automatically when leaving the list screen and when the app goes to the background (not on transient `inactive`).
- [x] The lock screen keeps *Unlock* and *Remove lock* disabled (dimmed) while the passphrase field is empty, so neither action can no-op silently.
- [x] Edits to an unlocked locked list are persisted encrypted (no plaintext item rows are created).
- [x] *Remove lock* (with the correct passphrase) asks for confirmation that the items will no longer be encrypted; Cancel keeps the lock screen and passphrase, and Confirm restores the items as plaintext rows and deletes the vault row.
- [x] A locked list offers *Change passphrase* (current + new ×2 + warning, wrong current rejected); it re-seals with a fresh salt, keeps the items, and the unlocked session continues with the new passphrase. The action is shown even when the list has no items.
- [x] An unlocked locked list renders as a normal list (bottom-pinned add bar, search, sort, batch actions, edit/delete) while writes stay encrypted.
- [x] Copy-to-list, merge, and full duplicate are unavailable for a locked list (as source or target) while locked.
- [x] Backup exports the vault encrypted and omits the locked items from plaintext; import restores the encrypted vault; older backups import with no vaults; a snapshot carrying both a vault and plaintext items for the same list is rejected as invalid format.
- [x] Key derivation is PBKDF2-HMAC-SHA-512 with 600,000 iterations (digest/count stored per vault) and AES-256-GCM encryption, with no key or passphrase persisted.
- [x] New labels and error scopes exist; `npm run test:all` passes.
- [x] On a platform without the native crypto (Expo Go) the app runs normally and the lock action shows an explanatory message instead of crashing; web and development builds support locked lists fully.
