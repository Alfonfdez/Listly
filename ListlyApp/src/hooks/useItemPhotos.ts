import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { itemPhotoRepo } from '../database';
import { PHOTO_QUALITY } from '../constants/types';
import { deleteItemPhotos, savePickedPhoto } from '../utils/itemPhotos';
import { logError, ERROR_SCOPE } from '../utils/errors';
import { isUnregisteredLauncherError } from '../utils/pickerErrors';
import { useLabels } from './useLabels';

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
  const labels = useLabels();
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

  const addUri = useCallback((uri: string, created: boolean) => {
    if (created) createdRef.current.add(uri);
    // Content addressing can return a file this item already shows.
    setPhotos(prev => (prev.includes(uri) ? prev : [...prev, uri]));
  }, []);

  const addAsset = useCallback(async (asset: ImagePicker.ImagePickerAsset) => {
    try {
      const saved = await savePickedPhoto(asset);
      addUri(saved.uri, saved.created);
    } catch (err) {
      logError(ERROR_SCOPE.addPhoto, err);
    }
  }, [addUri]);

  const reportPickerError = useCallback((error: unknown) => {
    logError(ERROR_SCOPE.addPhoto, error);
    // A launcher dropped with the Activity cannot come back without a new
    // process, so tell the user how to recover instead of failing silently.
    if (isUnregisteredLauncherError(error)) {
      Alert.alert(labels.item_photos_picker_unavailable, labels.item_photos_picker_restart);
    }
  }, [labels]);

  const handleTakePhoto = useCallback(async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') return;
      const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: PHOTO_QUALITY });
      if (!result.canceled && result.assets[0]) {
        await addAsset(result.assets[0]);
      }
    } catch (err) {
      reportPickerError(err);
    }
  }, [addAsset, reportPickerError]);

  const handlePickFromGallery = useCallback(async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') return;
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: PHOTO_QUALITY });
      if (!result.canceled && result.assets[0]) {
        await addAsset(result.assets[0]);
      }
    } catch (err) {
      reportPickerError(err);
    }
  }, [addAsset, reportPickerError]);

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
      await itemPhotoRepo.deletePhotosIfUnreferenced(uris);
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
