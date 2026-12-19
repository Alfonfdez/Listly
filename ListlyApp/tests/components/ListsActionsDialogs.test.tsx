import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import ListsActionsDialogs from '../../src/components/ListsActionsDialogs';
import { resetStub } from '../helpers/configStub';
import { en } from '../../src/i18n/en';

function baseProps(
  overrides: Partial<Parameters<typeof ListsActionsDialogs>[0]> = {},
): Parameters<typeof ListsActionsDialogs>[0] {
  return {
    chooserVisible: false,
    onCloseChooser: vi.fn(),
    onAddList: vi.fn(),
    onAddCollection: vi.fn(),
    deleteConfirmVisible: false,
    selectedCount: 2,
    onCancelDeleteConfirm: vi.fn(),
    onConfirmDelete: vi.fn(),
    ...overrides,
  };
}

describe('ListsActionsDialogs', () => {
  beforeEach(() => resetStub());

  it('renders neither dialog when both are hidden', async () => {
    const view = await render(<ListsActionsDialogs {...baseProps()} />);

    expect(view.queryByText(en.home_add_choice_title)).toBeNull();
    expect(view.queryByText(en.select_delete_lists_confirm(2))).toBeNull();
  });

  it('shows the add chooser and forwards Add list/Add collection', async () => {
    const user = userEvent.setup();
    const props = baseProps({ chooserVisible: true });
    const view = await render(<ListsActionsDialogs {...props} />);

    expect(view.getByText(en.home_add_choice_title)).toBeTruthy();
    expect(view.getByText(en.home_add_collection)).toBeTruthy();
    expect(view.getByText(en.home_add)).toBeTruthy();

    await user.press(view.getByLabelText(en.home_add_collection));
    await user.press(view.getByLabelText(en.home_add));
    expect(props.onAddCollection).toHaveBeenCalledTimes(1);
    expect(props.onAddList).toHaveBeenCalledTimes(1);
  });

  it('forwards the chooser close action', async () => {
    const user = userEvent.setup();
    const props = baseProps({ chooserVisible: true });
    const view = await render(<ListsActionsDialogs {...props} />);

    await user.press(view.getByLabelText(en.common_close));
    expect(props.onCloseChooser).toHaveBeenCalledTimes(1);
  });

  it('shows the list delete confirmation and forwards Cancel/Delete', async () => {
    const user = userEvent.setup();
    const props = baseProps({ deleteConfirmVisible: true, selectedCount: 3 });
    const view = await render(<ListsActionsDialogs {...props} />);

    expect(view.getByText(en.select_delete_lists_confirm(3))).toBeTruthy();
    expect(view.getByText(en.select_delete_lists_message)).toBeTruthy();

    await user.press(view.getByLabelText(en.common_cancel));
    await user.press(view.getByLabelText(en.select_delete));
    expect(props.onCancelDeleteConfirm).toHaveBeenCalledTimes(1);
    expect(props.onConfirmDelete).toHaveBeenCalledTimes(1);
  });

  it('updates selected count, visibility and callbacks on rerender', async () => {
    const user = userEvent.setup();
    const first = baseProps({ chooserVisible: false, deleteConfirmVisible: false, selectedCount: 1 });
    const second = baseProps({
      chooserVisible: false,
      deleteConfirmVisible: true,
      selectedCount: 4,
    });
    const view = await render(<ListsActionsDialogs {...first} />);
    expect(view.queryByText(en.home_add_choice_title)).toBeNull();
    expect(view.queryByText(en.select_delete_lists_confirm(1))).toBeNull();

    await view.rerender(<ListsActionsDialogs {...second} />);
    expect(view.queryByText(en.home_add_choice_title)).toBeNull();
    expect(view.getByText(en.select_delete_lists_confirm(4))).toBeTruthy();
    await user.press(view.getByLabelText(en.common_cancel));
    await user.press(view.getByLabelText(en.select_delete));
    expect(first.onCancelDeleteConfirm).not.toHaveBeenCalled();
    expect(first.onConfirmDelete).not.toHaveBeenCalled();
    expect(second.onCancelDeleteConfirm).toHaveBeenCalledTimes(1);
    expect(second.onConfirmDelete).toHaveBeenCalledTimes(1);

    await view.rerender(<ListsActionsDialogs {...second} selectedCount={5} />);
    expect(view.getByText(en.select_delete_lists_confirm(5))).toBeTruthy();
  });
});
