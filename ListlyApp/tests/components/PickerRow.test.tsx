import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Text } from 'react-native';
import { render, userEvent, within } from '@testing-library/react-native';
import { PickerRow } from '../../src/components/PickerRow';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ALPHA_TINT, SMALL_BORDER_RADIUS } from '../../src/components/componentStyles';
import { FONT_WEIGHT } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';
import { withAlpha } from '../../src/utils/color';

function baseProps(overrides: Partial<Parameters<typeof PickerRow>[0]> = {}) {
  return {
    label: 'Kitchen',
    onPress: vi.fn(),
    accessibilityLabel: 'Kitchen',
    ...overrides,
  };
}

describe('PickerRow', () => {
  beforeEach(() => resetStub());

  it('renders the label with button role/label and calls onPress without extra content', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<PickerRow {...props} />);
    const row = view.getByLabelText('Kitchen');

    expect(row.props.accessibilityRole).toBe('button');
    expect(row.props.accessibilityState).toEqual({ selected: false });
    expect(within(row).getByText('Kitchen')).toBeTruthy();
    await user.press(row);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('uses the primary label color when selected and adds the tint only with selectedTint', async () => {
    const props = baseProps();
    const view = await render(<PickerRow {...props} selected />);
    const selected = view.getByLabelText('Kitchen');

    expect(flattenStyle(within(selected).getByText('Kitchen').props.style).color).toBe(
      darkColors.primary,
    );
    expect(flattenStyle(selected.props.style).backgroundColor).toBeUndefined();

    await view.rerender(<PickerRow {...props} selected selectedTint />);
    const tinted = view.getByLabelText('Kitchen');
    expect(flattenStyle(tinted.props.style).backgroundColor).toBe(
      withAlpha(darkColors.primary, ALPHA_TINT),
    );
  });

  it('colors destructive labels red and normal unselected labels with theme text color', async () => {
    const props = baseProps();
    const view = await render(<PickerRow {...props} destructive />);
    expect(flattenStyle(within(view.getByLabelText('Kitchen')).getByText('Kitchen').props.style).color).toBe(
      darkColors.red,
    );

    await view.rerender(<PickerRow {...props} destructive={false} />);
    expect(flattenStyle(within(view.getByLabelText('Kitchen')).getByText('Kitchen').props.style).color).toBe(
      darkColors.text,
    );
  });

  it('renders a styled description with line limits on both lines', async () => {
    const view = await render(
      <PickerRow {...baseProps({ description: 'Moves this list' })} />,
    );
    const row = view.getByLabelText('Kitchen');
    const label = within(row).getByText('Kitchen');
    const description = within(row).getByText('Moves this list');
    const descriptionStyle = flattenStyle(description.props.style);

    expect(label.props.numberOfLines).toBe(2);
    expect(description.props.numberOfLines).toBe(4);
    expect(descriptionStyle.color).toBe(darkColors.textSecondary);
    expect(descriptionStyle.fontWeight).toBe(FONT_WEIGHT.medium);
    expect(descriptionStyle.marginTop).toBe(2);
    expect(typeof descriptionStyle.fontSize).toBe('number');
  });

  it('renders leading/trailing slots and merges custom style with row chrome and themed border', async () => {
    const view = await render(
      <PickerRow
        {...baseProps()}
        leading={<Text>L</Text>}
        trailing={<Text>T</Text>}
        style={{ marginTop: 6 }}
      />,
    );
    const row = view.getByLabelText('Kitchen');
    const style = flattenStyle(row.props.style);

    expect(within(row).getByText('L')).toBeTruthy();
    expect(within(row).getByText('T')).toBeTruthy();
    expect(style.flexDirection).toBe('row');
    expect(style.alignItems).toBe('center');
    expect(style.gap).toBe(12);
    expect(style.paddingVertical).toBe(12);
    expect(style.paddingHorizontal).toBe(8);
    expect(style.borderBottomWidth).toBe(1);
    expect(style.borderBottomColor).toBe(darkColors.border);
    expect(style.borderRadius).toBe(SMALL_BORDER_RADIUS);
    expect(style.marginTop).toBe(6);
  });
});
