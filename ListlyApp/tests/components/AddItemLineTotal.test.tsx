import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import AddItemLineTotal from '../../src/components/AddItemLineTotal';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { AMOUNT_FORMATS } from '../../src/constants/types';
import { CURRENCY_NONE } from '../../src/constants/currencies';
import { FONT_WEIGHT } from '../../src/constants/typography';
import { formatAmount, lineTotalMinor } from '../../src/utils/numeric';

function baseProps(
  overrides: Partial<Parameters<typeof AddItemLineTotal>[0]> = {},
): Parameters<typeof AddItemLineTotal>[0] {
  return {
    amountMinor: 250,
    quantity: 3,
    format: { currency: CURRENCY_NONE, amountFormat: AMOUNT_FORMATS.plain },
    stacked: false,
    ...overrides,
  };
}

describe('AddItemLineTotal', () => {
  beforeEach(() => resetStub());

  it('renders the calculated total for amount and quantity', async () => {
    const view = await render(<AddItemLineTotal {...baseProps()} />);
    expect(view.getByText('7.50')).toBeTruthy();
  });

  it('applies bold and max-width styling with no stacked margin by default', async () => {
    const view = await render(<AddItemLineTotal {...baseProps()} />);
    const style = flattenStyle(view.getByText('7.50').props.style);

    expect(style.fontWeight).toBe(FONT_WEIGHT.bold);
    expect(style.maxWidth).toBe('100%');
    expect(style.marginLeft).toBeUndefined();
  });

  it('applies auto left margin when stacked', async () => {
    const view = await render(<AddItemLineTotal {...baseProps({ stacked: true })} />);
    const style = flattenStyle(view.getByText('7.50').props.style);

    expect(style.marginLeft).toBe('auto');
  });

  it('forwards currency and amount format to the line total', async () => {
    const format = {
      currency: 'currency_euro' as const,
      amountFormat: AMOUNT_FORMATS.comma,
    };
    const view = await render(
      <AddItemLineTotal {...baseProps({ format })} />,
    );
    const expected = formatAmount(lineTotalMinor(250, 3), format);

    expect(view.getByText(expected)).toBeTruthy();
  });

  it('updates amount, quantity and stacked layout on rerender', async () => {
    const props = baseProps();
    const view = await render(<AddItemLineTotal {...props} />);
    expect(view.getByText('7.50')).toBeTruthy();

    await view.rerender(
      <AddItemLineTotal
        {...props}
        amountMinor={400}
        quantity={2}
        stacked
      />,
    );
    const total = view.getByText('8.00');
    expect(flattenStyle(total.props.style).marginLeft).toBe('auto');
  });
});
