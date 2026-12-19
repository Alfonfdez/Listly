import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import SearchBar from '../../src/components/SearchBar';
import { resetStub, setColors, setConfig } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { BUTTON_BORDER_RADIUS } from '../../src/components/componentStyles';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { TEXT_SIZE_SCALE, TYPE_SCALE } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';
import { en } from '../../src/i18n/en';

function baseProps(overrides: Partial<Parameters<typeof SearchBar>[0]> = {}) {
  return {
    placeholder: 'Search items',
    value: 'milk',
    onChangeText: vi.fn(),
    onClose: vi.fn(),
    autoFocus: false,
    ...overrides,
  };
}

describe('SearchBar', () => {
  beforeEach(() => resetStub());

  it('renders placeholder/value/autoFocus and forwards text changes', async () => {
    const props = baseProps();
    const view = await render(<SearchBar {...props} />);
    const input = view.getByPlaceholderText('Search items');

    expect(input.props.value).toBe('milk');
    expect(input.props.autoFocus).toBe(false);
    input.props.onChangeText('bread');
    expect(props.onChangeText).toHaveBeenCalledWith('bread');
  });

  it('renders search and close icons with accessible close button', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<SearchBar {...props} />);
    const close = view.getByLabelText(en.common_close);
    const searchIcon = view.getByText(ICONS.search);
    const closeIcon = within(close).getByText(ICONS.closeCircle);

    expect(close.props.accessibilityRole).toBe('button');
    expect(searchIcon.props.size).toBe(ICON_SIZES.md);
    expect(searchIcon.props.color).toBe(darkColors.textSecondary);
    expect(closeIcon.props.size).toBe(ICON_SIZES.md);
    expect(closeIcon.props.color).toBe(darkColors.textSecondary);
    await user.press(close);
    expect(props.onClose).toHaveBeenCalledTimes(1);
  });

  it('applies surface colors and container layout styles', async () => {
    const view = await render(<SearchBar {...baseProps()} />);
    const style = flattenStyle(view.getByPlaceholderText('Search items').parent?.props.style);
    const closeStyle = flattenStyle(view.getByLabelText(en.common_close).props.style);

    expect(style.flexDirection).toBe('row');
    expect(style.alignItems).toBe('center');
    expect(style.borderWidth).toBe(1);
    expect(style.borderRadius).toBe(BUTTON_BORDER_RADIUS);
    expect(style.paddingHorizontal).toBe(12);
    expect(style.marginBottom).toBe(16);
    expect(style.backgroundColor).toBe(darkColors.surface);
    expect(style.borderColor).toBe(darkColors.border);
    expect(closeStyle.marginLeft).toBe(8);
  });

  it('applies input flex/padding and secondary placeholder color', async () => {
    const view = await render(<SearchBar {...baseProps()} />);
    const input = view.getByPlaceholderText('Search items');
    const inputStyle = flattenStyle(input.props.style);

    expect(inputStyle.flex).toBe(1);
    expect(inputStyle.paddingVertical).toBe(10);
    expect(inputStyle.color).toBe(darkColors.text);
    expect(inputStyle.fontSize).toBe(TYPE_SCALE.control);
    expect(input.props.placeholderTextColor).toBe(darkColors.textSecondary);
  });

  it('updates props, theme colors and callbacks on rerender', async () => {
    const user = userEvent.setup();
    const first = baseProps();
    const second = baseProps({
      placeholder: 'Search photos',
      value: 'cats',
      autoFocus: true,
      onChangeText: vi.fn(),
      onClose: vi.fn(),
    });
    const view = await render(<SearchBar {...first} />);
    setConfig({ textSize: 'large' });
    setColors({
      surface: '#101010',
      border: '#202020',
      text: '#F0F0F0',
      textSecondary: '#B0B0B0',
    });

    await view.rerender(<SearchBar {...second} />);
    const input = view.getByPlaceholderText('Search photos');
    const inputStyle = flattenStyle(input.props.style);
    const containerStyle = flattenStyle(input.parent?.props.style);

    expect(input.props.value).toBe('cats');
    expect(input.props.autoFocus).toBe(true);
    expect(inputStyle.color).toBe('#F0F0F0');
    expect(inputStyle.fontSize).toBe(Math.round(TYPE_SCALE.control * TEXT_SIZE_SCALE.large));
    expect(input.props.placeholderTextColor).toBe('#B0B0B0');
    expect(containerStyle.backgroundColor).toBe('#101010');
    expect(containerStyle.borderColor).toBe('#202020');

    input.props.onChangeText('dogs');
    expect(first.onChangeText).not.toHaveBeenCalled();
    expect(second.onChangeText).toHaveBeenCalledWith('dogs');
    await user.press(view.getByLabelText(en.common_close));
    expect(first.onClose).not.toHaveBeenCalled();
    expect(second.onClose).toHaveBeenCalledTimes(1);
  });
});
