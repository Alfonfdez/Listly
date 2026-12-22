import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import AddItemAmountField from '../../src/components/AddItemAmountField';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { darkColors } from '../../src/constants/themes';
import { en } from '../../src/i18n/en';

function baseProps(overrides: Partial<Parameters<typeof AddItemAmountField>[0]> = {}) {
  return {
    controlHeight: 44,
    amountDisplay: '2.50',
    onChangeText: vi.fn(),
    onFocus: vi.fn(),
    onBlur: vi.fn(),
    onOpenCalculator: vi.fn(),
    ...overrides,
  };
}

describe('AddItemAmountField', () => {
  beforeEach(() => resetStub());

  it('renders the amount value and calculator trigger and opens calculator', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<AddItemAmountField {...props} />);

    expect(view.getByLabelText(en.item_amount_label).props.value).toBe('2.50');
    await user.press(view.getByLabelText('Open calculator'));
    expect(props.onOpenCalculator).toHaveBeenCalledTimes(1);
  });

  it('forwards amount change, focus and blur callbacks', async () => {
    const props = baseProps();
    const view = await render(<AddItemAmountField {...props} />);
    const input = view.getByLabelText(en.item_amount_label);

    input.props.onChangeText('9.99');
    input.props.onFocus();
    input.props.onBlur();
    expect(props.onChangeText).toHaveBeenCalledWith('9.99');
    expect(props.onFocus).toHaveBeenCalledTimes(1);
    expect(props.onBlur).toHaveBeenCalledTimes(1);
  });

  it('applies field surface, passed height, flex/min-width geometry and centered alignment', async () => {
    const view = await render(
      <AddItemAmountField {...baseProps({ controlHeight: 52 })} />,
    );
    const style = flattenStyle(view.getByLabelText(en.item_amount_label).props.style);

    expect(style.backgroundColor).toBe(darkColors.background);
    expect(style.borderColor).toBe(darkColors.border);
    expect(style.height).toBe(52);
    expect(style.flex).toBe(1);
    expect(style.minWidth).toBe(0);
    expect(style.textAlignVertical).toBe('center');
  });

  it('updates value and height on rerender', async () => {
    const props = baseProps();
    const view = await render(<AddItemAmountField {...props} />);

    await view.rerender(
      <AddItemAmountField {...props} amountDisplay="7.25" controlHeight={56} />,
    );
    const input = view.getByLabelText(en.item_amount_label);
    expect(input.props.value).toBe('7.25');
    expect(flattenStyle(input.props.style).height).toBe(56);
  });

  it('invokes only the updated callbacks after rerender', async () => {
    const user = userEvent.setup();
    const firstChange = vi.fn();
    const secondChange = vi.fn();
    const firstOpen = vi.fn();
    const secondOpen = vi.fn();
    const view = await render(
      <AddItemAmountField
        {...baseProps({
          onChangeText: firstChange,
          onOpenCalculator: firstOpen,
        })}
      />,
    );

    await view.rerender(
      <AddItemAmountField
        {...baseProps({
          onChangeText: secondChange,
          onOpenCalculator: secondOpen,
        })}
      />,
    );
    const input = view.getByLabelText(en.item_amount_label);
    input.props.onChangeText('5.00');
    await user.press(view.getByLabelText('Open calculator'));
    expect(firstChange).not.toHaveBeenCalled();
    expect(secondChange).toHaveBeenCalledWith('5.00');
    expect(firstOpen).not.toHaveBeenCalled();
    expect(secondOpen).toHaveBeenCalledTimes(1);
  });
});
