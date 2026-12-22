import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { usePhotoSection } from '../../src/hooks/usePhotoSection';
import { MAX_ITEM_PICTURES } from '../../src/constants/types';

describe('usePhotoSection', () => {
  it('starts closed with no pending delete and gates adding at the photo limit', async () => {
    const onRemovePhoto = vi.fn();
    const { result, rerender } = await renderHook(
      (photos: string[]) => usePhotoSection({ photos, onRemovePhoto }),
      { initialProps: ['data:image/a'] },
    );

    expect(result.current.sourceModalVisible).toBe(false);
    expect(result.current.photoToDelete).toBeNull();
    expect(result.current.canAddMore).toBe(true);

    const full = Array.from({ length: MAX_ITEM_PICTURES }, (_, index) => `data:image/${index}`);
    await rerender(full);
    expect(result.current.canAddMore).toBe(false);
  });

  it('opens and closes the source picker modal', async () => {
    const { result } = await renderHook(() => usePhotoSection({
      photos: [],
      onRemovePhoto: vi.fn(),
    }));

    await act(async () => {
      result.current.openSourceModal();
    });
    expect(result.current.sourceModalVisible).toBe(true);

    await act(async () => {
      result.current.closeSourceModal();
    });
    expect(result.current.sourceModalVisible).toBe(false);
  });

  it('closes the source modal and invokes camera, gallery and pending actions immediately', async () => {
    const onTakePhoto = vi.fn();
    const onPickFromGallery = vi.fn();
    const pending = vi.fn(() => new Promise<void>(() => {}));
    const { result } = await renderHook(() => usePhotoSection({
      photos: [],
      onRemovePhoto: vi.fn(),
    }));

    await act(async () => {
      result.current.openSourceModal();
    });
    await act(async () => {
      result.current.handleSourceOption(onTakePhoto);
    });
    expect(result.current.sourceModalVisible).toBe(false);
    expect(onTakePhoto).toHaveBeenCalledTimes(1);

    await act(async () => {
      result.current.handleSourceOption(onPickFromGallery);
    });
    expect(onPickFromGallery).toHaveBeenCalledTimes(1);

    await act(async () => {
      result.current.handleSourceOption(pending);
    });
    expect(pending).toHaveBeenCalledTimes(1);
  });

  it('requests and cancels a photo delete without removing anything', async () => {
    const onRemovePhoto = vi.fn();
    const { result } = await renderHook(() => usePhotoSection({
      photos: ['data:image/a'],
      onRemovePhoto,
    }));

    await act(async () => {
      result.current.requestPhotoDelete('data:image/a');
    });
    expect(result.current.photoToDelete).toBe('data:image/a');

    await act(async () => {
      result.current.cancelPhotoDelete();
    });
    expect(result.current.photoToDelete).toBeNull();
    expect(onRemovePhoto).not.toHaveBeenCalled();
  });

  it('confirms the pending photo once and ignores confirmation without one', async () => {
    const onRemovePhoto = vi.fn();
    const { result } = await renderHook(() => usePhotoSection({
      photos: ['data:image/a'],
      onRemovePhoto,
    }));

    await act(async () => {
      result.current.handleConfirmDelete();
    });
    expect(onRemovePhoto).not.toHaveBeenCalled();

    await act(async () => {
      result.current.requestPhotoDelete('data:image/a');
    });
    await act(async () => {
      result.current.handleConfirmDelete();
    });

    expect(onRemovePhoto).toHaveBeenCalledWith('data:image/a');
    expect(onRemovePhoto).toHaveBeenCalledTimes(1);
    expect(result.current.photoToDelete).toBeNull();
  });

  it('logs a rejected source action without throwing', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { result } = await renderHook(() => usePhotoSection({
      photos: [],
      onRemovePhoto: vi.fn(),
    }));
    const failing = vi.fn(async () => {
      throw new Error('picker boom');
    });

    await act(async () => {
      result.current.handleSourceOption(failing);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(failing).toHaveBeenCalledTimes(1);
    expect(errorSpy).toHaveBeenCalled();
    expect(result.current.sourceModalVisible).toBe(false);
    errorSpy.mockRestore();
  });

  it('logs a rejected photo removal and clears the pending target', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onRemovePhoto = vi.fn(async () => {
      throw new Error('remove boom');
    });
    const { result } = await renderHook(() => usePhotoSection({
      photos: ['data:image/a'],
      onRemovePhoto,
    }));

    await act(async () => {
      result.current.requestPhotoDelete('data:image/a');
    });
    await act(async () => {
      result.current.handleConfirmDelete();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(onRemovePhoto).toHaveBeenCalledWith('data:image/a');
    expect(errorSpy).toHaveBeenCalled();
    expect(result.current.photoToDelete).toBeNull();
    errorSpy.mockRestore();
  });
});
