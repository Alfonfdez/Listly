import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, waitFor, within, act } from '@testing-library/react-native';
import { useEffect, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import PhotosScreen from '../../src/screens/PhotosScreen';
import { buildAppMock, getAppStub, resetAppStub } from '../helpers/appStub';
import { resetStub } from '../helpers/configStub';
import { photoRefKey } from '../../src/utils/photoQueries';
import type { PhotoLibrary } from '../../src/utils/photoLibrary';

const nav = { navigate: vi.fn(), setOptions: vi.fn() };

vi.mock('@react-navigation/native', () => ({
  useNavigation: () => nav,
}));

vi.mock('../../src/context/AppContext', () => ({
  useApp: () => buildAppMock(),
  AppProvider: ({ children }: { children: ReactNode }) => children as ReactNode,
}));

const repoMocks = vi.hoisted(() => ({ removePhotos: vi.fn(), removePhotoRefs: vi.fn() }));

vi.mock('../../src/database', () => ({
  itemPhotoRepo: {
    removePhotos: repoMocks.removePhotos,
    removePhotoRefs: repoMocks.removePhotoRefs,
  },
}));

const selectionMocks = vi.hoisted(() => ({
  selectedIds: new Set<string>(),
  toggleSelectMode: vi.fn(),
  toggleItem: vi.fn(),
  allSelected: vi.fn(() => false),
  toggleSelectAll: vi.fn(),
  reconcileSelection: vi.fn(),
  exitSelectMode: vi.fn(),
}));

vi.mock('../../src/hooks/usePhotoSelection', () => ({
  usePhotoSelection: () => ({
    selectMode: true,
    selectedIds: selectionMocks.selectedIds,
    toggleSelectMode: selectionMocks.toggleSelectMode,
    toggleItem: selectionMocks.toggleItem,
    allSelected: selectionMocks.allSelected,
    toggleSelectAll: selectionMocks.toggleSelectAll,
    reconcileSelection: selectionMocks.reconcileSelection,
    exitSelectMode: selectionMocks.exitSelectMode,
  }),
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
            {
              uri: URI_1,
              bytes: 1024,
              missing: false,
              sharedWith: 1,
              owners: [{ listId: 1, listName: 'Groceries', itemId: 1, itemName: 'Milk' }],
            },
            {
              uri: URI_2,
              bytes: 1024,
              missing: false,
              sharedWith: 1,
              owners: [{ listId: 1, listName: 'Groceries', itemId: 1, itemName: 'Milk' }],
            },
          ],
        },
      ],
    },
  ],
  summary: {
    photoCount: 2,
    bytes: 2048,
    missingCount: 0,
    storedBytes: 2048,
    unlinkedBytes: 0,
    backupEstimate: 6000,
  },
};

describe('PhotosScreen selection', () => {
  beforeEach(() => {
    resetStub();
    resetAppStub();
    nav.setOptions.mockClear();
    repoMocks.removePhotos.mockReset();
    repoMocks.removePhotos.mockResolvedValue({ refsRemoved: 1, filesReleased: 1 });
    repoMocks.removePhotoRefs.mockReset();
    repoMocks.removePhotoRefs.mockResolvedValue({ refsRemoved: 1, filesReleased: 0 });
    selectionMocks.toggleSelectAll.mockClear();
    selectionMocks.toggleItem.mockClear();
    selectionMocks.exitSelectMode.mockClear();
    selectionMocks.reconcileSelection.mockClear();
    selectionMocks.selectedIds = new Set([photoRefKey({ itemId: 1, uri: URI_1 })]);
    libraryMocks.value = { library: LIBRARY, loading: false, error: false, reload: libraryMocks.reload };
  });

  it('offers select-all for the visible photos', async () => {
    const view = await render(<PhotosScreen />);

    expect(view.getByTestId('select-all-row')).toBeTruthy();
    expect(within(view.getByTestId('photos-list')).queryByTestId('select-all-row')).toBeNull();
    expect(view.getByText('Select all photos')).toBeTruthy();
    expect(within(view.getByTestId('select-all-row')).getByText('2 photos')).toBeTruthy();

    await fireEvent.press(view.getByTestId('select-all-row'));
    expect(selectionMocks.toggleSelectAll).toHaveBeenCalledWith([
      photoRefKey({ itemId: 1, uri: URI_1 }),
      photoRefKey({ itemId: 1, uri: URI_2 }),
    ]);
  });

  it('gives every photo a checkbox control in select mode', async () => {
    const view = await render(<PhotosScreen />);
    const selected = view.getByTestId('photos-thumb-1-0');
    const unselected = view.getByTestId('photos-thumb-1-1');

    expect(selected.props.accessibilityRole).toBe('checkbox');
    expect(selected.props.accessibilityState).toMatchObject({ checked: true });
    expect(unselected.props.accessibilityRole).toBe('checkbox');
    expect(unselected.props.accessibilityState).toMatchObject({ checked: false });
    expect(within(selected).getByText('checkbox')).toBeTruthy();
    expect(within(unselected).getByText('checkbox-outline')).toBeTruthy();

    await fireEvent.press(unselected);
    expect(selectionMocks.toggleItem).toHaveBeenCalledWith(photoRefKey({ itemId: 1, uri: URI_2 }));
  });

  it('keeps search visible and functional in select mode', async () => {
    const view = await render(<ScreenWithHeader screen={<PhotosScreen />} />);
    fireEvent.press(view.getByLabelText('Search'));
    const input = await view.findByPlaceholderText('Search photos');
    await act(async () => {
      input.props.onChangeText('Mil');
    });

    expect(view.getByPlaceholderText('Search photos').props.value).toBe('Mil');
    expect(view.getByText('Select all photos')).toBeTruthy();
    await fireEvent.press(view.getByTestId('select-all-row'));
    expect(selectionMocks.toggleSelectAll).toHaveBeenCalledWith([
      photoRefKey({ itemId: 1, uri: URI_1 }),
      photoRefKey({ itemId: 1, uri: URI_2 }),
    ]);
  });

  it('deletes the selected references after confirmation', async () => {
    const view = await render(<PhotosScreen />);

    expect(view.getByText('1 selected')).toBeTruthy();
    await fireEvent.press(view.getByLabelText('Delete'));
    expect(view.getByText('Remove 1 photo reference?')).toBeTruthy();

    const deleteButtons = view.getAllByText('Delete');
    await fireEvent.press(deleteButtons[deleteButtons.length - 1]);

    await waitFor(() =>
      expect(repoMocks.removePhotoRefs).toHaveBeenCalledWith([{ itemId: 1, uri: URI_1 }]));
    expect(repoMocks.removePhotos).not.toHaveBeenCalled();
    expect(selectionMocks.exitSelectMode).toHaveBeenCalled();
    expect(getAppStub().clearListItemsCache).toHaveBeenCalled();
    expect(getAppStub().refresh).toHaveBeenCalled();
    expect(libraryMocks.reload).toHaveBeenCalled();
  });
});

function lastHeaderRight() {
  const calls = nav.setOptions.mock.calls;
  for (let i = calls.length - 1; i >= 0; i--) {
    const opts = calls[i]?.[0];
    if (opts && 'headerRight' in opts) return opts;
  }
  return undefined;
}

function ScreenWithHeader({ screen }: { screen: ReactNode }) {
  const [header, setHeader] = useState<(() => ReactNode) | null>(null);
  useEffect(() => {
    const opts = lastHeaderRight() as { headerRight?: () => ReactNode } | undefined;
    setHeader(() => opts?.headerRight ?? null);
  }, []);
  return (
    <View>
      {screen}
      {header ? header() : null}
    </View>
  );
}
