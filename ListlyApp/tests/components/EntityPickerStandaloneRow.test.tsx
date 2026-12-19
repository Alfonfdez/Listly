import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import EntityPickerStandaloneRow from '../../src/components/EntityPickerStandaloneRow';
import { resetStub, setColors } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ALPHA_TINT, CARD_BORDER_RADIUS } from '../../src/components/componentStyles';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';
import { withAlpha } from '../../src/utils/color';

function baseProps(
  overrides: Partial<Parameters<typeof EntityPickerStandaloneRow>[0]> = {},
) {
  return {
    label: 'No collection',
    selected: false,
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('EntityPickerStandaloneRow', () => {
  beforeEach(() => resetStub());

  it('renders the row label and presses through to onPress', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<EntityPickerStandaloneRow {...props} />);
    const row = view.getByLabelText('No collection');

    expect(row.props.accessibilityRole).toBe('button');
    expect(within(row).getByText('No collection')).toBeTruthy();
    await user.press(row);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('tints and marks the selected row with a primary checkmark', async () => {
    const selected = await render(<EntityPickerStandaloneRow {...baseProps({ selected: true })} />);
    const row = selected.getByLabelText('No collection');
    expect(flattenStyle(row.props.style).backgroundColor).toBe(
      withAlpha(darkColors.primary, ALPHA_TINT),
    );
    expect(row.props.accessibilityState).toEqual({ selected: true });
    const label = within(row).getByText('No collection');
    expect(flattenStyle(label.props.style).color).toBe(darkColors.primary);
    const check = within(row).getByText(ICONS.checkmark);
    expect(check.props.size).toBe(ICON_SIZES.md);
    expect(check.props.color).toBe(darkColors.primary);

    const unselected = await render(<EntityPickerStandaloneRow {...baseProps()} />);
    const unselectedRow = unselected.getByLabelText('No collection');
    expect(within(unselectedRow).queryByText(ICONS.checkmark)).toBeNull();
    const unselectedLabel = within(unselectedRow).getByText('No collection');
    expect(flattenStyle(unselectedLabel.props.style).color).toBe(darkColors.text);
  });

  it('renders the leading collection icon badge with background, border and secondary glyph', async () => {
    const view = await render(<EntityPickerStandaloneRow {...baseProps()} />);
    const row = view.getByLabelText('No collection');
    const glyph = within(row).getByText(ICONS.collection);
    const badgeStyle = flattenStyle(glyph.parent?.props.style);

    expect(badgeStyle.width).toBe(36);
    expect(badgeStyle.height).toBe(36);
    expect(badgeStyle.borderRadius).toBe(CARD_BORDER_RADIUS);
    expect(badgeStyle.backgroundColor).toBe(darkColors.background);
    expect(badgeStyle.borderWidth).toBe(1);
    expect(badgeStyle.borderColor).toBe(darkColors.border);
    expect(badgeStyle.alignItems).toBe('center');
    expect(badgeStyle.justifyContent).toBe('center');
    expect(glyph.props.size).toBe(ICON_SIZES.sm);
    expect(glyph.props.color).toBe(darkColors.textSecondary);
  });

  it('uses active theme colors for the row badge, label and checkmark', async () => {
    setColors({
      background: '#101010',
      border: '#202020',
      primary: '#30A0F0',
      text: '#F0F0F0',
      textSecondary: '#B0B0B0',
    });
    const view = await render(<EntityPickerStandaloneRow {...baseProps({ selected: true })} />);
    const row = view.getByLabelText('No collection');
    const label = within(row).getByText('No collection');
    const glyph = within(row).getByText(ICONS.collection);
    const check = within(row).getByText(ICONS.checkmark);
    const badgeStyle = flattenStyle(glyph.parent?.props.style);

    expect(flattenStyle(row.props.style).backgroundColor).toBe(withAlpha('#30A0F0', ALPHA_TINT));
    expect(flattenStyle(label.props.style).color).toBe('#30A0F0');
    expect(badgeStyle.backgroundColor).toBe('#101010');
    expect(badgeStyle.borderColor).toBe('#202020');
    expect(glyph.props.color).toBe('#B0B0B0');
    expect(check.props.color).toBe('#30A0F0');
  });

  it('updates label, selected checkmark and callback on rerender', async () => {
    const user = userEvent.setup();
    const firstPress = vi.fn();
    const secondPress = vi.fn();
    const view = await render(
      <EntityPickerStandaloneRow {...baseProps({ onPress: firstPress })} />,
    );

    await view.rerender(
      <EntityPickerStandaloneRow
        label="Standalone list"
        selected
        onPress={secondPress}
      />,
    );
    expect(view.queryByLabelText('No collection')).toBeNull();
    expect(view.getByLabelText('Standalone list')).toBeTruthy();
    expect(view.getByText(ICONS.checkmark)).toBeTruthy();
    await user.press(view.getByLabelText('Standalone list'));
    expect(firstPress).not.toHaveBeenCalled();
    expect(secondPress).toHaveBeenCalledTimes(1);
  });
});
