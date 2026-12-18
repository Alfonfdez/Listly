import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import PhotoSectionAddTile from '../../src/components/PhotoSectionAddTile';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { CARD_BORDER_RADIUS } from '../../src/components/componentStyles';
import { ICONS } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof PhotoSectionAddTile>[0]> = {}) {
  return {
    size: 64,
    icon: ICONS.images,
    iconSize: 22,
    backgroundColor: darkColors.surface,
    borderColor: darkColors.border,
    accessibilityLabel: 'Add photo',
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('PhotoSectionAddTile', () => {
  beforeEach(() => resetStub());

  it('renders the icon with button role/label and calls onPress', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<PhotoSectionAddTile {...props} />);
    const button = view.getByLabelText('Add photo');

    expect(button.props.accessibilityRole).toBe('button');
    expect(within(button).getByText(ICONS.images)).toBeTruthy();
    await user.press(button);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('applies the rounded dashed tile geometry with passed size and colors', async () => {
    const view = await render(
      <PhotoSectionAddTile
        {...baseProps({ size: 48, backgroundColor: darkColors.background, borderColor: darkColors.red })}
      />,
    );
    const style = flattenStyle(view.getByLabelText('Add photo').props.style);

    expect(style.width).toBe(48);
    expect(style.height).toBe(48);
    expect(style.backgroundColor).toBe(darkColors.background);
    expect(style.borderColor).toBe(darkColors.red);
    expect(style.borderWidth).toBe(2);
    expect(style.borderStyle).toBe('dashed');
    expect(style.borderRadius).toBe(CARD_BORDER_RADIUS);
    expect(style.alignItems).toBe('center');
    expect(style.justifyContent).toBe('center');
    expect(style.overflow).toBe('hidden');
  });

  it('renders the passed icon name/size in the secondary color', async () => {
    const view = await render(
      <PhotoSectionAddTile {...baseProps({ icon: ICONS.camera, iconSize: 20 })} />,
    );
    const icon = within(view.getByLabelText('Add photo')).getByText(ICONS.camera);

    expect(icon.props.size).toBe(20);
    expect(icon.props.color).toBe(darkColors.textSecondary);
  });

  it('updates icon, size, dimensions, colors and accessibility label on rerender', async () => {
    const props = baseProps();
    const view = await render(<PhotoSectionAddTile {...props} />);

    await view.rerender(
      <PhotoSectionAddTile
        {...props}
        size={48}
        icon={ICONS.camera}
        iconSize={18}
        backgroundColor={darkColors.background}
        borderColor={darkColors.primary}
        accessibilityLabel="Take photo"
      />,
    );
    const button = view.getByLabelText('Take photo');
    const style = flattenStyle(button.props.style);
    const icon = within(button).getByText(ICONS.camera);

    expect(view.queryByLabelText('Add photo')).toBeNull();
    expect(style.width).toBe(48);
    expect(style.height).toBe(48);
    expect(style.backgroundColor).toBe(darkColors.background);
    expect(style.borderColor).toBe(darkColors.primary);
    expect(icon.props.size).toBe(18);
  });

  it('invokes only the updated callback after rerender', async () => {
    const user = userEvent.setup();
    const firstPress = vi.fn();
    const secondPress = vi.fn();
    const view = await render(
      <PhotoSectionAddTile {...baseProps({ onPress: firstPress })} />,
    );

    await view.rerender(
      <PhotoSectionAddTile {...baseProps({ onPress: secondPress })} />,
    );
    await user.press(view.getByLabelText('Add photo'));
    expect(firstPress).not.toHaveBeenCalled();
    expect(secondPress).toHaveBeenCalledTimes(1);
  });
});
