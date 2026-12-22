import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, within } from '@testing-library/react-native';
import OptionPickerSearchField from '../../../src/components/settings/OptionPickerSearchField';
import { resetStub } from '../../helpers/configStub';
import { flattenStyle } from '../../helpers/style';
import { BUTTON_BORDER_RADIUS } from '../../../src/components/componentStyles';
import { ICONS, ICON_SIZES } from '../../../src/constants/icons';
import { darkColors } from '../../../src/constants/themes';
import { TYPE_SCALE } from '../../../src/constants/typography';
import { en } from '../../../src/i18n/en';

function baseProps(overrides: Partial<Parameters<typeof OptionPickerSearchField>[0]> = {}) {
  return {
    value: '',
    onChangeText: vi.fn(),
    ...overrides,
  };
}

describe('OptionPickerSearchField', () => {
  beforeEach(() => resetStub());

  it('renders localized search placeholder and accessibility label', async () => {
    const view = await render(<OptionPickerSearchField {...baseProps()} />);
    const input = view.getByLabelText(en.common_search);

    expect(input.props.placeholder).toBe(en.common_search);
    expect(input.props.autoCorrect).toBe(false);
  });

  it('displays the current query and forwards typed text', async () => {
    const props = baseProps({ value: 'mil' });
    const view = await render(<OptionPickerSearchField {...props} />);
    const input = view.getByLabelText(en.common_search);

    expect(input.props.value).toBe('mil');
    fireEvent.changeText(input, 'milk');
    expect(props.onChangeText).toHaveBeenCalledWith('milk');
  });

  it('shows the clear button only with text and clears the query', async () => {
    const empty = await render(<OptionPickerSearchField {...baseProps()} />);
    expect(empty.queryByLabelText(en.common_clear_search)).toBeNull();

    const props = baseProps({ value: 'mil' });
    const view = await render(<OptionPickerSearchField {...props} />);
    const clear = view.getByLabelText(en.common_clear_search);
    expect(clear.props.children).toBeTruthy();
    fireEvent.press(clear);
    expect(props.onChangeText).toHaveBeenCalledWith('');
  });

  it('uses a compact clear icon size', async () => {
    const view = await render(<OptionPickerSearchField {...baseProps({ value: 'mil' })} />);
    const clear = view.getByLabelText(en.common_clear_search);
    const icon = within(clear).getByText(ICONS.closeCircle);
    expect(icon.props.size).toBe(ICON_SIZES.sm);
  });

  it('applies theme colors and scaled font size', async () => {
    const view = await render(<OptionPickerSearchField {...baseProps()} />);
    const input = view.getByLabelText(en.common_search);
    const style = flattenStyle(input.props.style);

    expect(input.props.placeholderTextColor).toBe(darkColors.textSecondary);
    expect(style.color).toBe(darkColors.text);
    expect(style.fontSize).toBe(TYPE_SCALE.control);
  });

  it('uses the compact search box layout metrics and theme surface', async () => {
    const view = await render(<OptionPickerSearchField {...baseProps()} />);
    const input = view.getByLabelText(en.common_search);
    const container = flattenStyle(input.parent?.props.style);

    expect(container.flexDirection).toBe('row');
    expect(container.alignItems).toBe('center');
    expect(container.gap).toBe(8);
    expect(container.borderWidth).toBe(1);
    expect(container.borderRadius).toBe(BUTTON_BORDER_RADIUS);
    expect(container.paddingHorizontal).toBe(10);
    expect(container.paddingVertical).toBe(8);
    expect(container.marginBottom).toBe(8);
    expect(container.borderColor).toBe(darkColors.border);
    expect(container.backgroundColor).toBe(darkColors.surface);
  });

  it('updates value and callback on rerender', async () => {
    const first = baseProps({ value: 'a', onChangeText: vi.fn() });
    const view = await render(<OptionPickerSearchField {...first} />);
    expect(view.getByLabelText(en.common_search).props.value).toBe('a');

    const secondChange = vi.fn();
    await view.rerender(<OptionPickerSearchField value="ab" onChangeText={secondChange} />);
    const input = view.getByLabelText(en.common_search);
    expect(input.props.value).toBe('ab');
    fireEvent.changeText(input, 'abc');
    expect(secondChange).toHaveBeenCalledWith('abc');
    expect(first.onChangeText).not.toHaveBeenCalled();
  });
});
