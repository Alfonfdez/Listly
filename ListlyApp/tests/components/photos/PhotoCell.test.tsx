import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import PhotoCell from '../../../src/components/photos/PhotoCell';
import { PHOTO_TEST_IDS } from '../../../src/components/photos/testIds';
import { resetStub } from '../../helpers/configStub';
import { flattenStyle } from '../../helpers/style';
import { darkColors } from '../../../src/constants/themes';
import { PHOTO_LIBRARY_METRICS } from '../../../src/constants/layout';
import { photoRefKey } from '../../../src/utils/photoQueries';
import type { PhotoEntry, PhotoItem, PhotoOwner } from '../../../src/utils/photoLibrary';
import { en } from '../../../src/i18n/en';

const SELF_OWNER: PhotoOwner = {
  listId: 1,
  listName: 'Groceries',
  itemId: 1,
  itemName: 'Milk',
};
const OTHER_OWNER: PhotoOwner = {
  listId: 2,
  listName: 'Work',
  itemId: 2,
  itemName: 'Bread',
};

const PHOTO: PhotoEntry = {
  uri: 'file:///photo.jpg',
  bytes: 1024,
  missing: false,
  sharedWith: 1,
  owners: [SELF_OWNER],
};
const ITEM: PhotoItem = {
  id: 1,
  name: 'Milk',
  position: 0,
  bytes: 1024,
  photos: [PHOTO],
};

function baseProps(overrides: Partial<Parameters<typeof PhotoCell>[0]> = {}) {
  return {
    item: ITEM,
    photo: PHOTO,
    index: 0,
    selectMode: false,
    selectedIds: new Set<string>(),
    onPhotoPress: vi.fn(),
    onShowOwners: vi.fn(),
    ...overrides,
  };
}

describe('PhotoCell', () => {
  beforeEach(() => resetStub());

  it('renders a normal photo cell and forwards thumbnail press', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<PhotoCell {...props} />);

    expect(view.getByTestId(PHOTO_TEST_IDS.cell(1, 0))).toBeTruthy();
    expect(view.getByText('1 KB')).toBeTruthy();
    const tile = view.getByTestId(PHOTO_TEST_IDS.thumb(1, 0));
    expect(tile.props.accessibilityRole).toBe('imagebutton');
    expect(tile.props.accessibilityLabel).toBe(en.photos_photo_label('1 KB'));

    await user.press(tile);
    expect(props.onPhotoPress).toHaveBeenCalledWith(ITEM, PHOTO, 0);
  });

  it('renders missing-photo labels and ignores presses on missing photos', async () => {
    const user = userEvent.setup();
    const missing: PhotoEntry = { ...PHOTO, bytes: 0, missing: true };
    const props = baseProps({ photo: missing });
    const view = await render(<PhotoCell {...props} />);
    const tile = view.getByTestId(PHOTO_TEST_IDS.thumb(1, 0));

    expect(tile.props.accessibilityLabel).toBe(en.photos_missing_photo);
    expect(view.getByText(en.photos_missing_photo)).toBeTruthy();
    expect(tile.props.accessibilityRole).toBe('imagebutton');
    await user.press(tile);
    expect(props.onPhotoPress).not.toHaveBeenCalled();
  });

  it('shows the shared badge/caption and opens owners from the caption', async () => {
    const user = userEvent.setup();
    const shared: PhotoEntry = {
      ...PHOTO,
      sharedWith: 2,
      owners: [SELF_OWNER, OTHER_OWNER],
    };
    const props = baseProps({ photo: shared });
    const view = await render(<PhotoCell {...props} />);

    expect(view.getByText('2')).toBeTruthy();
    const owners = view.getByTestId(PHOTO_TEST_IDS.owners(1, 0));
    expect(owners.props.accessibilityLabel).toBe(en.photos_also_in('Bread'));
    await user.press(owners);
    expect(props.onShowOwners).toHaveBeenCalledWith(shared, 1);
  });

  it('renders checkbox selection state and primary border in select mode', async () => {
    const user = userEvent.setup();
    const key = photoRefKey({ itemId: 1, uri: PHOTO.uri });
    const props = baseProps({ selectMode: true, selectedIds: new Set([key]) });
    const view = await render(<PhotoCell {...props} />);
    const tile = view.getByTestId(PHOTO_TEST_IDS.thumb(1, 0));
    const style = flattenStyle(tile.props.style);

    expect(tile.props.accessibilityRole).toBe('checkbox');
    expect(tile.props.accessibilityState).toMatchObject({ checked: true });
    expect(style.borderColor).toBe(darkColors.primary);
    expect(style.borderWidth).toBe(PHOTO_LIBRARY_METRICS.selectedBorderWidth);

    await user.press(tile);
    expect(props.onPhotoPress).toHaveBeenCalledTimes(1);
  });

  it('uses muted size text and shared owner labels for shared photos', async () => {
    const shared: PhotoEntry = {
      ...PHOTO,
      sharedWith: 2,
      owners: [SELF_OWNER, OTHER_OWNER],
    };
    const view = await render(<PhotoCell {...baseProps({ photo: shared })} />);
    const size = view.getByText('1 KB');
    const owners = view.getByTestId(PHOTO_TEST_IDS.owners(1, 0));

    expect(flattenStyle(size.props.style).color).toBe(darkColors.textSecondary);
    expect(owners.props.accessibilityLabel).toBe(en.photos_also_in('Bread'));
    expect(view.getByTestId(PHOTO_TEST_IDS.cell(1, 0))).toBeTruthy();
  });
});
