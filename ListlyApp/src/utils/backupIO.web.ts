import { ShareResult, type ShareResultValue } from '../constants/shareResult';
import { backupFileName } from './formatters';
import { BACKUP_MIME, MAX_BACKUP_BYTES } from '../constants/types';
import { BackupFileTooLargeError } from './errors';

// Give the browser time to start the download before revoking the blob URL
// (Safari/Firefox cancel it when the URL disappears synchronously).
const REVOKE_DELAY_MS = 1000;
const PICKER_FOCUS_SETTLE_MS = 400;

export async function saveBackupToDownloads(json: string): Promise<boolean> {
  await saveBackupFile(json);
  return true;
}

export async function saveBackupFile(json: string): Promise<ShareResultValue> {
  if (typeof document === 'undefined') return ShareResult.SAVED;
  const blob = new Blob([json], { type: BACKUP_MIME });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = backupFileName();
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
  return ShareResult.SAVED;
}

export async function pickBackupFile(): Promise<string | null> {
  if (typeof document === 'undefined') return null;
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = BACKUP_MIME;
    input.style.display = 'none';

    let settled = false;
    let focusTimer: number | null = null;
    const clearFocusTimer = () => {
      if (focusTimer !== null) {
        window.clearTimeout(focusTimer);
        focusTimer = null;
      }
    };
    const cleanup = () => {
      clearFocusTimer();
      window.removeEventListener('focus', onFocus);
    };
    const finish = (value: string | null) => {
      if (settled) return;
      settled = true;
      cleanup();
      input.remove();
      resolve(value);
    };
    const fail = (error: unknown) => {
      if (settled) return;
      settled = true;
      cleanup();
      input.remove();
      reject(error);
    };
    function onFocus() {
      focusTimer = window.setTimeout(() => {
        focusTimer = null;
        finish(null);
      }, PICKER_FOCUS_SETTLE_MS);
    }

    input.onchange = () => {
      // The window regains focus right before `change`; selecting a file must
      // cancel the cancel-timer so a slow FileReader read still wins.
      clearFocusTimer();
      const file = input.files?.[0];
      if (!file) {
        finish(null);
        return;
      }
      // Refuse an oversized file before reading it into memory.
      if (file.size > MAX_BACKUP_BYTES) {
        fail(new BackupFileTooLargeError());
        return;
      }
      const reader = new FileReader();
      reader.onload = () => finish(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => finish(null);
      reader.readAsText(file);
    };

    window.addEventListener('focus', onFocus, { once: true });
    document.body.appendChild(input);
    input.click();
  });
}
