import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ComponentProps } from 'react';
import { render, userEvent } from '@testing-library/react-native';
import AddItemNumericFields from '../../src/components/AddItemNumericFields';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { en } from '../../src/i18n/en';
import { AMOUNT_FORMATS } from '../../src/constants/types';
import { CURRENCY_NONE } from '../../src/constants/currencies';
import { formatAmount, lineTotalMinor } from '../../src/utils/numeric';

type Props = ComponentProps<typeof AddItemNumericFields>;

function baseProps(overrides: Partial<Props> = {}): Props {
  return {
    numeric: true,
    stacked: false,
    controlHeight: 44,
    format: { currency: CURRENCY_NONE, amountFormat: AMOUNT_FORMATS.plain },
    onOpenCalculator: vi.fn(),
    draft: {
      amountDisplay: '2.50',
      onAmountChange: vi.fn(),
      onAmountFocus: vi.fn(),
      onAmountBlur: vi.fn(),
      amountMinor: 250,
      quantity: 2,
      setQuantity: vi.fn(),
    },
    ...overrides,
  };
}

describe('AddItemNumericFields', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders nothing for non-numeric lists', async () => {
    const view = await render(<AddItemNumericFields {...baseProps({ numeric: false })} />);
    expect(view.queryByTestId('add-item-numeric-fields')).toBeNull();
    expect(view.queryByLabelText(en.item_amount_label)).toBeNull();
  });

  it('renders inline fields, control height and calculator/quantity callbacks', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<AddItemNumericFields {...props} />);

    const rootStyle = flattenStyle(view.getByTestId('add-item-numeric-fields').props.style);
    expect(rootStyle.flexDirection).toBe('row');
    expect(rootStyle.marginTop).toBe(4);
    expect(view.getByLabelText(en.item_amount_label).props.value).toBe('2.50');
    expect(flattenStyle(view.getByLabelText(en.item_amount_label).props.style).height).toBe(44);
    expect(view.getByLabelText(en.item_quantity_label)).toBeTruthy();
    expect(view.getByLabelText(new RegExp(`^${en.item_line_total_label}: `))).toBeTruthy();

    await user.press(view.getByLabelText('Open calculator'));
    expect(props.onOpenCalculator).toHaveBeenCalledTimes(1);
    await user.press(view.getByLabelText(`${en.item_quantity_label} +`));
    expect(props.draft.setQuantity).toHaveBeenCalledWith(3);
  });

  it('forwards amount change, focus and blur callbacks', async () => {
    const props = baseProps();
    const view = await render(<AddItemNumericFields {...props} />);
    const amount = view.getByLabelText(en.item_amount_label);

    amount.props.onChangeText('9.99');
    amount.props.onFocus();
    amount.props.onBlur();

    expect(props.draft.onAmountChange).toHaveBeenCalledWith('9.99');
    expect(props.draft.onAmountFocus).toHaveBeenCalledTimes(1);
    expect(props.draft.onAmountBlur).toHaveBeenCalledTimes(1);
  });

  it('renders the stacked layout and aligns the line total to the right', async () => {
    const view = await render(<AddItemNumericFields {...baseProps({ stacked: true })} />);
    const rootStyle = flattenStyle(view.getByTestId('add-item-numeric-fields').props.style);
    expect(rootStyle.gap).toBe(8);
    expect(rootStyle.flexDirection).toBeUndefined();

    const total = view.getByLabelText(new RegExp(`^${en.item_line_total_label}: `));
    expect(flattenStyle(total.props.style).marginLeft).toBe('auto');
    expect(view.getByLabelText(en.item_amount_label)).toBeTruthy();
    expect(view.getByLabelText(en.item_quantity_label)).toBeTruthy();
  });

  it('formats the line total from the currency and amount format', async () => {
    const format = {
      currency: 'currency_euro' as const,
      amountFormat: AMOUNT_FORMATS.comma,
    };
    const view = await render(<AddItemNumericFields {...baseProps({ format })} />);

    const expectedTotal = formatAmount(lineTotalMinor(250, 2), format);
    expect(view.getByText(expectedTotal)).toBeTruthy();
    expect(view.getByLabelText(`${en.item_line_total_label}: ${expectedTotal}`)).toBeTruthy();
  });
});
