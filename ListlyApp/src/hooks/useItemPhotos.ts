import { useCallback, useEffect, useRef, useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { isWeb } from '../utils/platform';
import { PHOTO_QUALITY } from '../constants/types';
import { copyItemPhotoToStorage, deleteItemPhotos } from '../utils/itemPhotos';
import { logError, ERROR_SCOPE } from '../utils/errors';

function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read image'));
    reader.readAsDataURL(blob);
  });
}

async function webPhotoUri(asset: ImagePicker.ImagePickerAsset): Promise<string> {
  if (asset.file) return readAsDataUrl(asset.file);
  const response = await fetch(asset.uri);
  if (!response.ok) throw new Error(`Failed to fetch photo: ${response.status}`);
  const blob = await response.blob();
  return readAsDataUrl(blob);
}

/**
 * Photo state for one form session.
 *
 * Files added here are not saved anywhere until the row is written, and a saved
 * photo must survive until the edit commits: removing a photo only marks it, so
 * cancelling an edit cannot leave the stored row pointing at a deleted file.
 * The form calls `finalizePhotos()` after a successful save and `discardPhotos()`
 * when the edit is abandoned (unmounting does the same).
 */
export function useItemPhotos(initialPhotos: string[] = []) {
  const [photos, setPhotos] = useState<string[]>(initialPhotos);
  // Photos as stored in the row (seeded or committed), files created this
  // session, and saved photos removed this session.
  const baselineRef = useRef(new Set(initialPhotos));
  const createdRef = useRef(new Set<string>());
  const removedRef = useRef(new Set<string>());
  const photosRef = useRef(photos);

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  const addUri = useCallback((uri: string) => {
    createdRef.current.add(uri);
    setPhotos(prev => [...prev, uri]);
  }, []);

  const addAsset = useCallback(async (asset: ImagePicker.ImagePickerAsset) => {
    try {
      const uri = isWeb ? await webPhotoUri(asset) : await copyItemPhotoToStorage(asset.uri);
      addUri(uri);
    } catch (err) {
      logError(ERROR_SCOPE.addPhoto, err);
    }
  }, [addUri]);

  const handleTakePhoto = useCallback(async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') return;
      const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: PHOTO_QUALITY });
      if (!result.canceled && result.assets[0]) {
        await addAsset(result.assets[0]);
      }
    } catch (err) {
      logError(ERROR_SCOPE.addPhoto, err);
    }
  }, [addAsset]);

  const handlePickFromGallery = useCallback(async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') return;
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: PHOTO_QUALITY });
      if (!result.canceled && result.assets[0]) {
        await addAsset(result.assets[0]);
      }
    } catch (err) {
      logError(ERROR_SCOPE.addPhoto, err);
    }
  }, [addAsset]);

  const handleRemovePhoto = useCallback(async (uri: string) => {
    if (createdRef.current.has(uri)) {
      // Never reached the database, so it can go right away.
      createdRef.current.delete(uri);
      await deleteItemPhotos([uri]);
    } else if (baselineRef.current.has(uri)) {
      removedRef.current.add(uri);
    }
    setPhotos(prev => prev.filter(p => p !== uri));
  }, []);

  /** The row was written: the removed files can go, the new ones are now saved. */
  const finalizePhotos = useCallback(async () => {
    const uris = [...removedRef.current];
    removedRef.current.clear();
    createdRef.current.clear();
    baselineRef.current = new Set(photosRef.current);
    if (uris.length > 0) {
      await deleteItemPhotos(uris);
    }
  }, []);

  /** The edit was abandoned: drop the files that were never saved. */
  const discardPhotos = useCallback(async () => {
    const uris = [...createdRef.current];
    createdRef.current.clear();
    removedRef.current.clear();
    if (uris.length > 0) {
      await deleteItemPhotos(uris);
    }
  }, []);

  /** The form was seeded with the row's current photos. */
  const syncBaseline = useCallback((next: string[]) => {
    createdRef.current.clear();
    removedRef.current.clear();
    baselineRef.current = new Set(next);
  }, []);

  useEffect(() => () => {
    void discardPhotos();
  }, [discardPhotos]);

  return {
    photos,
    setPhotos,
    handleTakePhoto,
    handlePickFromGallery,
    handleRemovePhoto,
    finalizePhotos,
    discardPhotos,
    syncBaseline,
  };
}
