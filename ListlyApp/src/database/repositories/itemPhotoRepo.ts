import { deleteItemPhotos, parseItemPhotos } from '../../utils/itemPhotos';
import { deleteUnreferencedPhotos } from './photoReferences';
import { rewriteItemPictures } from './photoRewrite';

/** No reference removed and no file released. */
const NO_PHOTO_CHANGE = { refsRemoved: 0, filesReleased: 0 };

export const itemPhotoRepo = {
  /**
   * Deletes the given app photo files only when no item references them any
   * more. Used by the add/edit form, whose unsaved changes live outside the
   * repositories.
   */
  async deletePhotosIfUnreferenced(uris: string[]): Promise<number> {
    return deleteUnreferencedPhotos(uris);
  },

  /**
   * Removes the selected references only (one item's occurrence), then deletes
   * the app-owned files that no item references any more.
   */
  async removePhotoRefs(
    refs: { itemId: number; uri: string }[],
  ): Promise<{ refsRemoved: number; filesReleased: number }> {
    const byItem = new Map<number, Set<string>>();
    for (const ref of refs) {
      const uris = byItem.get(ref.itemId);
      if (uris) uris.add(ref.uri);
      else byItem.set(ref.itemId, new Set([ref.uri]));
    }
    if (byItem.size === 0) return NO_PHOTO_CHANGE;

    const { refsRemoved, released } = await rewriteItemPictures(row => {
      const targets = byItem.get(row.id);
      if (!targets) return null;
      const pictures = parseItemPhotos(row.pictures);
      const kept = pictures.filter(uri => !targets.has(uri));
      if (kept.length === pictures.length) return null;
      return {
        pictures: kept,
        refsRemoved: pictures.length - kept.length,
        released: pictures.filter(uri => targets.has(uri)),
      };
    }, [...byItem.keys()]);

    const filesReleased = released.size > 0
      ? await deleteUnreferencedPhotos([...released])
      : 0;
    return { refsRemoved, filesReleased };
  },

  /**
   * Repoints photo URIs to their canonical file (duplicate merge) in one
   * transaction, then deletes the replaced files that are now unreferenced.
   */
  async replacePhotoUris(mapping: Map<string, string>): Promise<{ refsUpdated: number; filesReleased: number }> {
    if (mapping.size === 0) return { refsUpdated: 0, filesReleased: 0 };
    // This is a background cleanup (autoMergeDuplicatePhotos), not a user edit:
    // keep the item's Updated timestamp untouched.
    const { refsRemoved: refsUpdated, released } = await rewriteItemPictures(row => {
      const pictures = parseItemPhotos(row.pictures);
      const replaced: string[] = [];
      const next = pictures.map(uri => {
        const canonical = mapping.get(uri);
        if (!canonical || canonical === uri) return uri;
        replaced.push(uri);
        return canonical;
      });
      if (replaced.length === 0) return null;
      return {
        pictures: [...new Set(next)],
        refsRemoved: replaced.length,
        released: replaced,
      };
    }, undefined, false);

    const filesReleased = released.size > 0
      ? await deleteUnreferencedPhotos([...released])
      : 0;
    return { refsUpdated, filesReleased };
  },

  /**
   * Removes the given photo URIs from every item that references them and then
   * deletes the released app-owned files. Missing references are simply dropped;
   * a rolled-back transaction never deletes a file.
   */
  async removePhotos(uris: string[]): Promise<{ refsRemoved: number; filesReleased: number }> {
    const targets = new Set(uris);
    if (targets.size === 0) return NO_PHOTO_CHANGE;

    const { refsRemoved, released } = await rewriteItemPictures(row => {
      const pictures = parseItemPhotos(row.pictures);
      const kept = pictures.filter(uri => !targets.has(uri));
      if (kept.length === pictures.length) return null;
      return {
        pictures: kept,
        refsRemoved: pictures.length - kept.length,
        released: pictures.filter(uri => targets.has(uri)),
      };
    });

    if (released.size > 0) await deleteItemPhotos([...released]);
    return { refsRemoved, filesReleased: released.size };
  },
};
