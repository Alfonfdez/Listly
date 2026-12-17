import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ComponentProps } from 'react';
import { render, userEvent } from '@testing-library/react-native';
import ItemFormNumericFields from '../../src/components/ItemFormNumericFields';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { en } from '../../src/i18n/en';
import { AMOUNT_FORMATS } from '../../src/constants/types';
import { CURRENCY_NONE } from '../../src/constants/currencies';
import { formatAmount, lineTotalMinor } from '../../src/utils/numeric';

type Props = ComponentProps<typeof ItemFormNumericFields>;

function baseProps(overrides: Partial<Props> = {}): Props {
  return {
    numeric: true,
    stacked: false,
    wideTotal: false,
    totalLabel: en.item_line_total_label,
    totalCurrency: CURRENCY_NONE,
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

describe('ItemFormNumericFields', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders nothing for non-numeric lists', async () => {
    const view = await render(<ItemFormNumericFields {...baseProps({ numeric: false })} />);
    expect(view.queryByTestId('item-form-numeric-fields')).toBeNull();
    expect(view.queryByLabelText(en.item_amount_label)).toBeNull();
  });

  it('renders the inline layout and forwards calculator and quantity callbacks', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<ItemFormNumericFields {...props} />);

    expect(flattenStyle(view.getByTestId('item-form-numeric-fields').props.style).flexDirection)
      .toBe('row');
    expect(view.getByLabelText(en.item_amount_label).props.value).toBe('2.50');
    expect(view.getByLabelText(en.item_quantity_label)).toBeTruthy();
    expect(view.getByLabelText(new RegExp(`^${en.item_line_total_label}: `))).toBeTruthy();

    await user.press(view.getByLabelText('Open calculator'));
    expect(props.onOpenCalculator).toHaveBeenCalledTimes(1);

    await user.press(view.getByLabelText(`${en.item_quantity_label} +`));
    expect(props.draft.setQuantity).toHaveBeenCalledWith(3);
  });

  it('forwards amount change, focus and blur callbacks', async () => {
    const props = baseProps();
    const view = await render(<ItemFormNumericFields {...props} />);
    const amount = view.getByLabelText(en.item_amount_label);

    amount.props.onChangeText('9.99');
    amount.props.onFocus();
    amount.props.onBlur();

    expect(props.draft.onAmountChange).toHaveBeenCalledWith('9.99');
    expect(props.draft.onAmountFocus).toHaveBeenCalledTimes(1);
    expect(props.draft.onAmountBlur).toHaveBeenCalledTimes(1);
  });

  it('renders the stacked layout with all numeric fields', async () => {
    const view = await render(<ItemFormNumericFields {...baseProps({ stacked: true })} />);
    const rootStyle = flattenStyle(view.getByTestId('item-form-numeric-fields').props.style);

    expect(rootStyle.gap).toBe(6);
    expect(rootStyle.flexDirection).toBeUndefined();
    expect(view.getByLabelText(en.item_amount_label)).toBeTruthy();
    expect(view.getByLabelText(en.item_quantity_label)).toBeTruthy();
    expect(view.getByLabelText(new RegExp(`^${en.item_line_total_label}: `))).toBeTruthy();
  });

  it('renders the wide layout and formats the total from currency/format', async () => {
    const totalLabel = `${en.item_line_total_label} (EUR)`;
    const format = {
      currency: 'currency_euro' as const,
      amountFormat: AMOUNT_FORMATS.comma,
    };
    const view = await render(
      <ItemFormNumericFields {...baseProps({ wideTotal: true, totalLabel, totalCurrency: 'currency_euro', format })} />,
    );
    const rootStyle = flattenStyle(view.getByTestId('item-form-numeric-fields').props.style);
    expect(rootStyle.gap).toBe(6);

    const expectedTotal = formatAmount(lineTotalMinor(250, 2), format);
    expect(view.getByText(totalLabel)).toBeTruthy();
    expect(view.getByLabelText(`${en.item_line_total_label}: ${expectedTotal}`)).toBeTruthy();
  });
});
