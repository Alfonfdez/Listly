import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react-native';
import PhotoOwnersSheet from '../../../src/components/photos/PhotoOwnersSheet';
import { resetStub } from '../../helpers/configStub';
import { flattenStyle } from '../../helpers/style';
import { darkColors } from '../../../src/constants/themes';
import type { PhotoEntry } from '../../../src/utils/photoLibrary';

const OWNER = { listId: 1, listName: 'Groceries', itemId: 1, itemName: 'Milk' };
const OTHER = { listId: 2, listName: 'Work', itemId: 2, itemName: 'Bread' };
const PHOTO: PhotoEntry = {
  uri: 'file:///data/user/0/com.listly.app/files/item_photo_1_1.jpg',
  bytes: 1024,
  missing: false,
  sharedWith: 2,
  owners: [OWNER, OTHER],
};

describe('PhotoOwnersSheet', () => {
  beforeEach(() => resetStub());

  it('lists the owners and highlights the current item', async () => {
    const onClose = vi.fn();
    const onOpenList = vi.fn();
    const view = await render(
      <PhotoOwnersSheet
        ownersFor={{ photo: PHOTO, currentItemId: OWNER.itemId }}
        onClose={onClose}
        onOpenList={onOpenList}
      />,
    );

    expect(view.getByText('Used in')).toBeTruthy();
    expect(view.getByLabelText('Groceries, Milk')).toBeTruthy();
    expect(view.getByLabelText('Work, Bread')).toBeTruthy();
    expect(flattenStyle(view.getByLabelText('Groceries, Milk').props.style).borderColor)
      .toBe(darkColors.primary);
    expect(flattenStyle(view.getByLabelText('Work, Bread').props.style).borderColor)
      .toBe(darkColors.border);
  });

  it('closes and opens the owner list from a row', async () => {
    const onClose = vi.fn();
    const onOpenList = vi.fn();
    const view = await render(
      <PhotoOwnersSheet
        ownersFor={{ photo: PHOTO, currentItemId: OWNER.itemId }}
        onClose={onClose}
        onOpenList={onOpenList}
      />,
    );

    await fireEvent.press(view.getByLabelText('Work, Bread'));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onOpenList).toHaveBeenCalledWith(OTHER.listId);
  });

  it('closes from the footer button', async () => {
    const onClose = vi.fn();
    const view = await render(
      <PhotoOwnersSheet
        ownersFor={{ photo: PHOTO, currentItemId: OWNER.itemId }}
        onClose={onClose}
        onOpenList={vi.fn()}
      />,
    );

    await fireEvent.press(view.getByLabelText('Close'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders nothing when there is no target', async () => {
    const view = await render(
      <PhotoOwnersSheet ownersFor={null} onClose={vi.fn()} onOpenList={vi.fn()} />,
    );

    expect(view.queryByText('Used in')).toBeNull();
  });
});
