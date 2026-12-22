import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react-native';
import ListDetailPickerModals from '../../src/components/ListDetailPickerModals';
import { resetStub } from '../helpers/configStub';
import { en } from '../../src/i18n/en';
import { ICONS } from '../../src/constants/icons';
import type { CollectionWithCounts, ListWithCounts } from '../../src/database/types';

interface ListPickerProps {
  visible: boolean;
  title: string;
  icon?: string;
  iconTone?: string;
  options: ListWithCounts[];
  excludeListId: number;
  cancelLabel: string;
  emptyLabel?: string;
  onSelect: (list: ListWithCounts) => void;
  onClose: () => void;
}
interface CollectionPickerProps {
  visible: boolean;
  title: string;
  options: CollectionWithCounts[];
  selectedId: number | null;
  standaloneLabel: string;
  cancelLabel: string;
  onSelect: (collectionId: number | null) => void;
  onClose: () => void;
}

const seen = vi.hoisted(() => ({
  lists: [] as ListPickerProps[],
  collections: [] as CollectionPickerProps[],
}));

vi.mock('../../src/components/ListPickerModal', () => ({
  default: (props: ListPickerProps) => {
    seen.lists.push(props);
    return null;
  },
}));
vi.mock('../../src/components/CollectionPickerModal', () => ({
  default: (props: CollectionPickerProps) => {
    seen.collections.push(props);
    return null;
  },
}));

const LIST: ListWithCounts = {
  id: 1,
  name: 'Groceries',
  color: '#22D3EE',
  icon: 'cart-outline',
  collection_id: 10,
  created_at: 'x',
  position: 0,
  pinned: 0,
  kind: 'standard',
  total: 2,
  completed: 1,
};
const TARGET: ListWithCounts = { ...LIST, id: 2, name: 'Recipes' };
const COLLECTION: CollectionWithCounts = {
  id: 10,
  name: 'Home',
  color: '#A855F7',
  icon: 'folder-outline',
  created_at: 'x',
  position: 0,
  pinned: 0,
  total: 0,
  completed: 0,
};

function baseProps(overrides: Partial<Parameters<typeof ListDetailPickerModals>[0]> = {}) {
  return {
    list: LIST,
    collections: [COLLECTION],
    unlockedLists: [TARGET],
    copyPicker: { visible: false, onSelect: vi.fn(), onClose: vi.fn() },
    movePicker: { visible: false, onSelect: vi.fn(), onClose: vi.fn() },
    mergePicker: { visible: false, onSelect: vi.fn(), onClose: vi.fn() },
    ...overrides,
  };
}

describe('ListDetailPickerModals', () => {
  beforeEach(() => {
    resetStub();
    seen.lists = [];
    seen.collections = [];
  });

  it('forwards copy picker props and callbacks', async () => {
    const props = baseProps({
      copyPicker: { visible: true, onSelect: vi.fn(), onClose: vi.fn() },
    });
    await render(<ListDetailPickerModals {...props} />);
    const copy = seen.lists[0];

    expect(copy).toMatchObject({
      visible: true,
      title: en.list_copy_to,
      icon: ICONS.copyToList,
      options: props.unlockedLists,
      excludeListId: 1,
      cancelLabel: en.common_cancel,
    });
    copy.onSelect(TARGET);
    copy.onClose();
    expect(props.copyPicker.onSelect).toHaveBeenCalledWith(TARGET);
    expect(props.copyPicker.onClose).toHaveBeenCalledTimes(1);
  });

  it('forwards move picker props and callbacks', async () => {
    const props = baseProps({
      movePicker: { visible: true, onSelect: vi.fn(), onClose: vi.fn() },
    });
    await render(<ListDetailPickerModals {...props} />);
    const move = seen.collections[0];

    expect(move).toMatchObject({
      visible: true,
      title: en.list_collection_picker_title,
      options: props.collections,
      selectedId: 10,
      standaloneLabel: en.list_collection_none,
      cancelLabel: en.common_cancel,
    });
    move.onSelect(null);
    move.onClose();
    expect(props.movePicker.onSelect).toHaveBeenCalledWith(null);
    expect(props.movePicker.onClose).toHaveBeenCalledTimes(1);
  });

  it('forwards merge picker props and callbacks', async () => {
    const props = baseProps({
      mergePicker: { visible: true, onSelect: vi.fn(), onClose: vi.fn() },
    });
    await render(<ListDetailPickerModals {...props} />);
    const merge = seen.lists[1];

    expect(merge).toMatchObject({
      visible: true,
      title: en.list_merge_into,
      icon: ICONS.merge,
      iconTone: 'warning',
      options: props.unlockedLists,
      excludeListId: 1,
      cancelLabel: en.common_cancel,
      emptyLabel: en.list_merge_empty,
    });
    merge.onSelect(TARGET);
    merge.onClose();
    expect(props.mergePicker.onSelect).toHaveBeenCalledWith(TARGET);
    expect(props.mergePicker.onClose).toHaveBeenCalledTimes(1);
  });

  it('updates visible flags as picker states change', async () => {
    const props = baseProps();
    const view = await render(<ListDetailPickerModals {...props} />);
    expect(seen.lists.map(p => p.visible)).toEqual([false, false]);
    expect(seen.collections[0].visible).toBe(false);

    await view.rerender(
      <ListDetailPickerModals
        {...props}
        movePicker={{ ...props.movePicker, visible: true }}
      />,
    );
    expect(seen.collections[seen.collections.length - 1].visible).toBe(true);
  });

  it('forwards select callbacks with the chosen collection id', async () => {
    const props = baseProps({
      movePicker: { visible: true, onSelect: vi.fn(), onClose: vi.fn() },
    });
    await render(<ListDetailPickerModals {...props} />);
    seen.collections[0].onSelect(10);
    expect(props.movePicker.onSelect).toHaveBeenCalledWith(10);
  });
});
