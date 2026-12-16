import type { Item, List } from '../../src/database/types';
import { buildPhotoLibrary, type PhotoLibrary } from '../../src/utils/photoLibrary';

export const PHOTO_1 = 'file:///data/user/0/com.listly.app/files/item_photo_1_1.jpg';
export const PHOTO_2 = 'file:///data/user/0/com.listly.app/files/item_photo_2_2.jpg';
export const MISSING = 'file:///data/user/0/com.listly.app/files/item_photo_9_9.jpg';
export const DATA_PHOTO = 'data:image/jpeg;base64,QUJD';

export const LISTS: Pick<List, 'id' | 'name' | 'color' | 'icon' | 'collection_id'>[] = [
  { id: 1, name: 'Groceries', color: '#22D3EE', icon: 'cart-outline', collection_id: null },
  { id: 2, name: 'Work', color: '#34D399', icon: 'briefcase-outline', collection_id: null },
];

export function photoItem(
  id: number,
  listId: number,
  name: string,
  pictures: string | null,
  position = 0,
): Item {
  return {
    id,
    list_id: listId,
    name,
    checked: 0,
    note: null,
    position,
    created_at: 'x',
    updated_at: 'x',
    pictures,
    amount_minor: null,
    quantity: 0,
  };
}

export function makePhotoLibrary(): PhotoLibrary {
  return buildPhotoLibrary({
    items: [
      photoItem(1, 1, 'Milk', JSON.stringify([PHOTO_1, DATA_PHOTO]), 0),
      photoItem(2, 1, 'No photos', null, 1),
      photoItem(3, 1, 'Missing', JSON.stringify([MISSING]), 2),
      photoItem(4, 2, 'Reports', JSON.stringify([PHOTO_2]), 0),
    ],
    lists: LISTS,
    files: [
      { name: 'item_photo_1_1.jpg', size: 1000 },
      { name: 'item_photo_2_2.jpg', size: 2000 },
      { name: 'item_photo_3_3.jpg', size: 500 }, // not referenced: locked/orphan
    ],
    web: false,
  });
}
