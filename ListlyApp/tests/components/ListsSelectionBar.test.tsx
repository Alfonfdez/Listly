import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import ListsSelectionBar from '../../src/components/ListsSelectionBar';
import { resetStub } from '../helpers/configStub';
import { ICONS } from '../../src/constants/icons';
import { en } from '../../src/i18n/en';

function baseProps(
  overrides: Partial<Parameters<typeof ListsSelectionBar>[0]> = {},
): Parameters<typeof ListsSelectionBar>[0] {
  return {
    selectedCount: 2,
    allSelectedPinned: false,
    onPinPress: vi.fn(),
    onOpenDeleteConfirm: vi.fn(),
    onExitSelectMode: vi.fn(),
    ...overrides,
  };
}

describe('ListsSelectionBar', () => {
  beforeEach(() => resetStub());

  it('renders count and Delete/Cancel labels and forwards their callbacks', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<ListsSelectionBar {...props} />);

    expect(view.getByText(en.select_selected(2))).toBeTruthy();
    expect(view.getByText(en.select_delete)).toBeTruthy();
    expect(view.getByText(en.common_cancel)).toBeTruthy();

    await user.press(view.getByLabelText(en.select_delete));
    await user.press(view.getByLabelText(en.select_exit_mode));
    expect(props.onOpenDeleteConfirm).toHaveBeenCalledTimes(1);
    expect(props.onExitSelectMode).toHaveBeenCalledTimes(1);
  });

  it('uses mapped accessibility labels and orders Delete before Pin and Cancel', async () => {
    const props = baseProps({ allSelectedPinned: false });
    const view = await render(<ListsSelectionBar {...props} />);
    const actions = view.getByTestId('selection-actions');
    const buttons = within(actions).getAllByRole('button');

    expect(buttons).toHaveLength(3);
    expect(buttons[0].props.accessibilityLabel).toBe(en.select_delete);
    expect(buttons[1].props.accessibilityLabel).toBe(en.select_pin);
    expect(buttons[2].props.accessibilityLabel).toBe(en.select_exit_mode);
    expect(within(buttons[1]).getByText(ICONS.star)).toBeTruthy();
  });

  it('renders the pin action and forwards onPinPress when not all pinned', async () => {
    const user = userEvent.setup();
    const props = baseProps({ allSelectedPinned: false });
    const view = await render(<ListsSelectionBar {...props} />);
    const pin = view.getByLabelText(en.select_pin);

    expect(within(pin).getByText(en.select_pin)).toBeTruthy();
    expect(within(pin).getByText(ICONS.star)).toBeTruthy();
    await user.press(pin);
    expect(props.onPinPress).toHaveBeenCalledTimes(1);
  });

  it('switches to the unpin label and star-outline icon when all selected are pinned', async () => {
    const props = baseProps({ allSelectedPinned: true });
    const view = await render(<ListsSelectionBar {...props} />);
    const pin = view.getByLabelText(en.select_unpin);

    expect(within(pin).getByText(en.select_unpin)).toBeTruthy();
    expect(within(pin).getByText(ICONS.starOutline)).toBeTruthy();
    expect(view.queryByLabelText(en.select_pin)).toBeNull();
  });

  it('updates count, pin state and callbacks on rerender and disables delete/pin at zero', async () => {
    const user = userEvent.setup();
    const first = { onPinPress: vi.fn(), onOpenDeleteConfirm: vi.fn(), onExitSelectMode: vi.fn() };
    const second = { onPinPress: vi.fn(), onOpenDeleteConfirm: vi.fn(), onExitSelectMode: vi.fn() };
    const view = await render(<ListsSelectionBar {...baseProps(first)} />);

    await view.rerender(
      <ListsSelectionBar
        selectedCount={0}
        allSelectedPinned
        {...second}
      />,
    );
    expect(view.getByText(en.select_selected(0))).toBeTruthy();
    const deleteButton = view.getByLabelText(en.select_delete);
    const pinButton = view.getByLabelText(en.select_unpin);
    const cancelButton = view.getByLabelText(en.select_exit_mode);

    expect(deleteButton.props.accessibilityState?.disabled).toBe(true);
    expect(pinButton.props.accessibilityState?.disabled).toBe(true);
    await user.press(deleteButton);
    await user.press(pinButton);
    await user.press(cancelButton);
    expect(first.onOpenDeleteConfirm).not.toHaveBeenCalled();
    expect(first.onPinPress).not.toHaveBeenCalled();
    expect(first.onExitSelectMode).not.toHaveBeenCalled();
    expect(second.onOpenDeleteConfirm).not.toHaveBeenCalled();
    expect(second.onPinPress).not.toHaveBeenCalled();
    expect(second.onExitSelectMode).toHaveBeenCalledTimes(1);
  });
});
