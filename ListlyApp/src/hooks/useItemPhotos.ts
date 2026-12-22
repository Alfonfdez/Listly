import { useCallback, useEffect, useRef, useState } from 'react';
import { itemPhotoRepo } from '../database';
import { deleteItemPhotos, type SavedPhoto } from '../utils/itemPhotos';
import { ERROR_SCOPE, logError } from '../utils/errors';
import { usePhotoPicker } from './usePhotoPicker';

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

  const addUri = useCallback((uri: string, created: boolean) => {
    if (created) createdRef.current.add(uri);
    // Content addressing can return a file this item already shows.
    setPhotos(prev => (prev.includes(uri) ? prev : [...prev, uri]));
  }, []);

  const handleSaved = useCallback((saved: SavedPhoto) => {
    addUri(saved.uri, saved.created);
  }, [addUri]);

  const { handleTakePhoto, handlePickFromGallery } = usePhotoPicker({ onSaved: handleSaved });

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
    if (uris.length === 0) return;
    try {
      await itemPhotoRepo.deletePhotosIfUnreferenced(uris);
    } catch (error) {
      // The row is already saved; a cleanup failure must not fail the save.
      logError(ERROR_SCOPE.deletePhotos, error);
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
