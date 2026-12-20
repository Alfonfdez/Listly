import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import SortChip from '../../src/components/SortChip';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ICONS } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';
import { ALPHA_SELECTED, PILL_RADIUS } from '../../src/components/componentStyles';
import { withAlpha } from '../../src/utils/color';

function baseProps(overrides: Partial<Parameters<typeof SortChip>[0]> = {}) {
  return {
    label: 'Sort items: Manual',
    active: false,
    direction: 'asc' as const,
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('SortChip', () => {
  beforeEach(() => resetStub());

  it('renders the inactive outline chip with sort and chevron icons', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<SortChip {...props} />);
    const chip = view.getByTestId('sort-chip');
    const style = flattenStyle(chip.props.style);

    expect(chip.props.accessibilityRole).toBe('button');
    expect(chip.props.accessibilityLabel).toBe('Sort items: Manual');
    expect(style.borderColor).toBe(darkColors.border);
    expect(style.backgroundColor).toBe(darkColors.surface);
    expect(within(chip).getByText(ICONS.sort).props.color).toBe(darkColors.textSecondary);
    expect(within(chip).getByText(ICONS.chevronDown).props.color).toBe(darkColors.textSecondary);
    expect(within(chip).queryByText(ICONS.sortAsc)).toBeNull();
    expect(within(chip).queryByText(ICONS.sortDesc)).toBeNull();
    await user.press(chip);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('renders the active ascending chip with primary fill and direction icon', async () => {
    const view = await render(<SortChip {...baseProps({ active: true, direction: 'asc' })} />);
    const chip = view.getByTestId('sort-chip');
    const style = flattenStyle(chip.props.style);

    expect(style.borderColor).toBe(darkColors.primary);
    expect(style.backgroundColor).toBe(withAlpha(darkColors.primary, ALPHA_SELECTED));
    expect(within(chip).getByText(ICONS.sort).props.color).toBe(darkColors.primary);
    expect(within(chip).getByText(ICONS.sortAsc).props.color).toBe(darkColors.primary);
    expect(within(chip).getByText(ICONS.chevronDown).props.color).toBe(darkColors.textSecondary);
  });

  it('shows the descending direction icon when active descending', async () => {
    const view = await render(<SortChip {...baseProps({ active: true, direction: 'desc' })} />);
    const chip = view.getByTestId('sort-chip');

    expect(within(chip).getByText(ICONS.sortDesc).props.color).toBe(darkColors.primary);
    expect(within(chip).queryByText(ICONS.sortAsc)).toBeNull();
  });

  it('uses the shared pill chip geometry', async () => {
    const view = await render(<SortChip {...baseProps()} />);
    const style = flattenStyle(view.getByTestId('sort-chip').props.style);

    expect(style.flexDirection).toBe('row');
    expect(style.alignItems).toBe('center');
    expect(style.gap).toBe(6);
    expect(style.borderWidth).toBe(1);
    expect(style.borderRadius).toBe(PILL_RADIUS);
    expect(style.paddingHorizontal).toBe(10);
    expect(style.paddingVertical).toBe(6);
  });

  it('updates active state, direction, label and callback on rerender', async () => {
    const user = userEvent.setup();
    const first = baseProps();
    const view = await render(<SortChip {...first} />);
    expect(within(view.getByTestId('sort-chip')).queryByText(ICONS.sortAsc)).toBeNull();

    const next = baseProps({
      label: 'Sort items: Name',
      active: true,
      direction: 'desc',
      onPress: vi.fn(),
    });
    await view.rerender(<SortChip {...next} />);
    const chip = view.getByTestId('sort-chip');

    expect(chip.props.accessibilityLabel).toBe('Sort items: Name');
    expect(within(chip).getByText(ICONS.sortDesc)).toBeTruthy();
    expect(within(chip).queryByText(ICONS.sortAsc)).toBeNull();
    await user.press(chip);
    expect(first.onPress).not.toHaveBeenCalled();
    expect(next.onPress).toHaveBeenCalledTimes(1);
  });
});
