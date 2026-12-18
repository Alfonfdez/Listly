import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import ListHeaderActionButton from '../../src/components/ListHeaderActionButton';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { HIT_SLOP } from '../../src/components/componentStyles';
import { ICONS } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof ListHeaderActionButton>[0]> = {}) {
  return {
    icon: ICONS.copyNames,
    accessibilityLabel: 'Copy names',
    color: darkColors.text,
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('ListHeaderActionButton', () => {
  beforeEach(() => resetStub());

  it('renders the icon with button role and label and calls onPress', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<ListHeaderActionButton {...props} />);
    const button = view.getByLabelText('Copy names');

    expect(button.props.accessibilityRole).toBe('button');
    expect(within(button).getByText(ICONS.copyNames)).toBeTruthy();
    await user.press(button);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('applies the passed color and the 20px icon size', async () => {
    const view = await render(
      <ListHeaderActionButton {...baseProps({ color: darkColors.green })} />,
    );
    const greenIcon = within(view.getByLabelText('Copy names')).getByText(ICONS.copyNames);

    expect(greenIcon.props.color).toBe(darkColors.green);
    expect(greenIcon.props.size).toBe(20);

    await view.rerender(<ListHeaderActionButton {...baseProps({ color: darkColors.text })} />);
    const textIcon = within(view.getByLabelText('Copy names')).getByText(ICONS.copyNames);
    expect(textIcon.props.color).toBe(darkColors.text);
  });

  it('uses 4px padding and the shared hit slop', async () => {
    const view = await render(<ListHeaderActionButton {...baseProps()} />);
    const button = view.getByLabelText('Copy names');

    expect(flattenStyle(button.props.style).padding).toBe(4);
    expect(button.props.hitSlop).toBe(HIT_SLOP);
  });

  it('swaps a copy action to the copied icon with the active color on rerender', async () => {
    const view = await render(<ListHeaderActionButton {...baseProps()} />);
    expect(within(view.getByLabelText('Copy names')).getByText(ICONS.copyNames)).toBeTruthy();

    await view.rerender(
      <ListHeaderActionButton
        {...baseProps({
          icon: ICONS.copied,
          color: darkColors.green,
        })}
      />,
    );
    const icon = within(view.getByLabelText('Copy names')).getByText(ICONS.copied);
    expect(icon.props.color).toBe(darkColors.green);
  });

  it('swaps a lock action to the key icon, new label and new callback on rerender', async () => {
    const user = userEvent.setup();
    const initialPress = vi.fn();
    const changedPress = vi.fn();
    const view = await render(
      <ListHeaderActionButton
        {...baseProps({
          icon: ICONS.lock,
          accessibilityLabel: 'Lock list',
          onPress: initialPress,
        })}
      />,
    );

    await view.rerender(
      <ListHeaderActionButton
        {...baseProps({
          icon: ICONS.key,
          accessibilityLabel: 'Change passphrase',
          onPress: changedPress,
        })}
      />,
    );
    const button = view.getByLabelText('Change passphrase');
    expect(within(button).getByText(ICONS.key)).toBeTruthy();
    await user.press(button);
    expect(initialPress).not.toHaveBeenCalled();
    expect(changedPress).toHaveBeenCalledTimes(1);
  });
});
