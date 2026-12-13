import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from './fileIo';
import { shareFileAsync, saveToDownloadsAsync } from '../../modules/listly-share/src/index';
import { ShareResult, type ShareResultValue } from '../constants/shareResult';
import { MAX_BACKUP_BYTES, BACKUP_MIME } from '../constants/types';
import { isAndroid } from './platform';
import { backupFileName } from './formatters';
import { BackupFileTooLargeError } from './errors';
import { t } from '../i18n';

export async function saveBackupFile(json: string): Promise<ShareResultValue> {
  const file = new File(Paths.document, backupFileName());
  await file.write(json);
  if (!(await Sharing.isAvailableAsync())) {
    discardExport(file);
    return ShareResult.SAVED;
  }
  try {
    return await shareFileAsync(file.uri, BACKUP_MIME, t().backup_dialog_title);
  } finally {
    // The share sheet has finished with the file; do not leave exports behind.
    discardExport(file);
  }
}

/** Best-effort cleanup of a temporary export file. */
function discardExport(file: File): void {
  try {
    if (file.exists) file.delete();
  } catch {
    // A leftover export is harmless.
  }
}

export async function saveBackupToDownloads(json: string): Promise<boolean> {
  if (!isAndroid) {
    return false;
  }
  return saveToDownloadsAsync(backupFileName(), json);
}

export async function pickBackupFile(): Promise<string | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: BACKUP_MIME,
    copyToCacheDirectory: true,
  });
  if (result.canceled || result.assets.length === 0) return null;
  const file = new File(result.assets[0].uri);
  // Refuse an oversized file before reading it into memory.
  if (typeof file.size === 'number' && file.size > MAX_BACKUP_BYTES) {
    throw new BackupFileTooLargeError();
  }
  return file.text();
}
