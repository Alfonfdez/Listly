import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Alert } from 'react-native';
import { act, renderHook } from '@testing-library/react-native';
import { usePhotoPicker } from '../../src/hooks/usePhotoPicker';
import { PHOTO_QUALITY } from '../../src/constants/types';
import type { SavedPhoto } from '../../src/utils/itemPhotos';
import { en } from '../../src/i18n/en';

const picker = vi.hoisted(() => ({
  requestCameraPermissionsAsync: vi.fn(),
  launchCameraAsync: vi.fn(),
  requestMediaLibraryPermissionsAsync: vi.fn(),
  launchImageLibraryAsync: vi.fn(),
}));

vi.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: picker.requestCameraPermissionsAsync,
  launchCameraAsync: picker.launchCameraAsync,
  requestMediaLibraryPermissionsAsync: picker.requestMediaLibraryPermissionsAsync,
  launchImageLibraryAsync: picker.launchImageLibraryAsync,
}));

const { savePickedPhoto } = vi.hoisted(() => ({
  savePickedPhoto: vi.fn(),
}));

vi.mock('../../src/utils/itemPhotos', () => ({ savePickedPhoto }));

const ASSET = { uri: 'file:///cache/new.jpg', width: 100, height: 80 };
const SAVED: SavedPhoto = { uri: 'file:///docs/item_photo_1.jpg', created: true };

const UNREGISTERED = new Error(
  "Call to function 'ExponentImagePicker.launchImageLibraryAsync' has been rejected. " +
  'Caused by: java.lang.IllegalStateException: Attempting to launch an unregistered ActivityResultLauncher',
);

describe('usePhotoPicker', () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;
  let alertSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    savePickedPhoto.mockResolvedValue(SAVED);
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    alertSpy = vi.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    errorSpy.mockRestore();
    alertSpy.mockRestore();
  });

  it('launches the camera, saves the asset and forwards the saved photo', async () => {
    picker.requestCameraPermissionsAsync.mockResolvedValue({ status: 'granted' });
    picker.launchCameraAsync.mockResolvedValue({ canceled: false, assets: [ASSET] });
    const onSaved = vi.fn();
    const { result } = await renderHook(() => usePhotoPicker({ onSaved }));

    await act(async () => {
      await result.current.handleTakePhoto();
    });

    expect(picker.requestCameraPermissionsAsync).toHaveBeenCalledTimes(1);
    expect(picker.launchCameraAsync).toHaveBeenCalledWith({
      mediaTypes: ['images'],
      quality: PHOTO_QUALITY,
    });
    expect(savePickedPhoto).toHaveBeenCalledWith(ASSET);
    expect(onSaved).toHaveBeenCalledWith(SAVED);
  });

  it('launches the gallery and skips denied permissions or canceled results', async () => {
    picker.requestMediaLibraryPermissionsAsync.mockResolvedValue({ status: 'granted' });
    picker.launchImageLibraryAsync.mockResolvedValueOnce({ canceled: false, assets: [ASSET] });
    const onSaved = vi.fn();
    const { result } = await renderHook(() => usePhotoPicker({ onSaved }));

    await act(async () => {
      await result.current.handlePickFromGallery();
    });
    expect(picker.launchImageLibraryAsync).toHaveBeenCalledWith({
      mediaTypes: ['images'],
      quality: PHOTO_QUALITY,
    });
    expect(savePickedPhoto).toHaveBeenCalledWith(ASSET);
    expect(onSaved).toHaveBeenCalledWith(SAVED);

    picker.launchImageLibraryAsync.mockClear();
    savePickedPhoto.mockClear();
    onSaved.mockClear();
    picker.requestMediaLibraryPermissionsAsync.mockResolvedValueOnce({ status: 'denied' });
    await act(async () => {
      await result.current.handlePickFromGallery();
    });
    expect(picker.launchImageLibraryAsync).not.toHaveBeenCalled();
    expect(savePickedPhoto).not.toHaveBeenCalled();
    expect(onSaved).not.toHaveBeenCalled();

    picker.requestMediaLibraryPermissionsAsync.mockResolvedValueOnce({ status: 'granted' });
    picker.launchImageLibraryAsync.mockResolvedValueOnce({ canceled: true, assets: [] });
    await act(async () => {
      await result.current.handlePickFromGallery();
    });
    expect(picker.launchImageLibraryAsync).toHaveBeenCalledTimes(1);
    expect(savePickedPhoto).not.toHaveBeenCalled();
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('logs a save failure without throwing or forwarding the photo', async () => {
    picker.requestCameraPermissionsAsync.mockResolvedValue({ status: 'granted' });
    picker.launchCameraAsync.mockResolvedValue({ canceled: false, assets: [ASSET] });
    savePickedPhoto.mockRejectedValueOnce(new Error('encode failed'));
    const onSaved = vi.fn();
    const { result } = await renderHook(() => usePhotoPicker({ onSaved }));

    await act(async () => {
      await result.current.handleTakePhoto();
    });

    expect(errorSpy).toHaveBeenCalled();
    expect(onSaved).not.toHaveBeenCalled();
    expect(alertSpy).not.toHaveBeenCalled();
  });

  it('shows the restart alert when the gallery launcher was dropped', async () => {
    picker.requestMediaLibraryPermissionsAsync.mockResolvedValue({ status: 'granted' });
    picker.launchImageLibraryAsync.mockRejectedValueOnce(UNREGISTERED);
    const onSaved = vi.fn();
    const { result } = await renderHook(() => usePhotoPicker({ onSaved }));

    await act(async () => {
      await result.current.handlePickFromGallery();
    });

    expect(errorSpy).toHaveBeenCalled();
    expect(alertSpy).toHaveBeenCalledWith(
      en.item_photos_picker_unavailable,
      en.item_photos_picker_restart,
    );
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('logs ordinary picker errors silently and uses an updated onSaved callback', async () => {
    picker.requestMediaLibraryPermissionsAsync.mockResolvedValue({ status: 'granted' });
    picker.launchImageLibraryAsync.mockRejectedValueOnce(new Error('boom'));
    const first = vi.fn();
    const second = vi.fn();
    const { result, rerender } = await renderHook(
      ({ onSaved }: { onSaved: (photo: SavedPhoto) => void }) => usePhotoPicker({ onSaved }),
      { initialProps: { onSaved: first } },
    );

    await act(async () => {
      await result.current.handlePickFromGallery();
    });
    expect(errorSpy).toHaveBeenCalled();
    expect(alertSpy).not.toHaveBeenCalled();

    await rerender({ onSaved: second });
    picker.launchImageLibraryAsync.mockResolvedValueOnce({ canceled: false, assets: [ASSET] });
    await act(async () => {
      await result.current.handlePickFromGallery();
    });
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith(SAVED);
  });
});
