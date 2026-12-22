import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, waitFor, within } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import PhotosScreen from '../../src/screens/PhotosScreen';
import { buildAppMock, getAppStub, resetAppStub, setCollections } from '../helpers/appStub';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import type { CollectionWithCounts } from '../../src/database/types';
import type { PhotoLibrary } from '../../src/utils/photoLibrary';
import { ROUTES } from '../../src/constants/types';

const nav = { navigate: vi.fn(), setOptions: vi.fn() };

vi.mock('@react-navigation/native', () => ({
  useNavigation: () => nav,
}));

vi.mock('../../src/context/AppContext', () => ({
  useApp: () => buildAppMock(),
  AppProvider: ({ children }: { children: ReactNode }) => children as ReactNode,
}));

const repoMocks = vi.hoisted(() => ({
  removePhotos: vi.fn(),
  removePhotoRefs: vi.fn(),
}));

vi.mock('../../src/database', () => ({
  itemPhotoRepo: {
    removePhotos: repoMocks.removePhotos,
    removePhotoRefs: repoMocks.removePhotoRefs,
  },
}));

const libraryMocks = vi.hoisted(() => ({
  value: null as unknown,
  reload: vi.fn(),
}));

vi.mock('../../src/hooks/usePhotoLibrary', () => ({
  usePhotoLibrary: () => libraryMocks.value,
}));

const URI_1 = 'file:///data/user/0/com.listly.app/files/item_photo_1_1.jpg';
const URI_2 = 'file:///data/user/0/com.listly.app/files/item_photo_2_2.jpg';
const MISSING = 'file:///data/user/0/com.listly.app/files/item_photo_9_9.jpg';
const MILK_OWNER = { listId: 1, listName: 'Groceries', itemId: 1, itemName: 'Milk' };
const REPORT_OWNER = { listId: 2, listName: 'Work', itemId: 2, itemName: 'Report' };

const LIBRARY: PhotoLibrary = {
  groups: [
    {
      id: 1,
      name: 'Groceries',
      color: '#22D3EE',
      icon: 'cart-outline',
      collectionId: null,
      bytes: 2048,
      photoCount: 2,
      items: [
        {
          id: 1,
          name: 'Milk',
          position: 0,
          bytes: 2048,
          photos: [
            { uri: URI_1, bytes: 1024, missing: false, sharedWith: 1, owners: [MILK_OWNER] },
            { uri: URI_2, bytes: 1024, missing: false, sharedWith: 1, owners: [MILK_OWNER] },
          ],
        },
      ],
    },
    {
      id: 2,
      name: 'Work',
      color: '#34D399',
      icon: 'briefcase-outline',
      collectionId: null,
      bytes: 0,
      photoCount: 1,
      items: [
        {
          id: 2,
          name: 'Report',
          position: 0,
          bytes: 0,
          photos: [{ uri: MISSING, bytes: 0, missing: true, sharedWith: 1, owners: [REPORT_OWNER] }],
        },
      ],
    },
  ],
  summary: {
    photoCount: 2,
    bytes: 2048,
    missingCount: 1,
    storedBytes: 4096,
    unlinkedBytes: 2048,
    backupEstimate: 10000,
  },
};

function setLibrary(library: PhotoLibrary | null, loading = false, error = false) {
  libraryMocks.value = { library, loading, error, reload: libraryMocks.reload };
}

