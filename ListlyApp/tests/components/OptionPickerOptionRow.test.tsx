import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Text } from 'react-native';
import { fireEvent, render, userEvent, within } from '@testing-library/react-native';
import OptionPickerOptionRow from '../../src/components/settings/OptionPickerOptionRow';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof OptionPickerOptionRow>[0]> = {}) {
  return {
    label: 'Euro',
    selected: false,
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('OptionPickerOptionRow', () => {
  beforeEach(() => resetStub());

  it('renders the label with button role/label and calls onPress', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<OptionPickerOptionRow {...props} />);
    const row = view.getByLabelText('Euro');

    expect(row.props.accessibilityRole).toBe('button');
    expect(within(row).getByText('Euro')).toBeTruthy();
    await user.press(row);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('renders the unselected radio icon with secondary color and large size', async () => {
    const view = await render(<OptionPickerOptionRow {...baseProps()} />);
    const row = view.getByLabelText('Euro');
    const radio = within(row).getByText(ICONS.radioUnselected);

    expect(radio.props.size).toBe(ICON_SIZES.lg);
    expect(radio.props.color).toBe(darkColors.textSecondary);
    expect(within(row).queryByText(ICONS.radioSelected)).toBeNull();
  });

  it('renders the selected radio icon with primary color and large size', async () => {
    const view = await render(
      <OptionPickerOptionRow {...baseProps({ selected: true })} />,
    );
    const row = view.getByLabelText('Euro');
    const radio = within(row).getByText(ICONS.radioSelected);

    expect(radio.props.size).toBe(ICON_SIZES.lg);
    expect(radio.props.color).toBe(darkColors.primary);
    expect(row.props.accessibilityState.selected).toBe(true);
    expect(within(row).queryByText(ICONS.radioUnselected)).toBeNull();
  });

  it('renders an optional leading icon inside the centered wrapper and omits it when absent', async () => {
    const props = baseProps();
    const view = await render(
      <OptionPickerOptionRow {...props} icon={<Text>flag</Text>} />,
    );
    const row = view.getByLabelText('Euro');
    const icon = within(row).getByText('flag');
    const wrapperStyle = flattenStyle(icon.parent?.props.style);

    expect(wrapperStyle.justifyContent).toBe('center');
    expect(wrapperStyle.alignItems).toBe('center');

    await view.rerender(<OptionPickerOptionRow {...props} icon={undefined} />);
    expect(view.queryByText('flag')).toBeNull();
  });

  it('updates label, selected state, icon and callback on rerender', async () => {
    const user = userEvent.setup();
    const firstPress = vi.fn();
    const secondPress = vi.fn();
    const view = await render(
      <OptionPickerOptionRow {...baseProps({ onPress: firstPress })} />,
    );

    await view.rerender(
      <OptionPickerOptionRow
        label="Dollar"
        selected
        icon={<Text>usd</Text>}
        onPress={secondPress}
      />,
    );
    const row = view.getByLabelText('Dollar');

    expect(within(row).getByText('Dollar')).toBeTruthy();
    expect(view.queryByLabelText('Euro')).toBeNull();
    expect(within(row).getByText(ICONS.radioSelected)).toBeTruthy();
    expect(within(row).getByText('usd')).toBeTruthy();
    await user.press(row);
    expect(firstPress).not.toHaveBeenCalled();
    expect(secondPress).toHaveBeenCalledTimes(1);
  });

  it('forwards onLayout to the option row', async () => {
    const onLayout = vi.fn();
    const view = await render(<OptionPickerOptionRow {...baseProps({ onLayout })} />);
    const row = view.getByLabelText('Euro');

    fireEvent(row, 'layout', {
      nativeEvent: { layout: { x: 0, y: 12, width: 240, height: 48 } },
    });

    expect(onLayout).toHaveBeenCalledTimes(1);
    expect(onLayout.mock.calls[0][0].nativeEvent.layout.y).toBe(12);
  });
});
