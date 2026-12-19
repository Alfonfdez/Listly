import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Text } from 'react-native';
import type { ScrollView } from 'react-native';
import type { AnimatedRef } from 'react-native-reanimated';
import { render, userEvent } from '@testing-library/react-native';
import ListDetailBody, { type ListDetailBodyProps } from '../../src/components/ListDetailBody';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ICONS } from '../../src/constants/icons';
import { SORT_DIRECTIONS } from '../../src/utils/itemSort';
import { en } from '../../src/i18n/en';
import type { Item } from '../../src/database/types';

vi.mock('../../src/components/AddItemBar', () => ({
  default: () => null,
}));

const ITEM: Item = {
  id: 1,
  list_id: 1,
  name: 'Milk',
  checked: 0,
  note: null,
  position: 0,
  created_at: '2026-01-01',
  updated_at: '2026-01-01',
  pictures: null,
  amount_minor: null,
  quantity: 0,
};

function baseProps(overrides: Partial<ListDetailBodyProps> = {}): ListDetailBodyProps {
  const searchBar = {
    visible: true,
    query: 'milk',
    onQueryChange: vi.fn(),
    onClose: vi.fn(),
  };
  const batch = {
    sortLabel: 'Sort items: Manual',
    sortActive: false,
    sortDirection: SORT_DIRECTIONS.asc,
    done: 1,
    total: 3,
    onOpenSort: vi.fn(),
    onCompleteAll: vi.fn(),
    onUncompleteAll: vi.fn(),
    onClearCompleted: vi.fn(),
  };
  const selection = {
    selectedCount: 2,
    countLabel: '2 selected',
    deleteLabel: 'Delete',
    cancelLabel: 'Cancel',
    onDelete: vi.fn(),
    onCancel: vi.fn(),
  };
  return {
    keyboardOpen: false,
    keyboardHeight: 0,
    searchBar,
    stickyHeader: {
      header: <Text>Header content</Text>,
      showBatchToolbar: true,
      batch,
    },
    selectAll: {
      visible: true,
      itemIds: [1, 2],
      selectedIds: new Set([1]),
      onToggleSelectAll: vi.fn(),
    },
    itemList: {
      displayItems: [ITEM],
      renderItem: ({ item }) => <Text>{item.name}</Text>,
      sortEnabled: true,
      onDragEnd: vi.fn(),
      noResults: false,
      emptyIcon: ICONS.list,
      scrollRef: {} as AnimatedRef<ScrollView>,
      onContentSizeChange: vi.fn(),
      onScroll: vi.fn(),
      onLayout: vi.fn(),
      contentPaddingTop: 0,
      selectMode: false,
    },
    bottomBar: {
      selectMode: true,
      addItem: {
        listId: 1,
        existingNames: new Set<string>(),
        onAdded: vi.fn(),
      },
      selection,
    },
    ...overrides,
  };
}

describe('ListDetailBody', () => {
  beforeEach(() => resetStub());

  it('applies body layout and keyboard bottom padding', async () => {
    const view = await render(<ListDetailBody {...baseProps()} />);
    const initial = flattenStyle(view.getByTestId('list-body').props.style);
    expect(initial.flex).toBe(1);
    expect(initial.paddingBottom).toBeUndefined();

    await view.rerender(
      <ListDetailBody {...baseProps({ keyboardOpen: true, keyboardHeight: 320 })} />,
    );
    const shifted = flattenStyle(view.getByTestId('list-body').props.style);
    expect(shifted.flex).toBe(1);
    expect(shifted.paddingBottom).toBe(320);
  });

  it('forwards search bar props and top padding', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<ListDetailBody {...props} />);
    const input = view.getByPlaceholderText(en.item_search_placeholder);

    expect(input.props.value).toBe('milk');
    input.props.onChangeText('bread');
    expect(props.searchBar.onQueryChange).toHaveBeenCalledWith('bread');
    const wrapperStyle = flattenStyle(input.parent?.parent?.props.style);
    expect(wrapperStyle.paddingHorizontal).toBe(12);
    expect(wrapperStyle.paddingTop).toBe(12);

    await user.press(view.getByLabelText(en.common_close));
    expect(props.searchBar.onClose).toHaveBeenCalledTimes(1);
  });

  it('forwards sticky header content and batch toolbar props', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<ListDetailBody {...props} />);

    expect(view.getByTestId('list-sticky')).toBeTruthy();
    expect(view.getByText('Header content')).toBeTruthy();
    const sortChip = view.getByLabelText('Sort items: Manual');
    expect(sortChip).toBeTruthy();
    const surfaceStyle = flattenStyle(view.getByTestId('list-header-surface').props.style);
    expect(surfaceStyle.paddingHorizontal).toBe(12);
    expect(surfaceStyle.paddingTop).toBe(10);
    await user.press(sortChip);
    expect(props.stickyHeader.batch.onOpenSort).toHaveBeenCalledTimes(1);

    await view.rerender(
      <ListDetailBody
        {...props}
        stickyHeader={{ ...props.stickyHeader, showBatchToolbar: false }}
      />,
    );
    expect(view.queryByTestId('list-batch-area')).toBeNull();
    expect(view.getByText('Header content')).toBeTruthy();
  });

  it('forwards select-all row and item list props', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<ListDetailBody {...props} />);
    const row = view.getByTestId('select-all-row');

    expect(view.getByText(en.select_count(2))).toBeTruthy();
    expect(view.getByText(en.select_all)).toBeTruthy();
    await user.press(row);
    expect(props.selectAll.onToggleSelectAll).toHaveBeenCalledWith([1, 2]);
    expect(view.getByTestId('item-list')).toBeTruthy();
    expect(view.getByText('Milk')).toBeTruthy();

    await view.rerender(
      <ListDetailBody
        {...props}
        selectAll={{ ...props.selectAll, visible: false }}
        itemList={{ ...props.itemList, contentPaddingTop: 16, selectMode: true }}
      />,
    );
    expect(view.queryByTestId('select-all-row')).toBeNull();
    const listStyle = flattenStyle(view.getByTestId('item-list').props.contentContainerStyle);
    expect(listStyle.paddingTop).toBe(16);
  });

  it('forwards bottom bar props and callbacks', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<ListDetailBody {...props} />);

    expect(view.getByText('2 selected')).toBeTruthy();
    await user.press(view.getByLabelText('Delete'));
    await user.press(view.getByLabelText('Cancel'));
    expect(props.bottomBar.selection.onDelete).toHaveBeenCalledTimes(1);
    expect(props.bottomBar.selection.onCancel).toHaveBeenCalledTimes(1);
  });
});
