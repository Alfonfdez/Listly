import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { usePhotoScreenInteractions } from '../../src/hooks/usePhotoScreenInteractions';
import { photoRefKey } from '../../src/utils/photoQueries';
import { ROUTES, type NavigationProp } from '../../src/constants/types';
import type { PhotoEntry, PhotoItem } from '../../src/utils/photoLibrary';

function photo(uri: string, missing = false): PhotoEntry {
  return {
    uri,
    bytes: 1,
    missing,
    sharedWith: 1,
    owners: [],
  };
}

function photoItem(id: number, photos: PhotoEntry[]): PhotoItem {
  return {
    id,
    name: `Item ${id}`,
    position: 0,
    bytes: 1,
    photos,
  };
}

function makeNavigation() {
  const navigate = vi.fn();
  return {
    navigate,
    navigation: { navigate } as unknown as NavigationProp<'Photos'>,
  };
}

describe('usePhotoScreenInteractions', () => {
  it('toggles and resets the missing-only filter', async () => {
    const { navigation } = makeNavigation();
    const { result } = await renderHook(() => usePhotoScreenInteractions({
      navigation,
      selectMode: false,
      toggleItem: vi.fn(),
    }));

    expect(result.current.missingOnly).toBe(false);
    await act(async () => {
      result.current.toggleMissingFilter();
    });
    expect(result.current.missingOnly).toBe(true);
    await act(async () => {
      result.current.toggleMissingFilter();
    });
    expect(result.current.missingOnly).toBe(false);
    await act(async () => {
      result.current.toggleMissingFilter();
    });
    await act(async () => {
      result.current.resetMissingFilter();
    });
    expect(result.current.missingOnly).toBe(false);
  });

  it('opens the viewer with all photo URIs at the pressed index and closes it', async () => {
    const { navigation } = makeNavigation();
    const { result } = await renderHook(() => usePhotoScreenInteractions({
      navigation,
      selectMode: false,
      toggleItem: vi.fn(),
    }));
    const first = photo('data:image/a');
    const second = photo('data:image/b');
    const item = photoItem(7, [first, second]);

    await act(async () => {
      result.current.onPhotoPress(item, photo('data:image/missing', true), 1);
    });
    expect(result.current.viewer).toBeNull();

    await act(async () => {
      result.current.onPhotoPress(item, second, 1);
    });
    expect(result.current.viewer).toEqual({
      photos: ['data:image/a', 'data:image/b'],
      index: 1,
    });

    await act(async () => {
      result.current.closeViewer();
    });
    expect(result.current.viewer).toBeNull();
  });

  it('ignores missing photos and toggles valid photos in select mode', async () => {
    const { navigation } = makeNavigation();
    const toggleItem = vi.fn();
    const { result } = await renderHook(() => usePhotoScreenInteractions({
      navigation,
      selectMode: true,
      toggleItem,
    }));
    const missing = photo('data:image/missing', true);
    const valid = photo('data:image/a');
    const item = photoItem(7, [missing, valid]);

    await act(async () => {
      result.current.onPhotoPress(item, missing, 0);
    });
    expect(toggleItem).not.toHaveBeenCalled();

    await act(async () => {
      result.current.onPhotoPress(item, valid, 1);
    });
    expect(toggleItem).toHaveBeenCalledWith(photoRefKey({ itemId: 7, uri: 'data:image/a' }));
    expect(result.current.viewer).toBeNull();
  });

  it('shows and closes the owners sheet with the current item id', async () => {
    const { navigation } = makeNavigation();
    const { result } = await renderHook(() => usePhotoScreenInteractions({
      navigation,
      selectMode: false,
      toggleItem: vi.fn(),
    }));
    const target = photo('data:image/a');

    await act(async () => {
      result.current.showOwners(target, 9);
    });
    expect(result.current.ownersFor).toEqual({ photo: target, currentItemId: 9 });

    await act(async () => {
      result.current.closeOwners();
    });
    expect(result.current.ownersFor).toBeNull();
  });

  it('navigates to lists/collections outside select mode and ignores them in select mode', async () => {
    const { navigate, navigation } = makeNavigation();
    const normal = await renderHook(() => usePhotoScreenInteractions({
      navigation,
      selectMode: false,
      toggleItem: vi.fn(),
    }));

    await act(async () => {
      normal.result.current.openList(5);
      normal.result.current.openCollection(3);
    });
    expect(navigate).toHaveBeenNthCalledWith(1, ROUTES.ListDetail, { listId: 5 });
    expect(navigate).toHaveBeenNthCalledWith(2, ROUTES.CollectionDetail, { collectionId: 3 });

    navigate.mockClear();
    const selected = await renderHook(() => usePhotoScreenInteractions({
      navigation,
      selectMode: true,
      toggleItem: vi.fn(),
    }));
    await act(async () => {
      selected.result.current.openList(5);
      selected.result.current.openCollection(3);
    });
    expect(navigate).not.toHaveBeenCalled();
  });
});