describe('PhotosScreen', () => {
  beforeEach(() => {
    resetStub();
    resetAppStub();
    nav.navigate.mockClear();
    nav.setOptions.mockClear();
    repoMocks.removePhotos.mockReset();
    repoMocks.removePhotos.mockResolvedValue({ refsRemoved: 1, filesReleased: 1 });
    repoMocks.removePhotoRefs.mockReset();
    repoMocks.removePhotoRefs.mockResolvedValue({ refsRemoved: 1, filesReleased: 0 });
    libraryMocks.reload.mockReset();
    libraryMocks.reload.mockResolvedValue(undefined);
    setLibrary(LIBRARY);
  });

  it('shows the summary, list groups, item sizes and per-photo sizes', async () => {
    const view = await render(<PhotosScreen />);

    expect(view.getByTestId('photos-summary')).toBeTruthy();
    expect(view.getByText('2 photos')).toBeTruthy();
    expect(view.getByText('2 KB')).toBeTruthy();
    expect(view.getByText('Groceries')).toBeTruthy();
    expect(view.getByText('Milk')).toBeTruthy();
    expect(view.getAllByText('2 photos · 2 KB')).toHaveLength(2);
    expect(view.getByText('Locked lists & other photos: 2 KB')).toBeTruthy();
    expect(view.getAllByText('1 KB')).toHaveLength(2);
    expect(view.getByText('Work')).toBeTruthy();
    expect(view.getByText('Report')).toBeTruthy();
    expect(view.getByText('Missing photo')).toBeTruthy();
    expect(view.queryByText('Not in a collection')).toBeNull();
    expect(view.getByTestId('photos-card-standalone')).toBeTruthy();
  });

  it('groups list sections under their collection and navigates to it', async () => {
    const home: CollectionWithCounts = {
      id: 1,
      name: 'Home',
      color: '#A855F7',
      icon: 'folder-outline',
      created_at: 'x',
      position: 0,
      pinned: 0,
      total: 2,
      completed: 0,
    };
    setCollections([home]);
    setLibrary({
      ...LIBRARY,
      groups: [{ ...LIBRARY.groups[0], collectionId: 1 }, LIBRARY.groups[1]],
    });

    const view = await render(<PhotosScreen />);

    const card = view.getByTestId('photos-collection-card-1');
    expect(within(card).getByTestId('photos-collection-1')).toBeTruthy();
    expect(within(card).getByTestId('photos-list-header-1')).toBeTruthy();
    expect(within(card).getByTestId('photos-item-1')).toBeTruthy();
    expect(within(card).getByText('Groceries')).toBeTruthy();
    expect(view.getByText('Home')).toBeTruthy();
    expect(view.getByText('Not in a collection')).toBeTruthy();
    const standalone = view.getByTestId('photos-card-standalone');
    expect(within(standalone).getByTestId('photos-list-header-2')).toBeTruthy();
    expect(within(card).queryByTestId('photos-list-header-2')).toBeNull();

    await fireEvent.press(view.getByTestId('photos-list-header-1'));
    expect(nav.navigate).toHaveBeenCalledWith(ROUTES.ListDetail, { listId: 1 });

    await fireEvent.press(view.getByTestId('photos-collection-1'));
    expect(nav.navigate).toHaveBeenCalledWith(ROUTES.CollectionDetail, { collectionId: 1 });
  });

  it('filters missing photos and removes their references', async () => {
    const view = await render(<PhotosScreen />);

    await fireEvent.press(view.getByTestId('photos-missing-toggle'));

    expect(view.queryByText('Milk')).toBeNull();
    expect(view.getByText('Report')).toBeTruthy();
    await fireEvent.press(view.getByTestId('photos-remove-missing'));

    expect(view.getByText('Remove 1 missing photo reference?')).toBeTruthy();
    const removeButtons = view.getAllByText('Remove missing');
    await fireEvent.press(removeButtons[removeButtons.length - 1]);

    await waitFor(() => expect(repoMocks.removePhotos).toHaveBeenCalledWith([MISSING]));
    expect(getAppStub().clearListItemsCache).toHaveBeenCalled();
    expect(getAppStub().refresh).toHaveBeenCalled();
    expect(libraryMocks.reload).toHaveBeenCalled();
  });

  it('opens the viewer from a photo and the list from an item', async () => {
    const view = await render(<PhotosScreen />);

    await fireEvent.press(view.getByTestId('photos-thumb-1-0'));
    expect(view.getByLabelText('Close')).toBeTruthy();
    await fireEvent.press(view.getByLabelText('Close'));

    await fireEvent.press(view.getByLabelText('Milk'));
    expect(nav.navigate).toHaveBeenCalledWith(ROUTES.ListDetail, { listId: 1 });
  });

  it('renders the empty state when there are no photos', async () => {
    setLibrary({
      groups: [],
      summary: {
        photoCount: 0,
        bytes: 0,
        missingCount: 0,
        storedBytes: 0,
        unlinkedBytes: 0,
        backupEstimate: 4096,
      },
    });

    const view = await render(<PhotosScreen />);

    expect(view.getByText('No photos yet')).toBeTruthy();
    expect(view.getByText('Add photos from an item.')).toBeTruthy();
  });

  it('marks a photo shared and names the other item', async () => {
    const sharedOwners = [
      MILK_OWNER,
      { listId: 1, listName: 'Groceries', itemId: 3, itemName: 'Bread' },
    ];
    const sharedPhoto = { uri: URI_1, bytes: 1024, missing: false, sharedWith: 2, owners: sharedOwners };
    setLibrary({
      ...LIBRARY,
      groups: [
        {
          ...LIBRARY.groups[0],
          items: [
            {
              ...LIBRARY.groups[0].items[0],
              photos: [
                sharedPhoto,
                { uri: URI_2, bytes: 1024, missing: false, sharedWith: 1, owners: [MILK_OWNER] },
              ],
            },
            { id: 3, name: 'Bread', position: 1, bytes: 1024, photos: [sharedPhoto] },
          ],
        },
        LIBRARY.groups[1],
      ],
    });

    const view = await render(<PhotosScreen />);

    expect(view.getByTestId('photos-thumb-1-0').props.accessibilityLabel).toContain('Also in Bread');
    expect(view.getByTestId('photos-thumb-3-0').props.accessibilityLabel).toContain('Also in Milk');
    expect(view.getByText('Also in Bread')).toBeTruthy();

    // The caption wraps inside the tile-width cell instead of widening it.
    expect(flattenStyle(view.getByTestId('photos-cell-1-0').props.style).width).toBe(56);
    expect(flattenStyle(view.getByTestId('photos-owners-1-0').props.style).width).toBe('100%');
    expect(view.getByText('Also in Bread').props.numberOfLines).toBe(3);

    await fireEvent.press(view.getByTestId('photos-owners-1-0'));
    expect(view.getByText('Used in')).toBeTruthy();
    await fireEvent.press(view.getByLabelText('Groceries, Bread'));

    expect(nav.navigate).toHaveBeenCalledWith(ROUTES.ListDetail, { listId: 1 });
  });

  it('shows the missing-photo card with filter and remove buttons', async () => {
    const view = await render(<PhotosScreen />);

    expect(view.getByTestId('photos-missing-card')).toBeTruthy();
    expect(view.getByText('1 missing photo')).toBeTruthy();
    expect(view.getByText('The original files are gone. Only the references remain.')).toBeTruthy();
    expect(view.getByTestId('photos-missing-toggle')).toBeTruthy();
    expect(view.getByTestId('photos-remove-missing')).toBeTruthy();
  });

  it('shows a loading indicator before the first library load', async () => {
    setLibrary(null, true);

    const view = await render(<PhotosScreen />);

    expect(view.queryByTestId('photos-list')).toBeNull();
  });
});
