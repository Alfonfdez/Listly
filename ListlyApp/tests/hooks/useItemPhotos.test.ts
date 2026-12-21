import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { Alert } from 'react-native';
import { renderHook, act, waitFor } from '@testing-library/react-native';

import { useItemPhotos } from '../../src/hooks/useItemPhotos';

const { requestCameraPermissionsAsync, launchCameraAsync, requestMediaLibraryPermissionsAsync, launchImageLibraryAsync } =
  vi.hoisted(() => ({
    requestCameraPermissionsAsync: vi.fn(),
    launchCameraAsync: vi.fn(),
    requestMediaLibraryPermissionsAsync: vi.fn(),
    launchImageLibraryAsync: vi.fn(),
  }));

vi.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync,
  launchCameraAsync,
  requestMediaLibraryPermissionsAsync,
  launchImageLibraryAsync,
}));

const itemPhotoMocks = vi.hoisted(() => ({
  deleteItemPhotos: vi.fn(),
  savePickedPhoto: vi.fn(),
}));

vi.mock('../../src/utils/itemPhotos', () => ({
  deleteItemPhotos: itemPhotoMocks.deleteItemPhotos,
  savePickedPhoto: itemPhotoMocks.savePickedPhoto,
}));

const itemRepoMocks = vi.hoisted(() => ({
  deletePhotosIfUnreferenced: vi.fn(),
}));

vi.mock('../../src/database', () => ({
  itemPhotoRepo: { deletePhotosIfUnreferenced: itemRepoMocks.deletePhotosIfUnreferenced },
}));

const SAVED = 'file:///docs/item_photo_1700000000000_1.jpg';
const SAVED_2 = 'file:///docs/item_photo_1700000000001_2.jpg';
const CREATED = 'file:///docs/item_photo_1700000000002_3.jpg';

