import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import AddItemDetailsToggle from '../../src/components/AddItemDetailsToggle';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { BUTTON_BORDER_RADIUS } from '../../src/components/componentStyles';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof AddItemDetailsToggle>[0]> = {}) {
  return {
    expanded: false,
    height: 40,
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('AddItemDetailsToggle', () => {
  beforeEach(() => resetStub());

  it('renders the details toggle with button role/label and calls onPress', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<AddItemDetailsToggle {...props} />);
    const button = view.getByLabelText('Toggle details');

    expect(button.props.accessibilityRole).toBe('button');
    expect(within(button).getByText(ICONS.chevronDown)).toBeTruthy();
    await user.press(button);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('rotates the chevron 180 degrees when expanded and removes the rotation when collapsed', async () => {
    const props = baseProps();
    const view = await render(<AddItemDetailsToggle {...props} />);
    const collapsedIcon = within(view.getByLabelText('Toggle details')).getByText(ICONS.chevronDown);
    expect(flattenStyle(collapsedIcon.props.style).transform).toBeUndefined();

    await view.rerender(<AddItemDetailsToggle {...props} expanded />);
    const expandedIcon = within(view.getByLabelText('Toggle details')).getByText(ICONS.chevronDown);
    expect(flattenStyle(expandedIcon.props.style).transform).toEqual([{ rotate: '180deg' }]);
  });

  it('applies the neutral surface, toggle geometry and passed height', async () => {
    const view = await render(<AddItemDetailsToggle {...baseProps({ height: 52 })} />);
    const style = flattenStyle(view.getByLabelText('Toggle details').props.style);

    expect(style.backgroundColor).toBe(darkColors.background);
    expect(style.borderColor).toBe(darkColors.border);
    expect(style.height).toBe(52);
    expect(style.justifyContent).toBe('center');
    expect(style.alignItems).toBe('center');
    expect(style.borderWidth).toBe(1);
    expect(style.borderRadius).toBe(BUTTON_BORDER_RADIUS);
    expect(style.paddingHorizontal).toBe(10);
  });

  it('uses the small secondary-colored chevron icon', async () => {
    const view = await render(<AddItemDetailsToggle {...baseProps()} />);
    const icon = within(view.getByLabelText('Toggle details')).getByText(ICONS.chevronDown);

    expect(icon.props.size).toBe(ICON_SIZES.sm);
    expect(icon.props.color).toBe(darkColors.textSecondary);
  });

  it('updates expanded state, height and callback on rerender', async () => {
    const user = userEvent.setup();
    const firstPress = vi.fn();
    const secondPress = vi.fn();
    const view = await render(
      <AddItemDetailsToggle {...baseProps({ onPress: firstPress })} />,
    );

    await view.rerender(
      <AddItemDetailsToggle expanded height={56} onPress={secondPress} />,
    );
    const button = view.getByLabelText('Toggle details');
    const style = flattenStyle(button.props.style);

    expect(style.height).toBe(56);
    await user.press(button);
    expect(firstPress).not.toHaveBeenCalled();
    expect(secondPress).toHaveBeenCalledTimes(1);
  });
});
