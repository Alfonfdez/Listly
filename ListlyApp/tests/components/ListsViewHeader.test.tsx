import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Text } from 'react-native';
import { render, userEvent, within } from '@testing-library/react-native';
import ListsViewHeader from '../../src/components/ListsViewHeader';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { en } from '../../src/i18n/en';
import { SCREEN_PADDING } from '../../src/components/componentStyles';

function baseProps(overrides: Partial<Parameters<typeof ListsViewHeader>[0]> = {}) {
  return {
    header: <Text>Header</Text>,
    searchActive: false,
    query: '',
    onQueryChange: vi.fn(),
    selectMode: false,
    selectableCount: 0,
    allSelected: false,
    selectableListIds: [1, 2],
    selectableCollectionIds: [10],
    onToggleSelectAll: vi.fn(),
    ...overrides,
  };
}

describe('ListsViewHeader', () => {
  beforeEach(() => resetStub());

  it('renders the header and hides search/select-all by default', async () => {
    const view = await render(<ListsViewHeader {...baseProps()} />);
    expect(view.getByText('Header')).toBeTruthy();
    expect(view.queryByPlaceholderText(en.home_search_placeholder)).toBeNull();
    expect(view.queryByTestId('select-all-row')).toBeNull();
  });

  it('shows search and forwards query/clear callbacks', async () => {
    const user = userEvent.setup();
    const props = baseProps({ searchActive: true, query: 'milk' });
    const view = await render(<ListsViewHeader {...props} />);
    const input = view.getByPlaceholderText(en.home_search_placeholder);

    expect(input.props.value).toBe('milk');
    input.props.onChangeText('bread');
    expect(props.onQueryChange).toHaveBeenCalledWith('bread');

    await user.press(view.getByLabelText(en.common_clear_search));
    expect(props.onQueryChange).toHaveBeenLastCalledWith('');
  });

  it('hides the clear button while the query is empty', async () => {
    const view = await render(
      <ListsViewHeader {...baseProps({ searchActive: true, query: '' })} />,
    );
    expect(view.getByPlaceholderText(en.home_search_placeholder)).toBeTruthy();
    expect(view.queryByLabelText(en.common_clear_search)).toBeNull();
  });

  it('hides select-all when inactive or empty and shows it when active', async () => {
    const view = await render(
      <ListsViewHeader {...baseProps({ selectMode: false, selectableCount: 3 })} />,
    );
    expect(view.queryByTestId('select-all-row')).toBeNull();

    await view.rerender(
      <ListsViewHeader {...baseProps({ selectMode: true, selectableCount: 0 })} />,
    );
    expect(view.queryByTestId('select-all-row')).toBeNull();

    await view.rerender(
      <ListsViewHeader {...baseProps({ selectMode: true, selectableCount: 3 })} />,
    );
    expect(view.getByTestId('select-all-row')).toBeTruthy();
  });

  it('shows the count and switches select-all/deselect-all labels', async () => {
    const view = await render(
      <ListsViewHeader {...baseProps({ selectMode: true, selectableCount: 3, allSelected: false })} />,
    );
    const row = view.getByTestId('select-all-row');
    expect(within(row).getByText(en.select_count(3))).toBeTruthy();
    expect(within(row).getByText(en.select_all)).toBeTruthy();

    await view.rerender(
      <ListsViewHeader {...baseProps({ selectMode: true, selectableCount: 3, allSelected: true })} />,
    );
    const selectedRow = view.getByTestId('select-all-row');
    expect(within(selectedRow).getByText(en.deselect_all)).toBeTruthy();
  });

  it('keeps search visible alongside the select-all row in select mode', async () => {
    const props = baseProps({
      searchActive: true,
      selectMode: true,
      query: 'milk',
      selectableCount: 3,
    });
    const view = await render(<ListsViewHeader {...props} />);

    expect(view.getByPlaceholderText(en.home_search_placeholder).props.value).toBe('milk');
    expect(view.getByTestId('select-all-row')).toBeTruthy();
  });

  it('forwards select-all ids and applies the negative margin wrapper', async () => {
    const user = userEvent.setup();
    const props = baseProps({ selectMode: true, selectableCount: 3 });
    const view = await render(<ListsViewHeader {...props} />);
    const row = view.getByTestId('select-all-row');

    expect(flattenStyle(row.parent?.props.style).marginHorizontal).toBe(-SCREEN_PADDING);
    await user.press(row);
    expect(props.onToggleSelectAll).toHaveBeenCalledWith([1, 2], [10]);
  });
});
