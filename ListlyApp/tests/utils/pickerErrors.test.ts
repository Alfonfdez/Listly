import { describe, expect, it } from 'vitest';
import { isUnregisteredLauncherError } from '../../src/utils/pickerErrors';

const UNREGISTERED =
  "Call to function 'ExponentImagePicker.launchImageLibraryAsync' has been rejected.\n" +
  '→ Caused by: java.lang.IllegalStateException: Attempting to launch an unregistered ActivityResultLauncher ' +
  'with contract expo.modules.imagepicker.contracts.ImageLibraryContract@8fe12f6';

describe('isUnregisteredLauncherError', () => {
  it('matches the Expo rejection for an unregistered launcher', () => {
    expect(isUnregisteredLauncherError(new Error(UNREGISTERED))).toBe(true);
  });

  it('matches a raw string rejection', () => {
    expect(isUnregisteredLauncherError('java.lang.IllegalStateException: Attempting to launch an unregistered ActivityResultLauncher')).toBe(true);
  });

  it('ignores ordinary errors and cancellations', () => {
    expect(isUnregisteredLauncherError(new Error('User cancelled the picker'))).toBe(false);
    expect(isUnregisteredLauncherError(new Error('no camera'))).toBe(false);
    expect(isUnregisteredLauncherError(undefined)).toBe(false);
  });
});
