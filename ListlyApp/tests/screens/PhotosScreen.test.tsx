import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import PhotosScreen from '../../src/screens/PhotosScreen';
import { buildAppMock, getAppStub, resetAppStub } from '../helpers/appStub';
import { resetStub } from '../helpers/configStub';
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

const repoMocks = vi.hoisted(() => ({ removePhotos: vi.fn() }));

vi.mock('../../src/database', () => ({
  itemRepo: { removePhotos: repoMocks.removePhotos },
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

const LIBRARY: PhotoLibrary = {
  groups: [
    {
      id: 1,
      name: 'Groceries',
      color: '#22D3EE',
      icon: 'cart-outline',
      bytes: 2048,
      photoCount: 2,
      items: [
        {
          id: 1,
          name: 'Milk',
          position: 0,
          bytes: 2048,
          photos: [
            { uri: URI_1, bytes: 1024, missing: false },
            { uri: URI_2, bytes: 1024, missing: false },
          ],
        },
      ],
    },
    {
      id: 2,
      name: 'Work',
      color: '#34D399',
      icon: 'briefcase-outline',
      bytes: 0,
      photoCount: 1,
      items: [
        {
          id: 2,
          name: 'Report',
          position: 0,
          bytes: 0,
          photos: [{ uri: MISSING, bytes: 0, missing: true }],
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
    repoMocks.removePhotos.mockResolvedValue({ refsRemoved: 1, filesRemoved: 1 });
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

  it('shows a loading indicator before the first library load', async () => {
    setLibrary(null, true);

    const view = await render(<PhotosScreen />);

    expect(view.queryByTestId('photos-list')).toBeNull();
  });
});
