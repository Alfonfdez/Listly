import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Text } from 'react-native';
import { render } from '@testing-library/react-native';
import PhotoListGroup from '../../../src/components/photos/PhotoListGroup';
import type { PhotoEntry, PhotoGroup, PhotoItem } from '../../../src/utils/photoLibrary';

const { captured } = vi.hoisted(() => ({
  captured: {
    header: null as Record<string, unknown> | null,
    items: [] as Record<string, unknown>[],
  },
}));

vi.mock('../../../src/components/photos/PhotoSectionHeader', () => ({
  default: (props: Record<string, unknown>) => {
    captured.header = props;
    return <Text testID="list-header">{String(props.name)}</Text>;
  },
}));

vi.mock('../../../src/components/photos/PhotoItemCard', () => ({
  default: (props: Record<string, unknown>) => {
    captured.items.push(props);
    const item = props.item as PhotoItem;
    return <Text testID={`item-${item.id}`}>{item.name}</Text>;
  },
}));

const PHOTO: PhotoEntry = {
  uri: 'file:///photo.jpg',
  bytes: 1024,
  missing: false,
  sharedWith: 1,
  owners: [],
};

const ITEM1: PhotoItem = {
  id: 1,
  name: 'Milk',
  position: 0,
  bytes: 1024,
  photos: [PHOTO],
};

const ITEM2: PhotoItem = {
  id: 2,
  name: 'Bread',
  position: 1,
  bytes: 1024,
  photos: [PHOTO],
};

const GROUP: PhotoGroup = {
  id: 5,
  name: 'Groceries',
  color: '#22D3EE',
  icon: 'cart-outline',
  collectionId: 10,
  bytes: 2048,
  photoCount: 2,
  items: [ITEM1, ITEM2],
};

function baseProps(overrides: Partial<Parameters<typeof PhotoListGroup>[0]> = {}) {
  return {
    group: GROUP,
    selectMode: false,
    selectedIds: new Set<string>(),
    onOpenList: vi.fn(),
    onPhotoPress: vi.fn(),
    onShowOwners: vi.fn(),
    ...overrides,
  };
}

describe('PhotoListGroup', () => {
  beforeEach(() => {
    captured.header = null;
    captured.items = [];
  });

  it('renders the group container and list header props with open callback', async () => {
    const props = baseProps();
    const view = await render(<PhotoListGroup {...props} />);

    expect(view.getByTestId('photos-list-5')).toBeTruthy();
    expect(captured.header).toMatchObject({
      variant: 'list',
      testID: 'photos-list-header-5',
      name: 'Groceries',
      icon: 'cart-outline',
      color: '#22D3EE',
      photoCount: 2,
      bytes: 2048,
      disabled: false,
      onPress: expect.any(Function),
    });
    (captured.header?.onPress as () => void)();
    expect(props.onOpenList).toHaveBeenCalledWith(5);
  });

  it('renders one item card per item with list and selection props', async () => {
    const selectedIds = new Set(['photo-key']);
    const props = baseProps({ selectedIds });
    const view = await render(<PhotoListGroup {...props} />);

    expect(view.getByTestId('item-1')).toBeTruthy();
    expect(view.getByTestId('item-2')).toBeTruthy();
    expect(captured.items).toHaveLength(2);
    expect(captured.items[0]).toMatchObject({
      item: ITEM1,
      listId: 5,
      selectMode: false,
      selectedIds,
    });
    expect(captured.items[1]).toMatchObject({ item: ITEM2, listId: 5 });
  });

  it('forwards photo press and owners callbacks to item cards', async () => {
    const props = baseProps();
    await render(<PhotoListGroup {...props} />);

    (captured.items[0].onPhotoPress as (item: PhotoItem, photo: PhotoEntry, index: number) => void)(
      ITEM1,
      PHOTO,
      0,
    );
    (captured.items[1].onShowOwners as (photo: PhotoEntry, currentItemId: number) => void)(
      PHOTO,
      ITEM2.id,
    );
    (captured.items[0].onOpenList as (listId: number) => void)(5);

    expect(props.onPhotoPress).toHaveBeenCalledWith(ITEM1, PHOTO, 0);
    expect(props.onShowOwners).toHaveBeenCalledWith(PHOTO, ITEM2.id);
    expect(props.onOpenList).toHaveBeenCalledWith(5);
  });

  it('disables the header and forwards select mode to item cards', async () => {
    const selectedIds = new Set(['photo-key']);
    const props = baseProps({ selectMode: true, selectedIds });
    await render(<PhotoListGroup {...props} />);

    expect(captured.header?.disabled).toBe(true);
    expect(captured.items[0]).toMatchObject({ selectMode: true, selectedIds });
    expect(captured.items[1]).toMatchObject({ selectMode: true, selectedIds });
  });

  it('updates header, items and callbacks on rerender', async () => {
    const first = baseProps();
    const view = await render(<PhotoListGroup {...first} />);

    const updatedGroup: PhotoGroup = {
      ...GROUP,
      id: 6,
      name: 'Work',
      icon: 'briefcase-outline',
      bytes: 1024,
      photoCount: 1,
      items: [ITEM2],
    };
    const next = baseProps({
      group: updatedGroup,
      selectMode: true,
      onOpenList: vi.fn(),
      onShowOwners: vi.fn(),
    });
    captured.items = [];
    await view.rerender(<PhotoListGroup {...next} />);

    expect(captured.header).toMatchObject({
      testID: 'photos-list-header-6',
      name: 'Work',
      icon: 'briefcase-outline',
      bytes: 1024,
      photoCount: 1,
      disabled: true,
    });
    expect(captured.items).toHaveLength(1);
    expect(captured.items[0]).toMatchObject({ item: ITEM2, listId: 6, selectMode: true });

    (captured.header?.onPress as () => void)();
    (captured.items[0].onShowOwners as (photo: PhotoEntry, currentItemId: number) => void)(PHOTO, 2);
    expect(first.onOpenList).not.toHaveBeenCalled();
    expect(next.onOpenList).toHaveBeenCalledWith(6);
    expect(first.onShowOwners).not.toHaveBeenCalled();
    expect(next.onShowOwners).toHaveBeenCalledWith(PHOTO, 2);
  });
});
