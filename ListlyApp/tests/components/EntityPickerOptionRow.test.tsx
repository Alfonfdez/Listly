import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import EntityPickerOptionRow, {
  type EntityOption,
} from '../../src/components/EntityPickerOptionRow';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ALPHA_TINT } from '../../src/components/componentStyles';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';
import { contrastInk, withAlpha } from '../../src/utils/color';

const KITCHEN: EntityOption = {
  id: 7,
  name: 'Kitchen',
  icon: 'restaurant-outline',
  color: '#F59E0B',
};

const GARDEN: EntityOption = {
  id: 8,
  name: 'Garden',
  icon: 'leaf-outline',
  color: '#10B981',
};

function baseProps(overrides: Partial<Parameters<typeof EntityPickerOptionRow>[0]> = {}) {
  return {
    option: KITCHEN,
    selecting: false,
    selected: false,
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('EntityPickerOptionRow', () => {
  beforeEach(() => resetStub());

  it('renders a navigating row with the name, chevron and press callback', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<EntityPickerOptionRow {...props} />);
    const row = view.getByLabelText('Kitchen');

    expect(row.props.accessibilityRole).toBe('button');
    expect(within(row).getByText('Kitchen')).toBeTruthy();
    expect(within(row).getByText(ICONS.chevronForward)).toBeTruthy();
    expect(within(row).queryByText(ICONS.checkmark)).toBeNull();
    await user.press(row);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('shows the primary checkmark and selected tint for a selected selecting row', async () => {
    const view = await render(
      <EntityPickerOptionRow {...baseProps({ selecting: true, selected: true })} />,
    );
    const row = view.getByLabelText('Kitchen');
    const check = within(row).getByText(ICONS.checkmark);

    expect(row.props.accessibilityState.selected).toBe(true);
    expect(check.props.color).toBe(darkColors.primary);
    expect(flattenStyle(row.props.style).backgroundColor).toBe(
      withAlpha(darkColors.primary, ALPHA_TINT),
    );
    expect(within(row).queryByText(ICONS.chevronForward)).toBeNull();
  });

  it('leaves an unselected selecting row untinted with no trailing icon', async () => {
    const view = await render(
      <EntityPickerOptionRow {...baseProps({ selecting: true, selected: false })} />,
    );
    const row = view.getByLabelText('Kitchen');

    expect(row.props.accessibilityState.selected).toBe(false);
    expect(within(row).queryByText(ICONS.checkmark)).toBeNull();
    expect(within(row).queryByText(ICONS.chevronForward)).toBeNull();
    expect(flattenStyle(row.props.style).backgroundColor).toBeUndefined();
  });

  it('renders the entity icon badge with the option color, 36px size and small icon', async () => {
    const view = await render(<EntityPickerOptionRow {...baseProps()} />);
    const badge = view.getByTestId('entity-icon-badge');
    const badgeStyle = flattenStyle(badge.props.style);
    const icon = within(badge).getByText(KITCHEN.icon);

    expect(badgeStyle.width).toBe(36);
    expect(badgeStyle.height).toBe(36);
    expect(badgeStyle.backgroundColor).toBe(KITCHEN.color);
    expect(icon.props.size).toBe(ICON_SIZES.sm);
    expect(icon.props.color).toBe(contrastInk(KITCHEN.color));
  });

  it('updates option, mode, trailing state and callback on rerender', async () => {
    const user = userEvent.setup();
    const firstPress = vi.fn();
    const secondPress = vi.fn();
    const props = baseProps({ onPress: firstPress });
    const view = await render(<EntityPickerOptionRow {...props} />);

    await view.rerender(
      <EntityPickerOptionRow
        option={GARDEN}
        selecting
        selected
        onPress={secondPress}
      />,
    );
    const row = view.getByLabelText('Garden');
    const badge = view.getByTestId('entity-icon-badge');

    expect(within(row).getByText('Garden')).toBeTruthy();
    expect(within(badge).getByText(GARDEN.icon)).toBeTruthy();
    expect(flattenStyle(badge.props.style).backgroundColor).toBe(GARDEN.color);
    expect(within(row).getByText(ICONS.checkmark)).toBeTruthy();
    expect(within(row).queryByText(ICONS.chevronForward)).toBeNull();
    await user.press(row);
    expect(firstPress).not.toHaveBeenCalled();
    expect(secondPress).toHaveBeenCalledTimes(1);
  });
});
