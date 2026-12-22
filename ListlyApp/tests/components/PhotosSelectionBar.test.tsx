import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import PhotosSelectionBar from '../../src/components/PhotosSelectionBar';
import { resetStub } from '../helpers/configStub';
import { en } from '../../src/i18n/en';

function baseProps(
  overrides: Partial<Parameters<typeof PhotosSelectionBar>[0]> = {},
): Parameters<typeof PhotosSelectionBar>[0] {
  return {
    selectedCount: 2,
    onDelete: vi.fn(),
    onCancel: vi.fn(),
    ...overrides,
  };
}

describe('PhotosSelectionBar', () => {
  beforeEach(() => resetStub());

  it('renders the localized selected count and Delete/Cancel labels', async () => {
    const view = await render(<PhotosSelectionBar {...baseProps({ selectedCount: 3 })} />);

    expect(view.getByText(en.select_selected(3))).toBeTruthy();
    expect(view.getByText(en.select_delete)).toBeTruthy();
    expect(view.getByText(en.common_cancel)).toBeTruthy();
  });

  it('shows Delete before Cancel with mapped accessibility labels and no pin action', async () => {
    const view = await render(<PhotosSelectionBar {...baseProps()} />);
    const actions = view.getByTestId('selection-actions');
    const buttons = within(actions).getAllByRole('button');

    expect(buttons).toHaveLength(2);
    expect(buttons[0].props.accessibilityLabel).toBe(en.select_delete);
    expect(buttons[1].props.accessibilityLabel).toBe(en.common_cancel);
    expect(within(actions).queryByText(en.select_pin)).toBeNull();
    expect(within(actions).queryByText(en.select_unpin)).toBeNull();
  });

  it('forwards Delete and Cancel presses', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<PhotosSelectionBar {...props} />);

    await user.press(view.getByLabelText(en.select_delete));
    await user.press(view.getByLabelText(en.common_cancel));
    expect(props.onDelete).toHaveBeenCalledTimes(1);
    expect(props.onCancel).toHaveBeenCalledTimes(1);
  });

  it('disables Delete at zero selection while Cancel remains actionable', async () => {
    const user = userEvent.setup();
    const props = baseProps({ selectedCount: 0 });
    const view = await render(<PhotosSelectionBar {...props} />);
    const deleteButton = view.getByLabelText(en.select_delete);
    const cancelButton = view.getByLabelText(en.common_cancel);

    expect(deleteButton.props.accessibilityState?.disabled).toBe(true);
    await user.press(deleteButton);
    await user.press(cancelButton);
    expect(props.onDelete).not.toHaveBeenCalled();
    expect(props.onCancel).toHaveBeenCalledTimes(1);
  });

  it('updates count and swaps callbacks on rerender', async () => {
    const user = userEvent.setup();
    const firstDelete = vi.fn();
    const firstCancel = vi.fn();
    const secondDelete = vi.fn();
    const secondCancel = vi.fn();
    const view = await render(
      <PhotosSelectionBar
        selectedCount={1}
        onDelete={firstDelete}
        onCancel={firstCancel}
      />,
    );

    await view.rerender(
      <PhotosSelectionBar
        selectedCount={4}
        onDelete={secondDelete}
        onCancel={secondCancel}
      />,
    );
    expect(view.getByText(en.select_selected(4))).toBeTruthy();
    await user.press(view.getByLabelText(en.select_delete));
    await user.press(view.getByLabelText(en.common_cancel));
    expect(firstDelete).not.toHaveBeenCalled();
    expect(firstCancel).not.toHaveBeenCalled();
    expect(secondDelete).toHaveBeenCalledTimes(1);
    expect(secondCancel).toHaveBeenCalledTimes(1);
  });
});
