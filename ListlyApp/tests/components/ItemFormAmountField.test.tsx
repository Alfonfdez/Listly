import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import ItemFormAmountField from '../../src/components/ItemFormAmountField';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { FIELD_HEIGHT } from '../../src/constants/layout';
import { darkColors } from '../../src/constants/themes';
import { en } from '../../src/i18n/en';

function baseProps(overrides: Partial<Parameters<typeof ItemFormAmountField>[0]> = {}) {
  return {
    stacked: false,
    amountDisplay: '2.50',
    onChangeText: vi.fn(),
    onFocus: vi.fn(),
    onBlur: vi.fn(),
    onOpenCalculator: vi.fn(),
    ...overrides,
  };
}

function fieldStyleFor(view: Awaited<ReturnType<typeof render>>) {
  const label = view.getByText(en.item_amount_label);
  return flattenStyle(label.parent?.parent?.props.style);
}

describe('ItemFormAmountField', () => {
  beforeEach(() => resetStub());

  it('renders the label/value and calls onOpenCalculator from the inline trigger', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<ItemFormAmountField {...props} />);

    expect(view.getByText(en.item_amount_label)).toBeTruthy();
    expect(view.getByLabelText(en.item_amount_label).props.value).toBe('2.50');
    await user.press(view.getByLabelText('Open calculator'));
    expect(props.onOpenCalculator).toHaveBeenCalledTimes(1);
  });

  it('forwards amount change, focus and blur callbacks', async () => {
    const props = baseProps();
    const view = await render(<ItemFormAmountField {...props} />);
    const input = view.getByLabelText(en.item_amount_label);

    input.props.onChangeText('9.99');
    input.props.onFocus();
    input.props.onBlur();
    expect(props.onChangeText).toHaveBeenCalledWith('9.99');
    expect(props.onFocus).toHaveBeenCalledTimes(1);
    expect(props.onBlur).toHaveBeenCalledTimes(1);
  });

  it('applies the flex field wrapper only when not stacked', async () => {
    const props = baseProps();
    const view = await render(<ItemFormAmountField {...props} />);
    const inlineStyle = fieldStyleFor(view);
    expect(inlineStyle.flex).toBe(1);
    expect(inlineStyle.minWidth).toBe(0);

    await view.rerender(<ItemFormAmountField {...props} stacked />);
    const stackedStyle = fieldStyleFor(view);
    expect(stackedStyle.flex).toBeUndefined();
    expect(stackedStyle.minWidth).toBeUndefined();
  });

  it('applies field surface, fixed height, zero vertical padding and centered alignment', async () => {
    const view = await render(<ItemFormAmountField {...baseProps()} />);
    const style = flattenStyle(view.getByLabelText(en.item_amount_label).props.style);

    expect(style.backgroundColor).toBe(darkColors.background);
    expect(style.borderColor).toBe(darkColors.border);
    expect(style.height).toBe(FIELD_HEIGHT);
    expect(style.paddingVertical).toBe(0);
    expect(style.textAlignVertical).toBe('center');
    expect(style.minWidth).toBe(0);
  });

  it('updates stacked layout, value and callbacks on rerender', async () => {
    const props = baseProps();
    const view = await render(<ItemFormAmountField {...props} />);
    const nextChange = vi.fn();
    const nextOpen = vi.fn();

    await view.rerender(
      <ItemFormAmountField
        stacked
        amountDisplay="7.25"
        onChangeText={nextChange}
        onFocus={vi.fn()}
        onBlur={vi.fn()}
        onOpenCalculator={nextOpen}
      />,
    );
    const input = view.getByLabelText(en.item_amount_label);
    expect(input.props.value).toBe('7.25');
    input.props.onChangeText('8.00');
    expect(props.onChangeText).not.toHaveBeenCalled();
    expect(nextChange).toHaveBeenCalledWith('8.00');
    const user = userEvent.setup();
    await user.press(view.getByLabelText('Open calculator'));
    expect(nextOpen).toHaveBeenCalledTimes(1);
    expect(fieldStyleFor(view).flex).toBeUndefined();
  });
});
