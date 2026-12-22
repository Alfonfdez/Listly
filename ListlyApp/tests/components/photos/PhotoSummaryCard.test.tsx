import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import PhotoSummaryCard from '../../../src/components/photos/PhotoSummaryCard';
import { resetStub } from '../../helpers/configStub';
import { flattenStyle } from '../../helpers/style';
import { ensureContrast } from '../../../src/utils/color';
import { darkColors } from '../../../src/constants/themes';
import { MAX_BACKUP_BYTES } from '../../../src/constants/types';
import type { PhotoSummary } from '../../../src/utils/photoLibrary';

function summary(overrides: Partial<PhotoSummary> = {}): PhotoSummary {
  return {
    photoCount: 3,
    bytes: 2048,
    missingCount: 0,
    storedBytes: 2048,
    unlinkedBytes: 1024,
    backupEstimate: 50 * 1024 * 1024,
    ...overrides,
  };
}

describe('PhotoSummaryCard', () => {
  beforeEach(() => resetStub());

  it('shows the count, sizes, backup estimate and unlinked bytes', async () => {
    const view = await render(<PhotoSummaryCard summary={summary()} />);

    expect(view.getByText('3 photos')).toBeTruthy();
    expect(view.getByText('2 KB')).toBeTruthy();
    expect(view.getByText('Backup estimate 50.0 MB of 100 MB')).toBeTruthy();
    expect(view.getByText('Locked lists & other photos: 1 KB')).toBeTruthy();
    expect(view.getByTestId('photos-backup-fill')).toBeTruthy();
  });

  it('uses the warning and danger colours at the backup thresholds', async () => {
    const warning = await render(
      <PhotoSummaryCard summary={summary({ backupEstimate: Math.ceil(MAX_BACKUP_BYTES * 0.82) })} />,
    );
    expect(flattenStyle(warning.getByTestId('photos-backup-fill').props.style).backgroundColor)
      .toBe(ensureContrast(darkColors.warning, darkColors.surface));

    const danger = await render(
      <PhotoSummaryCard summary={summary({ backupEstimate: Math.ceil(MAX_BACKUP_BYTES * 0.96) })} />,
    );
    expect(flattenStyle(danger.getByTestId('photos-backup-fill').props.style).backgroundColor)
      .toBe(ensureContrast(darkColors.red, darkColors.surface));
  });

  it('keeps the primary colour below the warning threshold and hides a zero unlinked line', async () => {
    const view = await render(
      <PhotoSummaryCard summary={summary({ backupEstimate: 0, unlinkedBytes: 0 })} />,
    );

    expect(flattenStyle(view.getByTestId('photos-backup-fill').props.style).backgroundColor)
      .toBe(ensureContrast(darkColors.primary, darkColors.surface));
    expect(view.queryByText(/Locked lists/)).toBeNull();
  });
});
