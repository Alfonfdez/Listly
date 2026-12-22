import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import ListDetailSearchBar from '../../src/components/ListDetailSearchBar';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { en } from '../../src/i18n/en';

function baseProps(overrides: Partial<Parameters<typeof ListDetailSearchBar>[0]> = {}) {
  return {
    visible: true,
    query: '',
    onQueryChange: vi.fn(),
    style: undefined,
    ...overrides,
  };
}

describe('ListDetailSearchBar', () => {
  beforeEach(() => resetStub());

  it('renders nothing when not visible', async () => {
    const view = await render(<ListDetailSearchBar {...baseProps({ visible: false })} />);
    expect(view.queryByPlaceholderText(en.item_search_placeholder)).toBeNull();
  });

  it('shows the localized placeholder, query value and autofocus when visible', async () => {
    const view = await render(<ListDetailSearchBar {...baseProps({ query: 'milk' })} />);
    const input = view.getByPlaceholderText(en.item_search_placeholder);

    expect(input.props.value).toBe('milk');
    expect(input.props.autoFocus).toBe(true);
  });

  it('forwards query changes', async () => {
    const props = baseProps();
    const view = await render(<ListDetailSearchBar {...props} />);
    const input = view.getByPlaceholderText(en.item_search_placeholder);

    input.props.onChangeText('bread');
    expect(props.onQueryChange).toHaveBeenCalledWith('bread');
  });

  it('forwards clear presses without closing the bar', async () => {
    const user = userEvent.setup();
    const props = baseProps({ query: 'milk' });
    const view = await render(<ListDetailSearchBar {...props} />);

    await user.press(view.getByLabelText(en.common_clear_search));
    expect(props.onQueryChange).toHaveBeenCalledWith('');
  });

  it('hides the clear button while the query is empty', async () => {
    const view = await render(<ListDetailSearchBar {...baseProps()} />);
    expect(view.queryByLabelText(en.common_clear_search)).toBeNull();
  });

  it('applies the passed wrapper style', async () => {
    const view = await render(
      <ListDetailSearchBar {...baseProps({ style: { paddingTop: 12 } })} />,
    );
    const input = view.getByPlaceholderText(en.item_search_placeholder);

    expect(flattenStyle(input.parent?.parent?.props.style).paddingTop).toBe(12);
  });
});
