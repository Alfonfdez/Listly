import { describe, expect, it } from 'vitest';
import { resolvePhotoSummaryProgress } from '../../src/utils/photoSummary';
import {
  BACKUP_DANGER_PERCENT,
  BACKUP_FILL_SLIVER_PERCENT,
  BACKUP_WARN_PERCENT,
  MAX_BACKUP_BYTES,
} from '../../src/constants/types';

describe('resolvePhotoSummaryProgress', () => {
  it('returns zero progress and primary tone without a summary', () => {
    expect(resolvePhotoSummaryProgress()).toEqual({
      photoCount: 0,
      percent: 0,
      fillPercent: 0,
      tone: 'primary',
    });
  });

  it('keeps fill at zero for a photo-less library while percent drives tone', () => {
    const result = resolvePhotoSummaryProgress({
      photoCount: 0,
      backupEstimate: MAX_BACKUP_BYTES * 0.9,
    });
    expect(result).toEqual({
      photoCount: 0,
      percent: 90,
      fillPercent: 0,
      tone: 'warning',
    });
  });

  it('keeps a visible sliver for a photo library with zero estimate', () => {
    const result = resolvePhotoSummaryProgress({ photoCount: 1, backupEstimate: 0 });
    expect(result).toEqual({
      photoCount: 1,
      percent: 0,
      fillPercent: BACKUP_FILL_SLIVER_PERCENT,
      tone: 'primary',
    });
  });

  it('uses the actual percent for fill above the sliver', () => {
    const result = resolvePhotoSummaryProgress({
      photoCount: 2,
      backupEstimate: MAX_BACKUP_BYTES * 0.5,
    });
    expect(result).toEqual({
      photoCount: 2,
      percent: 50,
      fillPercent: 50,
      tone: 'primary',
    });
  });

  it('maps warning and danger thresholds', () => {
    expect(resolvePhotoSummaryProgress({
      photoCount: 1,
      backupEstimate: MAX_BACKUP_BYTES * (BACKUP_WARN_PERCENT / 100),
    })).toMatchObject({ percent: BACKUP_WARN_PERCENT, tone: 'warning' });

    expect(resolvePhotoSummaryProgress({
      photoCount: 1,
      backupEstimate: MAX_BACKUP_BYTES * (BACKUP_DANGER_PERCENT / 100),
    })).toMatchObject({ percent: BACKUP_DANGER_PERCENT, tone: 'danger' });

    expect(resolvePhotoSummaryProgress({
      photoCount: 1,
      backupEstimate: MAX_BACKUP_BYTES * 0.79,
    })).toMatchObject({ percent: 79, tone: 'primary' });
  });
});
