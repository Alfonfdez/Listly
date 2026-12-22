import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import ListActionRow from '../../src/components/ListActionRow';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ALPHA_TINT, CARD_BORDER_RADIUS } from '../../src/components/componentStyles';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { FONT_WEIGHT } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';
import { withAlpha } from '../../src/utils/color';

function baseProps(overrides: Partial<Parameters<typeof ListActionRow>[0]> = {}) {
  return {
    icon: ICONS.copyToList,
    color: darkColors.primary,
    label: 'Copy items to another list',
    description: 'Copies items to another list',
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('ListActionRow', () => {
  beforeEach(() => resetStub());

  it('renders label and description with button role/accessibility label and calls onPress', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<ListActionRow {...props} />);
    const row = view.getByLabelText('Copy items to another list');

    expect(row.props.accessibilityRole).toBe('button');
    expect(within(row).getByText('Copy items to another list')).toBeTruthy();
    await user.press(row);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('renders the tinted circular badge with passed icon/color and small icon size', async () => {
    const view = await render(<ListActionRow {...baseProps()} />);
    const row = view.getByLabelText('Copy items to another list');
    const icon = within(row).getByText(ICONS.copyToList);
    const badgeStyle = flattenStyle(icon.parent?.props.style);

    expect(badgeStyle.width).toBe(36);
    expect(badgeStyle.height).toBe(36);
    expect(badgeStyle.borderRadius).toBe(CARD_BORDER_RADIUS);
    expect(badgeStyle.backgroundColor).toBe(withAlpha(darkColors.primary, ALPHA_TINT));
    expect(icon.props.size).toBe(ICON_SIZES.sm);
    expect(icon.props.color).toBe(darkColors.primary);
  });

  it('uses theme text label and secondary description styling', async () => {
    const props = baseProps({ description: 'Explains this action' });
    const view = await render(<ListActionRow {...props} />);
    const row = view.getByLabelText(props.label);
    const labelStyle = flattenStyle(within(row).getByText(props.label).props.style);
    const descriptionStyle = flattenStyle(within(row).getByText('Explains this action').props.style);

    expect(labelStyle.color).toBe(darkColors.text);
    expect(descriptionStyle.color).toBe(darkColors.textSecondary);
    expect(descriptionStyle.fontWeight).toBe(FONT_WEIGHT.medium);
  });

  it('colors a destructive row label red while keeping the badge', async () => {
    const props = baseProps({ destructive: true, color: darkColors.red });
    const view = await render(<ListActionRow {...props} />);
    const row = view.getByLabelText(props.label);
    const labelStyle = flattenStyle(within(row).getByText(props.label).props.style);
    const icon = within(row).getByText(ICONS.copyToList);

    expect(labelStyle.color).toBe(darkColors.red);
    expect(icon.props.color).toBe(darkColors.red);
  });

  it('updates icon, color, label, description and callback on rerender', async () => {
    const user = userEvent.setup();
    const firstPress = vi.fn();
    const secondPress = vi.fn();
    const view = await render(
      <ListActionRow {...baseProps({ onPress: firstPress })} />,
    );

    await view.rerender(
      <ListActionRow
        icon={ICONS.delete}
        color={darkColors.warning}
        label="Delete list"
        description="Deletes this list and all its items"
        destructive
        onPress={secondPress}
      />,
    );
    const row = view.getByLabelText('Delete list');
    const icon = within(row).getByText(ICONS.delete);

    expect(view.queryByLabelText('Copy items to another list')).toBeNull();
    expect(within(row).getByText('Deletes this list and all its items')).toBeTruthy();
    expect(icon.props.color).toBe(darkColors.warning);
    await user.press(row);
    expect(firstPress).not.toHaveBeenCalled();
    expect(secondPress).toHaveBeenCalledTimes(1);
  });
});
