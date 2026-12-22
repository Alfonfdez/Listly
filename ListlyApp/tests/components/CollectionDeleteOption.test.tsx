import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import CollectionDeleteOption from '../../src/components/CollectionDeleteOption';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { CARD_BORDER_RADIUS } from '../../src/components/componentStyles';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { FONT_WEIGHT } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof CollectionDeleteOption>[0]> = {}) {
  return {
    icon: ICONS.move,
    color: darkColors.primary,
    label: 'Move lists to another collection',
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('CollectionDeleteOption', () => {
  beforeEach(() => resetStub());

  it('renders the icon and label with button role/label and calls onPress', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<CollectionDeleteOption {...props} />);
    const button = view.getByLabelText('Move lists to another collection');

    expect(button.props.accessibilityRole).toBe('button');
    expect(within(button).getByText(ICONS.move)).toBeTruthy();
    expect(within(button).getByText('Move lists to another collection')).toBeTruthy();
    await user.press(button);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('applies the neutral surface and modal option row layout', async () => {
    const view = await render(<CollectionDeleteOption {...baseProps()} />);
    const style = flattenStyle(
      view.getByLabelText('Move lists to another collection').props.style,
    );

    expect(style.flexDirection).toBe('row');
    expect(style.alignItems).toBe('center');
    expect(style.gap).toBe(12);
    expect(style.padding).toBe(12);
    expect(style.borderWidth).toBe(1);
    expect(style.borderRadius).toBe(CARD_BORDER_RADIUS);
    expect(style.backgroundColor).toBe(darkColors.background);
    expect(style.borderColor).toBe(darkColors.border);
  });

  it('renders the circular icon badge with surface styling and the passed icon color', async () => {
    const view = await render(
      <CollectionDeleteOption {...baseProps({ color: darkColors.red })} />,
    );
    const icon = view.getByText(ICONS.move);
    const badgeStyle = flattenStyle(icon.parent?.props.style);

    expect(badgeStyle.width).toBe(28);
    expect(badgeStyle.height).toBe(28);
    expect(badgeStyle.borderRadius).toBe(14);
    expect(badgeStyle.borderWidth).toBe(1);
    expect(badgeStyle.backgroundColor).toBe(darkColors.background);
    expect(badgeStyle.borderColor).toBe(darkColors.border);
    expect(icon.props.color).toBe(darkColors.red);
    expect(icon.props.size).toBe(ICON_SIZES.xs);
  });

  it('uses the medium weight theme text style for the label', async () => {
    const view = await render(<CollectionDeleteOption {...baseProps()} />);
    const label = view.getByText('Move lists to another collection');
    const style = flattenStyle(label.props.style);

    expect(style.fontWeight).toBe(FONT_WEIGHT.medium);
    expect(style.color).toBe(darkColors.text);
    expect(typeof style.fontSize).toBe('number');
  });

  it('updates icon, color, label and callback on rerender', async () => {
    const user = userEvent.setup();
    const initialPress = vi.fn();
    const deletePress = vi.fn();
    const view = await render(
      <CollectionDeleteOption
        {...baseProps({ onPress: initialPress })}
      />,
    );

    await view.rerender(
      <CollectionDeleteOption
        {...baseProps({
          icon: ICONS.delete,
          color: darkColors.red,
          label: 'Delete lists too',
          onPress: deletePress,
        })}
      />,
    );
    const button = view.getByLabelText('Delete lists too');
    const icon = within(button).getByText(ICONS.delete);
    expect(icon.props.color).toBe(darkColors.red);
    expect(within(button).queryByText('Move lists to another collection')).toBeNull();
    await user.press(button);
    expect(initialPress).not.toHaveBeenCalled();
    expect(deletePress).toHaveBeenCalledTimes(1);
  });
});
