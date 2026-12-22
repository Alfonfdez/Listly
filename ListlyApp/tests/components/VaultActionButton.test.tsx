import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import VaultActionButton from '../../src/components/VaultActionButton';
import { resetStub, setColors, setConfig } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import {
  BUTTON_BORDER_RADIUS,
  DISABLED_STYLE,
  PRESSED_OPACITY,
} from '../../src/components/componentStyles';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { FONT_WEIGHT, TEXT_SIZE_SCALE, TYPE_SCALE } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof VaultActionButton>[0]> = {}) {
  return {
    label: 'Unlock list',
    icon: ICONS.unlock,
    disabled: false,
    variant: 'primary' as const,
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('VaultActionButton', () => {
  beforeEach(() => resetStub());

  it('renders the primary button with label, icon, layout and theme colors', async () => {
    const view = await render(<VaultActionButton {...baseProps()} />);
    const button = view.getByLabelText('Unlock list');
    const style = flattenStyle(button.props.style);
    const icon = within(button).getByText(ICONS.unlock);
    const label = within(button).getByText('Unlock list');

    expect(button.props.accessibilityRole).toBe('button');
    expect(style.flexDirection).toBe('row');
    expect(style.alignItems).toBe('center');
    expect(style.justifyContent).toBe('center');
    expect(style.gap).toBe(8);
    expect(style.alignSelf).toBe('stretch');
    expect(style.paddingVertical).toBe(12);
    expect(style.borderRadius).toBe(BUTTON_BORDER_RADIUS);
    expect(style.marginTop).toBe(4);
    expect(style.backgroundColor).toBe(darkColors.primary);
    expect(icon.props.size).toBe(ICON_SIZES.sm);
    expect(icon.props.color).toBe(darkColors.background);
    expect(flattenStyle(label.props.style).color).toBe(darkColors.background);
    expect(flattenStyle(label.props.style).fontWeight).toBe(FONT_WEIGHT.semibold);
    expect(flattenStyle(label.props.style).fontSize).toBe(TYPE_SCALE.control);
  });

  it('renders the link variant with secondary colors, smaller icon and link layout', async () => {
    const view = await render(
      <VaultActionButton
        {...baseProps({
          label: 'Remove lock',
          icon: ICONS.removeLock,
          variant: 'link',
        })}
      />,
    );
    const button = view.getByLabelText('Remove lock');
    const style = flattenStyle(button.props.style);
    const icon = within(button).getByText(ICONS.removeLock);
    const label = within(button).getByText('Remove lock');

    expect(style.flexDirection).toBe('row');
    expect(style.alignItems).toBe('center');
    expect(style.gap).toBe(6);
    expect(style.marginTop).toBe(4);
    expect(style.opacity).toBe(PRESSED_OPACITY);
    expect(style.backgroundColor).toBeUndefined();
    expect(icon.props.size).toBe(ICON_SIZES.xs);
    expect(icon.props.color).toBe(darkColors.textSecondary);
    expect(flattenStyle(label.props.style).color).toBe(darkColors.textSecondary);
    expect(flattenStyle(label.props.style).fontWeight).toBe(FONT_WEIGHT.medium);
    expect(flattenStyle(label.props.style).fontSize).toBe(TYPE_SCALE.label);
  });

  it('calls onPress when enabled and blocks it while exposing disabled state', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<VaultActionButton {...props} />);
    const button = view.getByLabelText('Unlock list');

    await user.press(button);
    expect(props.onPress).toHaveBeenCalledTimes(1);

    const disabledProps = baseProps({ disabled: true });
    await view.rerender(<VaultActionButton {...disabledProps} />);
    const disabledButton = view.getByLabelText('Unlock list');
    expect(disabledButton.props.accessibilityState).toEqual({ disabled: true });
    expect(flattenStyle(disabledButton.props.style)).toMatchObject(
      flattenStyle(DISABLED_STYLE),
    );
    await user.press(disabledButton);
    expect(disabledProps.onPress).not.toHaveBeenCalled();
  });

  it('updates label, icon, variant, disabled state and callback on rerender', async () => {
    const user = userEvent.setup();
    const firstPress = vi.fn();
    const secondPress = vi.fn();
    const view = await render(<VaultActionButton {...baseProps({ onPress: firstPress })} />);

    await view.rerender(
      <VaultActionButton
        label="Remove lock"
        icon={ICONS.removeLock}
        variant="link"
        disabled={false}
        onPress={secondPress}
      />,
    );
    expect(view.queryByLabelText('Unlock list')).toBeNull();
    const button = view.getByLabelText('Remove lock');
    expect(within(button).getByText(ICONS.removeLock)).toBeTruthy();
    expect(flattenStyle(button.props.style).backgroundColor).toBeUndefined();
    await user.press(button);
    expect(firstPress).not.toHaveBeenCalled();
    expect(secondPress).toHaveBeenCalledTimes(1);
  });

  it('uses active theme colors and scales label font sizes with configured text size', async () => {
    setConfig({ textSize: 'large' });
    setColors({
      background: '#101010',
      primary: '#30A0F0',
      textSecondary: '#B0B0B0',
    });
    const primary = await render(<VaultActionButton {...baseProps()} />);
    const primaryButton = primary.getByLabelText('Unlock list');
    expect(flattenStyle(primaryButton.props.style).backgroundColor).toBe('#30A0F0');
    expect(flattenStyle(within(primaryButton).getByText('Unlock list').props.style).fontSize).toBe(
      Math.round(TYPE_SCALE.control * TEXT_SIZE_SCALE.large),
    );
    expect(flattenStyle(within(primaryButton).getByText('Unlock list').props.style).color).toBe(
      '#101010',
    );

    const link = await render(
      <VaultActionButton
        {...baseProps({ label: 'Remove lock', icon: ICONS.removeLock, variant: 'link' })}
      />,
    );
    const linkButton = link.getByLabelText('Remove lock');
    expect(flattenStyle(within(linkButton).getByText('Remove lock').props.style).fontSize).toBe(
      Math.round(TYPE_SCALE.label * TEXT_SIZE_SCALE.large),
    );
    expect(flattenStyle(within(linkButton).getByText('Remove lock').props.style).color).toBe(
      '#B0B0B0',
    );
  });
});
