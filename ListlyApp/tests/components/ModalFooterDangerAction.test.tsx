import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import ModalFooterDangerAction from '../../src/components/ModalFooterDangerAction';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import {
  DANGER_BUTTON_SIZE,
  DISABLED_OPACITY,
  MIN_TAP_TARGET,
} from '../../src/components/componentStyles';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof ModalFooterDangerAction>[0]> = {}) {
  return {
    label: 'Delete item',
    stacked: false,
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('ModalFooterDangerAction', () => {
  beforeEach(() => resetStub());

  it('renders the default delete icon as an icon-only button and calls onPress', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<ModalFooterDangerAction {...props} />);
    const button = view.getByLabelText('Delete item');

    expect(button.props.accessibilityRole).toBe('button');
    expect(within(button).getByText(ICONS.delete)).toBeTruthy();
    expect(within(button).queryByText('Delete item')).toBeNull();
    await user.press(button);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('applies the 46px danger geometry, red border/icon and medium icon size', async () => {
    const view = await render(<ModalFooterDangerAction {...baseProps()} />);
    const button = view.getByLabelText('Delete item');
    const style = flattenStyle(button.props.style);
    const icon = within(button).getByText(ICONS.delete);

    expect(style.width).toBe(DANGER_BUTTON_SIZE);
    expect(style.minHeight).toBe(MIN_TAP_TARGET);
    expect(style.alignSelf).toBe('stretch');
    expect(style.paddingHorizontal).toBe(0);
    expect(style.paddingVertical).toBe(0);
    expect(style.borderWidth).toBe(1);
    expect(style.borderColor).toBe(darkColors.red);
    expect(style.alignItems).toBe('center');
    expect(style.justifyContent).toBe('center');
    expect(icon.props.size).toBe(ICON_SIZES.md);
    expect(icon.props.color).toBe(darkColors.red);
  });

  it('stretches to full width when stacked', async () => {
    const view = await render(<ModalFooterDangerAction {...baseProps({ stacked: true })} />);
    expect(flattenStyle(view.getByLabelText('Delete item').props.style).width).toBe('100%');
  });

  it('blocks presses and applies disabled opacity/state when disabled', async () => {
    const user = userEvent.setup();
    const props = baseProps({ disabled: true });
    const view = await render(<ModalFooterDangerAction {...props} />);
    const button = view.getByLabelText('Delete item');

    expect(button.props.accessibilityState).toEqual({ disabled: true });
    expect(flattenStyle(button.props.style).opacity).toBe(DISABLED_OPACITY);
    await user.press(button);
    expect(props.onPress).not.toHaveBeenCalled();
  });

  it('updates custom icon, stacked/disabled state and callback on rerender', async () => {
    const user = userEvent.setup();
    const firstPress = vi.fn();
    const secondPress = vi.fn();
    const view = await render(
      <ModalFooterDangerAction
        {...baseProps({ disabled: true, onPress: firstPress })}
      />,
    );

    await view.rerender(
      <ModalFooterDangerAction
        label="Remove photo"
        icon={ICONS.close}
        disabled={false}
        stacked
        onPress={secondPress}
      />,
    );
    const button = view.getByLabelText('Remove photo');
    const style = flattenStyle(button.props.style);

    expect(within(button).getByText(ICONS.close)).toBeTruthy();
    expect(within(button).queryByText(ICONS.delete)).toBeNull();
    expect(style.width).toBe('100%');
    expect(style.opacity).not.toBe(DISABLED_OPACITY);
    expect(button.props.accessibilityState).toEqual({ disabled: false });
    await user.press(button);
    expect(firstPress).not.toHaveBeenCalled();
    expect(secondPress).toHaveBeenCalledTimes(1);
  });
});
