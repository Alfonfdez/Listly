import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import ItemFormTotalField from '../../src/components/ItemFormTotalField';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { en } from '../../src/i18n/en';
import { AMOUNT_FORMATS } from '../../src/constants/types';
import { CURRENCY_NONE } from '../../src/constants/currencies';
import { formatAmount, lineTotalMinor } from '../../src/utils/numeric';

function baseProps(
  overrides: Partial<Parameters<typeof ItemFormTotalField>[0]> = {},
): Parameters<typeof ItemFormTotalField>[0] {
  return {
    label: en.item_line_total_label,
    wideTotal: false,
    amountMinor: 250,
    quantity: 3,
    currency: CURRENCY_NONE,
    amountFormat: AMOUNT_FORMATS.plain,
    ...overrides,
  };
}

function fieldStyleFor(view: Awaited<ReturnType<typeof render>>, label: string) {
  const labelNode = view.getByText(label);
  return flattenStyle(labelNode.parent?.parent?.props.style);
}

describe('ItemFormTotalField', () => {
  beforeEach(() => resetStub());

  it('renders the field label and calculated line total', async () => {
    const view = await render(<ItemFormTotalField {...baseProps()} />);

    expect(view.getByText(en.item_line_total_label)).toBeTruthy();
    expect(view.getByText('7.50')).toBeTruthy();
  });

  it('uses a positive fixed width and no shrink in default mode', async () => {
    const props = baseProps();
    const view = await render(<ItemFormTotalField {...props} />);
    const style = fieldStyleFor(view, props.label);

    expect(style.flexShrink).toBe(0);
    expect(typeof style.width).toBe('number');
    expect(style.width).toBeGreaterThan(0);
    expect(style.alignSelf).toBeUndefined();
  });

  it('stretches full-width and omits the fixed width in wide mode', async () => {
    const props = baseProps({ wideTotal: true });
    const view = await render(<ItemFormTotalField {...props} />);
    const style = fieldStyleFor(view, props.label);

    expect(style.alignSelf).toBe('stretch');
    expect(style.width).toBeUndefined();
  });

  it('forwards currency and amount format to the line total', async () => {
    const format = {
      currency: 'currency_euro' as const,
      amountFormat: AMOUNT_FORMATS.comma,
    };
    const props = baseProps({
      amountMinor: 250,
      quantity: 3,
      currency: format.currency,
      amountFormat: format.amountFormat,
    });
    const view = await render(<ItemFormTotalField {...props} />);
    const expectedTotal = formatAmount(lineTotalMinor(250, 3), {
      currency: format.currency,
      amountFormat: format.amountFormat,
    });

    expect(view.getByText(expectedTotal)).toBeTruthy();
    expect(view.getByLabelText(new RegExp(`${en.item_line_total_label}: `))).toBeTruthy();
  });

  it('updates label, amount, quantity and layout on rerender', async () => {
    const props = baseProps();
    const view = await render(<ItemFormTotalField {...props} />);
    expect(view.getByText('7.50')).toBeTruthy();

    await view.rerender(
      <ItemFormTotalField
        {...props}
        label="Total (wide)"
        amountMinor={400}
        quantity={2}
        wideTotal
      />,
    );
    const style = fieldStyleFor(view, 'Total (wide)');
    expect(view.getByText('Total (wide)')).toBeTruthy();
    expect(view.getByText('8.00')).toBeTruthy();
    expect(style.alignSelf).toBe('stretch');
  });
});
