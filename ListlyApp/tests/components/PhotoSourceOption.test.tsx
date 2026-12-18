import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import PhotoSourceOption from '../../src/components/PhotoSourceOption';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { BUTTON_BORDER_RADIUS } from '../../src/components/componentStyles';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { FONT_WEIGHT } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof PhotoSourceOption>[0]> = {}) {
  return {
    icon: ICONS.camera,
    label: 'Take photo',
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('PhotoSourceOption', () => {
  beforeEach(() => resetStub());

  it('renders the camera option with role/label and calls onPress', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<PhotoSourceOption {...props} />);
    const option = view.getByLabelText('Take photo');

    expect(option.props.accessibilityRole).toBe('button');
    expect(within(option).getByText(ICONS.camera)).toBeTruthy();
    await user.press(option);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('renders the gallery option independently', async () => {
    const user = userEvent.setup();
    const props = baseProps({
      icon: ICONS.images,
      label: 'Add from gallery',
    });
    const view = await render(<PhotoSourceOption {...props} />);
    const option = view.getByLabelText('Add from gallery');

    expect(within(option).getByText(ICONS.images)).toBeTruthy();
    expect(within(option).getByText('Add from gallery')).toBeTruthy();
    await user.press(option);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('applies the surface background and modal option row geometry', async () => {
    const view = await render(<PhotoSourceOption {...baseProps()} />);
    const style = flattenStyle(view.getByLabelText('Take photo').props.style);

    expect(style.backgroundColor).toBe(darkColors.surface);
    expect(style.flexDirection).toBe('row');
    expect(style.alignItems).toBe('center');
    expect(style.gap).toBe(12);
    expect(style.padding).toBe(12);
    expect(style.borderRadius).toBe(BUTTON_BORDER_RADIUS);
    expect(style.marginBottom).toBe(8);
  });

  it('uses a primary xl icon and medium theme-colored control text', async () => {
    const view = await render(<PhotoSourceOption {...baseProps()} />);
    const option = view.getByLabelText('Take photo');
    const icon = within(option).getByText(ICONS.camera);
    const textStyle = flattenStyle(within(option).getByText('Take photo').props.style);

    expect(icon.props.size).toBe(ICON_SIZES.xl);
    expect(icon.props.color).toBe(darkColors.primary);
    expect(textStyle.fontWeight).toBe(FONT_WEIGHT.medium);
    expect(textStyle.color).toBe(darkColors.text);
    expect(typeof textStyle.fontSize).toBe('number');
  });

  it('updates icon, label and callback on rerender', async () => {
    const user = userEvent.setup();
    const firstPress = vi.fn();
    const secondPress = vi.fn();
    const view = await render(
      <PhotoSourceOption {...baseProps({ onPress: firstPress })} />,
    );

    await view.rerender(
      <PhotoSourceOption
        icon={ICONS.images}
        label="Add from gallery"
        onPress={secondPress}
      />,
    );
    const option = view.getByLabelText('Add from gallery');

    expect(view.queryByLabelText('Take photo')).toBeNull();
    expect(within(option).getByText(ICONS.images)).toBeTruthy();
    expect(within(option).queryByText(ICONS.camera)).toBeNull();
    await user.press(option);
    expect(firstPress).not.toHaveBeenCalled();
    expect(secondPress).toHaveBeenCalledTimes(1);
  });
});
