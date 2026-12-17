import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import ListDetailSelectAllRow from '../../src/components/ListDetailSelectAllRow';
import { resetStub } from '../helpers/configStub';
import { en } from '../../src/i18n/en';

const ITEM_IDS = [1, 2, 3];

function baseProps(overrides: Partial<Parameters<typeof ListDetailSelectAllRow>[0]> = {}) {
  return {
    visible: true,
    itemIds: ITEM_IDS,
    selectedIds: new Set<number>(),
    onToggleSelectAll: vi.fn(),
    ...overrides,
  };
}

describe('ListDetailSelectAllRow', () => {
  beforeEach(() => resetStub());

  it('renders nothing when not visible', async () => {
    const view = await render(<ListDetailSelectAllRow {...baseProps({ visible: false })} />);
    expect(view.queryByTestId('select-all-row')).toBeNull();
  });

  it('renders nothing when there are no item ids', async () => {
    const view = await render(<ListDetailSelectAllRow {...baseProps({ itemIds: [] })} />);
    expect(view.queryByTestId('select-all-row')).toBeNull();
  });

  it('shows the count and select-all label when not all items are selected', async () => {
    const view = await render(
      <ListDetailSelectAllRow {...baseProps({ selectedIds: new Set([1]) })} />,
    );
    const row = view.getByTestId('select-all-row');

    expect(within(row).getByText(en.select_count(3))).toBeTruthy();
    expect(within(row).getByText(en.select_all)).toBeTruthy();
    expect(row.props.accessibilityState).toEqual({ checked: false });
  });

  it('shows the deselect-all label and checked state when all items are selected', async () => {
    const view = await render(
      <ListDetailSelectAllRow {...baseProps({ selectedIds: new Set(ITEM_IDS) })} />,
    );
    const row = view.getByTestId('select-all-row');

    expect(within(row).getByText(en.deselect_all)).toBeTruthy();
    expect(row.props.accessibilityState).toEqual({ checked: true });
  });

  it('forwards the toggle callback with the item ids', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<ListDetailSelectAllRow {...props} />);

    await user.press(view.getByTestId('select-all-row'));
    expect(props.onToggleSelectAll).toHaveBeenCalledWith(ITEM_IDS);
  });
});
