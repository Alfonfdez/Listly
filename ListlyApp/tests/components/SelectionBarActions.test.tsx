import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, userEvent, within } from '@testing-library/react-native';
import type { LayoutChangeEvent } from 'react-native';
import SelectionBarActions from '../../src/components/SelectionBarActions';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { DISABLED_OPACITY } from '../../src/components/componentStyles';
import { ICONS } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';

const layoutEvent = (width: number) =>
  ({ nativeEvent: { layout: { width } } }) as LayoutChangeEvent;

function baseProps(overrides: Partial<Parameters<typeof SelectionBarActions>[0]> = {}) {
  return {
    disabled: false,
    compact: false,
    stacked: false,
    measure: vi.fn(() => vi.fn()),
    onRowLayout: vi.fn(),
    deleteLabel: 'Delete',
    onDelete: vi.fn(),
    cancelLabel: 'Cancel',
    onCancel: vi.fn(),
    ...overrides,
  };
}

describe('SelectionBarActions', () => {
  it('renders Delete then Cancel and forwards their presses', async () => {
    resetStub();
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<SelectionBarActions {...props} />);
    const actions = view.getByTestId('selection-actions');
    const labels = within(actions)
      .getAllByRole('button')
      .map(button => button.props.accessibilityLabel);

    expect(labels).toEqual(['Delete', 'Cancel']);
    await user.press(view.getByLabelText('Delete'));
    expect(props.onDelete).toHaveBeenCalledTimes(1);
    await user.press(view.getByLabelText('Cancel'));
    expect(props.onCancel).toHaveBeenCalledTimes(1);
  });

  it('renders the optional pin button in order with default icon and press callback', async () => {
    resetStub();
    const user = userEvent.setup();
    const onPin = vi.fn();
    const view = await render(
      <SelectionBarActions
        {...baseProps({
          onPin,
          pinLabel: 'Pin',
          pinAccessibilityLabel: 'Pin selection',
        })}
      />,
    );
    const actions = view.getByTestId('selection-actions');
    const labels = within(actions)
      .getAllByRole('button')
      .map(button => button.props.accessibilityLabel);

    expect(labels).toEqual(['Delete', 'Pin selection', 'Cancel']);
    expect(view.getByText(ICONS.star)).toBeTruthy();
    await user.press(view.getByLabelText('Pin selection'));
    expect(onPin).toHaveBeenCalledTimes(1);

    const noPin = await render(<SelectionBarActions {...baseProps()} />);
    expect(noPin.queryByLabelText('Pin selection')).toBeNull();
    expect(noPin.queryByText(ICONS.star)).toBeNull();
  });

  it('disables delete and pin at zero selection while keeping cancel actionable', async () => {
    resetStub();
    const props = baseProps({
      disabled: true,
      onPin: vi.fn(),
      pinLabel: 'Pin',
      pinAccessibilityLabel: 'Pin selection',
    });
    const view = await render(<SelectionBarActions {...props} />);
    const del = view.getByLabelText('Delete');
    const pin = view.getByLabelText('Pin selection');
    const cancel = view.getByLabelText('Cancel');

    expect(del.props.accessibilityState).toEqual({ disabled: true });
    expect(pin.props.accessibilityState).toEqual({ disabled: true });
    expect(cancel.props.accessibilityState?.disabled).toBeUndefined();
    expect(flattenStyle(del.props.style).opacity).toBe(DISABLED_OPACITY);
    expect(flattenStyle(del.props.style).borderColor).toBe(darkColors.border);
    expect(within(del).getByText('Delete').props.style).toBeTruthy();
    expect(flattenStyle(within(del).getByText('Delete').props.style).color).toBe(darkColors.textSecondary);
    expect(within(pin).getByText(ICONS.star).props.color).toBe(darkColors.textSecondary);
    expect(flattenStyle(within(pin).getByText('Pin').props.style).color).toBe(darkColors.textSecondary);
    expect(flattenStyle(cancel.props.style).opacity).not.toBe(DISABLED_OPACITY);

    fireEvent.press(del);
    fireEvent.press(pin);
    expect(props.onDelete).not.toHaveBeenCalled();
    expect(props.onPin).not.toHaveBeenCalled();
    fireEvent.press(cancel);
    expect(props.onCancel).toHaveBeenCalledTimes(1);
  });

  it('applies enabled colors and the default, compact and stacked layouts', async () => {
    resetStub();
    const props = baseProps({ onPin: vi.fn(), pinLabel: 'Pin', pinAccessibilityLabel: 'Pin selection' });
    const normal = await render(<SelectionBarActions {...props} />);
    const normalActions = normal.getByTestId('selection-actions');
    const del = normal.getByLabelText('Delete');
    const pin = normal.getByLabelText('Pin selection');
    const cancel = normal.getByLabelText('Cancel');

    expect(flattenStyle(normalActions.props.style).flexDirection).toBe('row');
    expect(flattenStyle(del.props.style).backgroundColor).toBe(darkColors.red);
    expect(flattenStyle(del.props.style).borderColor).toBe(darkColors.red);
    expect(within(del).getByText(ICONS.delete).props.color).toBe(darkColors.background);
    expect(flattenStyle(within(del).getByText('Delete').props.style).color).toBe(darkColors.background);
    expect(flattenStyle(pin.props.style).marginLeft).toBe('auto');
    expect(within(pin).getByText(ICONS.star).props.color).toBe(darkColors.star);
    expect(flattenStyle(within(pin).getByText('Pin').props.style).color).toBe(darkColors.text);
    expect(flattenStyle(cancel.props.style).borderColor).toBe(darkColors.border);
    expect(within(cancel).getByText(ICONS.close).props.color).toBe(darkColors.textSecondary);
    expect(flattenStyle(within(cancel).getByText('Cancel').props.style).color).toBe(darkColors.text);

    const compact = await render(<SelectionBarActions {...baseProps({ compact: true })} />);
    for (const label of ['Delete', 'Cancel']) {
      expect(flattenStyle(compact.getByLabelText(label).props.style).flex).toBe(1);
    }

    const stacked = await render(
      <SelectionBarActions {...baseProps({ compact: true, stacked: true })} />,
    );
    expect(flattenStyle(stacked.getByTestId('selection-actions').props.style).flexDirection).toBe('column');
    for (const label of ['Delete', 'Cancel']) {
      const style = flattenStyle(stacked.getByLabelText(label).props.style);
      expect(style.alignSelf).toBe('stretch');
      expect(style.flex).toBeUndefined();
    }
  });

  it('forwards layout callbacks and updates labels, icon and callbacks on rerender', async () => {
    resetStub();
    const user = userEvent.setup();
    const deleteLayout = vi.fn();
    const pinLayout = vi.fn();
    const cancelLayout = vi.fn();
    const measure = vi.fn((index: number) => [deleteLayout, pinLayout, cancelLayout][index]!);
    const onRowLayout = vi.fn();
    const first = baseProps({
      measure,
      onRowLayout,
      onPin: vi.fn(),
      pinLabel: 'Pin',
      pinAccessibilityLabel: 'Pin selection',
      pinIcon: ICONS.star,
    });
    const view = await render(<SelectionBarActions {...first} />);
    const event = layoutEvent(300);

    expect(measure).toHaveBeenCalledWith(0);
    expect(measure).toHaveBeenCalledWith(1);
    expect(measure).toHaveBeenCalledWith(2);
    view.getByTestId('selection-actions').props.onLayout(event);
    expect(onRowLayout).toHaveBeenCalledWith(event);
    view.getByLabelText('Delete').props.onLayout(event);
    expect(deleteLayout).toHaveBeenCalledWith(event);

    const next = baseProps({
      deleteLabel: 'Remove',
      cancelLabel: 'Close',
      onDelete: vi.fn(),
      onCancel: vi.fn(),
      onPin: vi.fn(),
      pinLabel: 'Unpin',
      pinAccessibilityLabel: 'Unpin selection',
      pinIcon: ICONS.starOutline,
    });
    await view.rerender(<SelectionBarActions {...next} />);

    expect(view.queryByText('Delete')).toBeNull();
    expect(view.getByLabelText('Remove')).toBeTruthy();
    expect(view.getByLabelText('Close')).toBeTruthy();
    expect(view.getByText(ICONS.starOutline)).toBeTruthy();
    await user.press(view.getByLabelText('Remove'));
    await user.press(view.getByLabelText('Unpin selection'));
    await user.press(view.getByLabelText('Close'));
    expect(first.onDelete).not.toHaveBeenCalled();
    expect(first.onCancel).not.toHaveBeenCalled();
    expect(first.onPin).not.toHaveBeenCalled();
    expect(next.onDelete).toHaveBeenCalledTimes(1);
    expect(next.onPin).toHaveBeenCalledTimes(1);
    expect(next.onCancel).toHaveBeenCalledTimes(1);
  });
});
