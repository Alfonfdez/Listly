import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import ItemRowNumericDetails from '../../src/components/ItemRowNumericDetails';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { AMOUNT_FORMATS } from '../../src/constants/types';
import { CURRENCY_NONE } from '../../src/constants/currencies';
import { darkColors } from '../../src/constants/themes';
import type { AmountFormatOptions } from '../../src/utils/numeric';
import type { Item } from '../../src/database/types';

const PLAIN: Required<AmountFormatOptions> = {
  currency: CURRENCY_NONE,
  amountFormat: AMOUNT_FORMATS.plain,
};
const COMMA_CHF: Required<AmountFormatOptions> = {
  currency: 'currency_chf',
  amountFormat: AMOUNT_FORMATS.comma,
};

function makeItem(overrides: Partial<Item> = {}): Item {
  return {
    id: 1,
    list_id: 1,
    name: 'Tomates',
    checked: 0,
    note: null,
    updated_at: 'x',
    pictures: null,
    amount_minor: 450,
    quantity: 1,
    position: 0,
    created_at: 'x',
    ...overrides,
  };
}

function renderDetails(overrides: Partial<Parameters<typeof ItemRowNumericDetails>[0]> = {}) {
  return render(
    <ItemRowNumericDetails
      item={makeItem()}
      format={PLAIN}
      wideNumeric={false}
      isDone={false}
      {...overrides}
    />,
  );
}

describe('ItemRowNumericDetails', () => {
  beforeEach(() => resetStub());

  it('renders amount, quantity and line total in a row', async () => {
    const view = await renderDetails();
    const detail = view.getByText('4.50 × 1');
    expect(detail.props.numberOfLines).toBe(1);
    const total = view.getByLabelText('Total: 4.50');
    expect(total).toBeTruthy();
    expect(flattenStyle(total.props.style).color).toBe(darkColors.text);

    const row = flattenStyle(detail.parent?.props.style);
    expect(row.flexDirection).toBe('row');
    expect(row.justifyContent).toBe('space-between');
  });

  it('stacks the details and total when wideNumeric is set', async () => {
    const view = await renderDetails({ wideNumeric: true });
    const detail = view.getByText('4.50 × 1');
    expect(detail.props.numberOfLines).toBe(2);
    expect(flattenStyle(detail.props.style).alignSelf).toBe('stretch');

    const stack = flattenStyle(detail.parent?.props.style);
    expect(stack.flexDirection).toBeUndefined();
    expect(stack.alignItems).toBe('flex-end');
  });

  it('dims the total when the item is done', async () => {
    const view = await renderDetails({ isDone: true });
    expect(flattenStyle(view.getByLabelText('Total: 4.50').props.style).color).toBe(darkColors.textSecondary);
  });

  it('forwards comma amount format and currency to detail and total', async () => {
    const view = await renderDetails({
      item: makeItem({ amount_minor: 450, quantity: 2 }),
      format: COMMA_CHF,
    });
    expect(view.getByText('4,50 CHF × 2')).toBeTruthy();
    expect(view.getByLabelText('Total: 9,00 CHF')).toBeTruthy();
  });

  it('renders a null amount safely', async () => {
    const view = await renderDetails({
      item: makeItem({ amount_minor: null, quantity: 2 }),
    });
    expect(view.getByText('0.00 × 2')).toBeTruthy();
    expect(view.getByLabelText('Total: 0.00')).toBeTruthy();
  });
});
