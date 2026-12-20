import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import type { LayoutChangeEvent } from 'react-native';
import SelectionBarActionButton from '../../src/components/SelectionBarActionButton';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { DISABLED_OPACITY } from '../../src/components/componentStyles';
import { ICONS } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';

const layoutEvent = (width: number) =>
  ({ nativeEvent: { layout: { width } } }) as LayoutChangeEvent;

function baseProps(overrides: Partial<Parameters<typeof SelectionBarActionButton>[0]> = {}) {
  return {
    variant: 'delete' as const,
    label: 'Delete',
    accessibilityLabel: 'Delete',
    compact: false,
    stacked: false,
    onPress: vi.fn(),
    onLayout: vi.fn(),
    ...overrides,
  };
}

describe('SelectionBarActionButton', () => {
  beforeEach(() => resetStub());

  it('renders the delete variant with red colors and forwards press/layout', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<SelectionBarActionButton {...props} />);
    const button = view.getByLabelText('Delete');
    const event = layoutEvent(200);

    expect(flattenStyle(button.props.style).backgroundColor).toBe(darkColors.red);
    expect(flattenStyle(button.props.style).borderColor).toBe(darkColors.red);
    expect(within(button).getByText(ICONS.delete).props.color).toBe(darkColors.background);
    expect(flattenStyle(within(button).getByText('Delete').props.style).color).toBe(darkColors.background);
    await user.press(button);
    expect(props.onPress).toHaveBeenCalledTimes(1);
    button.props.onLayout(event);
    expect(props.onLayout).toHaveBeenCalledWith(event);
  });

  it('dims the delete variant and disables it when disabled', async () => {
    const props = baseProps({ disabled: true });
    const view = await render(<SelectionBarActionButton {...props} />);
    const button = view.getByLabelText('Delete');

    expect(button.props.accessibilityState).toEqual({ disabled: true });
    expect(flattenStyle(button.props.style).opacity).toBe(DISABLED_OPACITY);
    expect(flattenStyle(button.props.style).borderColor).toBe(darkColors.border);
    expect(within(button).getByText(ICONS.delete).props.color).toBe(darkColors.textSecondary);
    expect(flattenStyle(within(button).getByText('Delete').props.style).color).toBe(
      darkColors.textSecondary,
    );
  });

  it('renders the pin variant with star colors and forwards press/layout', async () => {
    const user = userEvent.setup();
    const props = baseProps({
      variant: 'pin',
      label: 'Pin',
      accessibilityLabel: 'Pin selection',
    });
    const view = await render(<SelectionBarActionButton {...props} />);
    const button = view.getByLabelText('Pin selection');

    expect(within(button).getByText(ICONS.star).props.color).toBe(darkColors.star);
    expect(flattenStyle(within(button).getByText('Pin').props.style).color).toBe(darkColors.text);
    expect(flattenStyle(button.props.style).borderColor).toBe(darkColors.border);
    expect(flattenStyle(button.props.style).marginLeft).toBe('auto');
    await user.press(button);
    expect(props.onPress).toHaveBeenCalledTimes(1);
    button.props.onLayout(layoutEvent(120));
    expect(props.onLayout).toHaveBeenCalledWith(expect.objectContaining({ nativeEvent: expect.anything() }));
  });

  it('renders the cancel variant and shifts it only when a pin button exists', async () => {
    const first = await render(
      <SelectionBarActionButton {...baseProps({
        variant: 'cancel',
        label: 'Cancel',
        accessibilityLabel: 'Cancel',
      })} />,
    );
    const firstButton = first.getByLabelText('Cancel');
    expect(within(firstButton).getByText(ICONS.close).props.color).toBe(darkColors.textSecondary);
    expect(flattenStyle(within(firstButton).getByText('Cancel').props.style).color).toBe(darkColors.text);
    expect(flattenStyle(firstButton.props.style).marginLeft).toBe('auto');
    expect(firstButton.props.accessibilityState?.disabled).toBeUndefined();

    const withPin = await render(
      <SelectionBarActionButton {...baseProps({
        variant: 'cancel',
        label: 'Cancel',
        accessibilityLabel: 'Cancel',
        hasPin: true,
      })} />,
    );
    expect(flattenStyle(withPin.getByLabelText('Cancel').props.style).marginLeft).toBeUndefined();
  });

  it('applies compact/stacked styles and updates on rerender', async () => {
    const user = userEvent.setup();
    const first = baseProps({ compact: true });
    const view = await render(<SelectionBarActionButton {...first} />);
    expect(flattenStyle(view.getByLabelText('Delete').props.style).flex).toBe(1);

    await view.rerender(
      <SelectionBarActionButton
        variant="cancel"
        label="Close"
        accessibilityLabel="Close selection"
        compact
        stacked
        onPress={vi.fn()}
        onLayout={vi.fn()}
      />,
    );
    const next = view.getByLabelText('Close selection');
    expect(flattenStyle(next.props.style).alignSelf).toBe('stretch');
    expect(flattenStyle(next.props.style).flex).toBeUndefined();
    expect(within(next).getByText('Close')).toBeTruthy();
    expect(view.queryByText('Delete')).toBeNull();

    const nextPress = vi.fn();
    await view.rerender(
      <SelectionBarActionButton
        variant="cancel"
        label="Close"
        accessibilityLabel="Close selection"
        compact={false}
        stacked={false}
        onPress={nextPress}
        onLayout={vi.fn()}
      />,
    );
    await user.press(view.getByLabelText('Close selection'));
    expect(nextPress).toHaveBeenCalledTimes(1);
    expect(first.onPress).not.toHaveBeenCalled();
  });
});
