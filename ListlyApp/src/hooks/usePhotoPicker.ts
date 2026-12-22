import { useCallback } from 'react';
import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { PHOTO_QUALITY } from '../constants/types';
import { savePickedPhoto, type SavedPhoto } from '../utils/itemPhotos';
import { logError, ERROR_SCOPE } from '../utils/errors';
import { isUnregisteredLauncherError } from '../utils/pickerErrors';
import { useLabels } from './useLabels';

interface Options {
  onSaved: (photo: SavedPhoto) => void;
}

const PERMISSION_GRANTED = 'granted';
const IMAGE_MEDIA_TYPES: ImagePicker.MediaType[] = ['images'];

/** Camera/gallery picker flow with permission checks and launcher error recovery. */
export function usePhotoPicker({ onSaved }: Options) {
  const labels = useLabels();

  const addAsset = useCallback(async (asset: ImagePicker.ImagePickerAsset) => {
    try {
      const saved = await savePickedPhoto(asset);
      onSaved(saved);
    } catch (err) {
      logError(ERROR_SCOPE.addPhoto, err);
    }
  }, [onSaved]);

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
      if (status !== PERMISSION_GRANTED) return;
      const result = await ImagePicker.launchCameraAsync({ mediaTypes: IMAGE_MEDIA_TYPES, quality: PHOTO_QUALITY });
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
      if (status !== PERMISSION_GRANTED) return;
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: IMAGE_MEDIA_TYPES, quality: PHOTO_QUALITY });
      if (!result.canceled && result.assets[0]) {
        await addAsset(result.assets[0]);
      }
    } catch (err) {
      reportPickerError(err);
    }
  }, [addAsset, reportPickerError]);

  return { handleTakePhoto, handlePickFromGallery };
}
