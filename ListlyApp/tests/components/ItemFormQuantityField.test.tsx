import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, userEvent } from '@testing-library/react-native';
import ItemFormQuantityField from '../../src/components/ItemFormQuantityField';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { en } from '../../src/i18n/en';

function baseProps(overrides: Partial<Parameters<typeof ItemFormQuantityField>[0]> = {}) {
  return {
    value: 2,
    onChange: vi.fn(),
    ...overrides,
  };
}

describe('ItemFormQuantityField', () => {
  beforeEach(() => resetStub());

  it('renders the Quantity label, value and compact stepper controls', async () => {
    const view = await render(<ItemFormQuantityField {...baseProps()} />);
    const input = view.getByLabelText(en.item_quantity_label);
    const decrement = view.getByLabelText(`${en.item_quantity_label} -`);

    expect(view.getByText(en.item_quantity_label)).toBeTruthy();
    expect(input.props.value).toBe('2');
    expect(flattenStyle(decrement.props.style).width).toBe(24);
    expect(flattenStyle(decrement.props.style).height).toBe(32);
  });

  it('forwards increment and decrement values through onChange', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<ItemFormQuantityField {...props} />);

    await user.press(view.getByLabelText(`${en.item_quantity_label} +`));
    await user.press(view.getByLabelText(`${en.item_quantity_label} -`));
    expect(props.onChange).toHaveBeenNthCalledWith(1, 3);
    expect(props.onChange).toHaveBeenNthCalledWith(2, 1);
  });

  it('forwards parsed quantity when typing digits', async () => {
    const props = baseProps();
    const view = await render(<ItemFormQuantityField {...props} />);
    const input = view.getByLabelText(en.item_quantity_label);

    fireEvent.changeText(input, '12');
    expect(props.onChange).toHaveBeenCalledWith(12);
  });

  it('updates the displayed value when rerendered with a new value', async () => {
    const props = baseProps();
    const view = await render(<ItemFormQuantityField {...props} />);
    expect(view.getByLabelText(en.item_quantity_label).props.value).toBe('2');

    await view.rerender(<ItemFormQuantityField {...props} value={5} />);
    expect(view.getByLabelText(en.item_quantity_label).props.value).toBe('5');
  });

  it('invokes only the updated callback after rerender', async () => {
    const user = userEvent.setup();
    const firstChange = vi.fn();
    const secondChange = vi.fn();
    const view = await render(
      <ItemFormQuantityField value={4} onChange={firstChange} />,
    );

    await view.rerender(
      <ItemFormQuantityField value={4} onChange={secondChange} />,
    );
    await user.press(view.getByLabelText(`${en.item_quantity_label} +`));
    expect(firstChange).not.toHaveBeenCalled();
    expect(secondChange).toHaveBeenCalledWith(5);
  });
});
