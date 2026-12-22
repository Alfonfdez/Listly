import {
  BACKUP_DANGER_PERCENT,
  BACKUP_FILL_SLIVER_PERCENT,
  BACKUP_WARN_PERCENT,
  PHOTO_BACKUP_TONES,
  type PhotoBackupTone,
} from '../constants/types';
import { backupPercent, type PhotoSummary } from './photoLibrary';

export type { PhotoBackupTone } from '../constants/types';

export interface PhotoSummaryProgress {
  photoCount: number;
  percent: number;
  fillPercent: number;
  tone: PhotoBackupTone;
}

/** Backup progress percent, visible fill and tone for the photo summary card. */
export function resolvePhotoSummaryProgress(
  summary?: Pick<PhotoSummary, 'photoCount' | 'backupEstimate'>,
): PhotoSummaryProgress {
  const photoCount = summary?.photoCount ?? 0;
  const percent = backupPercent(summary?.backupEstimate ?? 0);
  const fillPercent = photoCount > 0 ? Math.max(BACKUP_FILL_SLIVER_PERCENT, percent) : 0;
  const tone: PhotoBackupTone = percent >= BACKUP_DANGER_PERCENT
    ? PHOTO_BACKUP_TONES.danger
    : percent >= BACKUP_WARN_PERCENT
      ? PHOTO_BACKUP_TONES.warning
      : PHOTO_BACKUP_TONES.primary;
  return { photoCount, percent, fillPercent, tone };
}