describe('useItemPhotos', () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    itemPhotoMocks.deleteItemPhotos.mockResolvedValue(undefined);
    itemPhotoMocks.savePickedPhoto.mockResolvedValue({ uri: CREATED, created: true });
    itemRepoMocks.deletePhotosIfUnreferenced.mockResolvedValue(0);
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    errorSpy.mockRestore();
  });

  describe('error handling', () => {
    it('logs and does not throw when requesting the camera permission rejects', async () => {
      requestCameraPermissionsAsync.mockRejectedValue(new Error('no camera'));
      const { result } = await renderHook(() => useItemPhotos());

      await act(async () => {
        await result.current.handleTakePhoto();
      });

      expect(errorSpy).toHaveBeenCalled();
    });

    it('logs and does not throw when the gallery launch rejects', async () => {
      requestMediaLibraryPermissionsAsync.mockResolvedValue({ status: 'granted' });
      launchImageLibraryAsync.mockRejectedValue(new Error('boom'));
      const { result } = await renderHook(() => useItemPhotos());

      await act(async () => {
        await result.current.handlePickFromGallery();
      });

      expect(errorSpy).toHaveBeenCalled();
    });

    it('does not launch the camera when permission is denied', async () => {
      requestCameraPermissionsAsync.mockResolvedValue({ status: 'denied' });
      const { result } = await renderHook(() => useItemPhotos());

      await act(async () => {
        await result.current.handleTakePhoto();
      });

      expect(launchCameraAsync).not.toHaveBeenCalled();
      expect(errorSpy).not.toHaveBeenCalled();
    });
  });

  describe('launcher recovery', () => {
    const UNREGISTERED = new Error(
      "Call to function 'ExponentImagePicker.launchImageLibraryAsync' has been rejected. " +
      'Caused by: java.lang.IllegalStateException: Attempting to launch an unregistered ActivityResultLauncher',
    );
    let alertSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      alertSpy = vi.spyOn(Alert, 'alert').mockImplementation(() => {});
    });

    afterEach(() => {
      alertSpy.mockRestore();
    });

    it('tells the user to restart when the gallery launcher was dropped', async () => {
      requestMediaLibraryPermissionsAsync.mockResolvedValue({ status: 'granted' });
      launchImageLibraryAsync.mockRejectedValue(UNREGISTERED);
      const { result } = await renderHook(() => useItemPhotos());

      await act(async () => {
        await result.current.handlePickFromGallery();
      });

      expect(errorSpy).toHaveBeenCalled();
      expect(alertSpy).toHaveBeenCalledWith(
        expect.stringContaining('Photo picker'),
        expect.stringContaining('Force-close Listly'),
      );
    });

    it('tells the user to restart when the camera launcher was dropped', async () => {
      requestCameraPermissionsAsync.mockResolvedValue({ status: 'granted' });
      launchCameraAsync.mockRejectedValue(UNREGISTERED);
      const { result } = await renderHook(() => useItemPhotos());

      await act(async () => {
        await result.current.handleTakePhoto();
      });

      expect(alertSpy).toHaveBeenCalledWith(
        expect.stringContaining('Photo picker'),
        expect.stringContaining('Force-close Listly'),
      );
    });

    it('stays silent for ordinary picker errors', async () => {
      requestMediaLibraryPermissionsAsync.mockResolvedValue({ status: 'granted' });
      launchImageLibraryAsync.mockRejectedValue(new Error('boom'));
      const { result } = await renderHook(() => useItemPhotos());

      await act(async () => {
        await result.current.handlePickFromGallery();
      });

      expect(alertSpy).not.toHaveBeenCalled();
    });
  });

  describe('saved photos survive a cancelled edit', () => {
    async function seeded() {
      const hook = await renderHook(() => useItemPhotos());
      await act(async () => {
        hook.result.current.setPhotos([SAVED, SAVED_2]);
        hook.result.current.syncBaseline([SAVED, SAVED_2]);
      });
      return hook;
    }

    it('does not delete a saved photo when it is removed from the form', async () => {
      const { result } = await seeded();

      await act(async () => {
        await result.current.handleRemovePhoto(SAVED);
      });

      expect(itemPhotoMocks.deleteItemPhotos).not.toHaveBeenCalled();
      expect(itemRepoMocks.deletePhotosIfUnreferenced).not.toHaveBeenCalled();
      expect(result.current.photos).toEqual([SAVED_2]);
    });

    it('deletes the saved photo only once the edit commits', async () => {
      const { result } = await seeded();

      await act(async () => {
        await result.current.handleRemovePhoto(SAVED);
      });
      await act(async () => {
        await result.current.finalizePhotos();
      });

      expect(itemRepoMocks.deletePhotosIfUnreferenced).toHaveBeenCalledTimes(1);
      expect(itemRepoMocks.deletePhotosIfUnreferenced).toHaveBeenCalledWith([SAVED]);
      expect(itemPhotoMocks.deleteItemPhotos).not.toHaveBeenCalled();
    });

    it('logs a failed committed-photo cleanup without rejecting', async () => {
      const { result } = await seeded();
      await act(async () => {
        await result.current.handleRemovePhoto(SAVED);
      });
      itemRepoMocks.deletePhotosIfUnreferenced.mockRejectedValueOnce(new Error('db down'));

      await act(async () => {
        await expect(result.current.finalizePhotos()).resolves.toBeUndefined();
      });

      expect(errorSpy).toHaveBeenCalled();
    });

    it('keeps the file on discard because the row still references it', async () => {
      const { result } = await seeded();

      await act(async () => {
        await result.current.handleRemovePhoto(SAVED);
      });
      await act(async () => {
        await result.current.discardPhotos();
      });

      expect(itemPhotoMocks.deleteItemPhotos).not.toHaveBeenCalled();
      expect(itemRepoMocks.deletePhotosIfUnreferenced).not.toHaveBeenCalled();
    });

    it('does not delete a saved photo again after it is committed', async () => {
      const { result } = await seeded();

      await act(async () => {
        await result.current.handleRemovePhoto(SAVED);
        await result.current.finalizePhotos();
      });
      itemRepoMocks.deletePhotosIfUnreferenced.mockClear();

      await act(async () => {
        await result.current.discardPhotos();
      });

      expect(itemPhotoMocks.deleteItemPhotos).not.toHaveBeenCalled();
      expect(itemRepoMocks.deletePhotosIfUnreferenced).not.toHaveBeenCalled();
    });
  });

  describe('unsaved photos are cleaned up', () => {
    async function withCreatedPhoto() {
      requestMediaLibraryPermissionsAsync.mockResolvedValue({ status: 'granted' });
      launchImageLibraryAsync.mockResolvedValue({ canceled: false, assets: [{ uri: 'file:///cache/new.jpg' }] });
      const hook = await renderHook(() => useItemPhotos());
      await act(async () => {
        await hook.result.current.handlePickFromGallery();
      });
      return hook;
    }

    it('deletes a brand new photo as soon as it is removed', async () => {
      const { result } = await withCreatedPhoto();

      await act(async () => {
        await result.current.handleRemovePhoto(CREATED);
      });

      expect(itemPhotoMocks.deleteItemPhotos).toHaveBeenCalledWith([CREATED]);
    });

    it('discards photos that were never saved', async () => {
      const { result } = await withCreatedPhoto();

      await act(async () => {
        await result.current.discardPhotos();
      });

      expect(itemPhotoMocks.deleteItemPhotos).toHaveBeenCalledWith([CREATED]);
    });

    it('keeps them when the form commits them', async () => {
      const { result } = await withCreatedPhoto();

      await act(async () => {
        await result.current.finalizePhotos();
      });

      expect(itemPhotoMocks.deleteItemPhotos).not.toHaveBeenCalled();
    });

    it('cleans them up on unmount', async () => {
      const { unmount } = await withCreatedPhoto();

      unmount();

      await waitFor(() => expect(itemPhotoMocks.deleteItemPhotos).toHaveBeenCalledWith([CREATED]));
    });

    it('does not add the same photo twice', async () => {
      requestMediaLibraryPermissionsAsync.mockResolvedValue({ status: 'granted' });
      launchImageLibraryAsync.mockResolvedValue({ canceled: false, assets: [{ uri: 'file:///cache/new.jpg' }] });
      const { result } = await renderHook(() => useItemPhotos());

      await act(async () => {
        await result.current.handlePickFromGallery();
        await result.current.handlePickFromGallery();
      });

      expect(result.current.photos).toEqual([CREATED]);
    });

    it('never deletes a reused photo that another item already owns', async () => {
      const shared = `file:///docs/item_photo_${'a'.repeat(64)}.jpg`;
      requestMediaLibraryPermissionsAsync.mockResolvedValue({ status: 'granted' });
      launchImageLibraryAsync.mockResolvedValue({ canceled: false, assets: [{ uri: 'file:///cache/same.jpg' }] });
      itemPhotoMocks.savePickedPhoto.mockResolvedValueOnce({ uri: shared, created: false });
      const { result } = await renderHook(() => useItemPhotos());

      await act(async () => {
        await result.current.handlePickFromGallery();
      });
      await act(async () => {
        await result.current.handleRemovePhoto(shared);
      });

      expect(itemPhotoMocks.deleteItemPhotos).not.toHaveBeenCalled();
      expect(itemRepoMocks.deletePhotosIfUnreferenced).not.toHaveBeenCalled();
      expect(result.current.photos).toEqual([]);
    });
  });
});
