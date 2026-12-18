import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import AddChooserOptionRow from '../../src/components/AddChooserOptionRow';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { CARD_BORDER_RADIUS } from '../../src/components/componentStyles';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { FONT_WEIGHT } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof AddChooserOptionRow>[0]> = {}) {
  return {
    icon: ICONS.collection,
    label: 'Add collection',
    accessibilityLabel: 'Add collection',
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('AddChooserOptionRow', () => {
  beforeEach(() => resetStub());

  it('renders the leading icon, label and chevron with button role/label and calls onPress', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<AddChooserOptionRow {...props} />);
    const button = view.getByLabelText('Add collection');

    expect(button.props.accessibilityRole).toBe('button');
    expect(within(button).getByText(ICONS.collection)).toBeTruthy();
    expect(within(button).getByText('Add collection')).toBeTruthy();
    expect(within(button).getByText(ICONS.chevronForward)).toBeTruthy();
    await user.press(button);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('applies the neutral surface and modal option row layout', async () => {
    const view = await render(<AddChooserOptionRow {...baseProps()} />);
    const style = flattenStyle(view.getByLabelText('Add collection').props.style);

    expect(style.flexDirection).toBe('row');
    expect(style.alignItems).toBe('center');
    expect(style.gap).toBe(12);
    expect(style.padding).toBe(12);
    expect(style.borderWidth).toBe(1);
    expect(style.borderRadius).toBe(CARD_BORDER_RADIUS);
    expect(style.backgroundColor).toBe(darkColors.background);
    expect(style.borderColor).toBe(darkColors.border);
  });

  it('renders the primary circle badge with a background-colored medium leading icon', async () => {
    const view = await render(
      <AddChooserOptionRow {...baseProps({ icon: ICONS.collection })} />,
    );
    const icon = view.getByText(ICONS.collection);
    const badgeStyle = flattenStyle(icon.parent?.props.style);

    expect(badgeStyle.width).toBe(36);
    expect(badgeStyle.height).toBe(36);
    expect(badgeStyle.borderRadius).toBe(18);
    expect(badgeStyle.backgroundColor).toBe(darkColors.primary);
    expect(icon.props.color).toBe(darkColors.background);
    expect(icon.props.size).toBe(ICON_SIZES.md);
  });

  it('uses flex label styling with medium weight and a small secondary chevron', async () => {
    const view = await render(<AddChooserOptionRow {...baseProps()} />);
    const labelStyle = flattenStyle(view.getByText('Add collection').props.style);
    const chevron = view.getByText(ICONS.chevronForward);

    expect(labelStyle.flex).toBe(1);
    expect(labelStyle.fontWeight).toBe(FONT_WEIGHT.medium);
    expect(labelStyle.color).toBe(darkColors.text);
    expect(chevron.props.size).toBe(ICON_SIZES.sm);
    expect(chevron.props.color).toBe(darkColors.textSecondary);
  });

  it('switches icon, label, accessibility label and callback on rerender', async () => {
    const user = userEvent.setup();
    const collectionPress = vi.fn();
    const listPress = vi.fn();
    const view = await render(
      <AddChooserOptionRow {...baseProps({ onPress: collectionPress })} />,
    );

    await view.rerender(
      <AddChooserOptionRow
        {...baseProps({
          icon: ICONS.list,
          label: 'Add list',
          accessibilityLabel: 'Add list',
          onPress: listPress,
        })}
      />,
    );
    const button = view.getByLabelText('Add list');
    expect(within(button).getByText(ICONS.list)).toBeTruthy();
    expect(within(button).queryByText('Add collection')).toBeNull();
    await user.press(button);
    expect(collectionPress).not.toHaveBeenCalled();
    expect(listPress).toHaveBeenCalledTimes(1);
  });
});
