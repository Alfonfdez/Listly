import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, userEvent } from '@testing-library/react-native';
import ListDetailItemRow from '../../src/components/ListDetailItemRow';
import { resetStub } from '../helpers/configStub';
import { en } from '../../src/i18n/en';
import { AMOUNT_FORMATS } from '../../src/constants/types';
import { CURRENCY_NONE } from '../../src/constants/currencies';
import type { AmountFormatOptions } from '../../src/utils/numeric';
import type { Item } from '../../src/database/types';

function makeItem(overrides: Partial<Item> = {}): Item {
  return {
    id: 4,
    list_id: 1,
    name: 'Milk',
    checked: 0,
    note: null,
    pictures: null,
    amount_minor: null,
    quantity: 0,
    position: 0,
    created_at: 'x',
    updated_at: 'x',
    ...overrides,
  };
}

function rowProps(item: Item, overrides: {
  selectMode?: boolean;
  selected?: boolean;
  numeric?: boolean;
  amountFormat?: Required<AmountFormatOptions>;
} = {}) {
  return {
    item,
    selectMode: overrides.selectMode ?? false,
    selected: overrides.selected ?? false,
    numeric: overrides.numeric ?? false,
    amountFormat: overrides.amountFormat ?? {
      currency: CURRENCY_NONE,
      amountFormat: AMOUNT_FORMATS.plain,
    },
    registerRow: vi.fn(),
    onToggleItem: vi.fn(),
    onToggle: vi.fn(),
    onEditItem: vi.fn(),
  };
}

describe('ListDetailItemRow', () => {
  beforeEach(() => {
    resetStub();
  });

  afterEach(async () => {
    await cleanup();
  });

  it('renders the item row and registers its measured ref', async () => {
    const props = rowProps(makeItem({ checked: 1 }));
    const view = await render(<ListDetailItemRow {...props} />);

    expect(view.getByText('Milk')).toBeTruthy();
    expect(view.getByText('checkmark-circle')).toBeTruthy();
    expect(props.registerRow.mock.calls[0]?.[0]).toBe(4);
    expect(props.registerRow.mock.calls[0]?.[1]).toBeTruthy();
  });

  it('routes normal-mode presses to toggle and edit callbacks', async () => {
    const user = userEvent.setup();
    const item = makeItem();
    const props = rowProps(item);
    const view = await render(<ListDetailItemRow {...props} />);

    await user.press(view.getByText('Milk'));
    expect(props.onToggle).toHaveBeenCalledWith(4);
    expect(props.onToggleItem).not.toHaveBeenCalled();

    await user.press(view.getByLabelText(en.item_edit_title));
    expect(props.onEditItem).toHaveBeenCalledWith(item);
  });

  it('routes select-mode presses to selection and shows the checked state', async () => {
    const user = userEvent.setup();
    const props = rowProps(makeItem(), { selectMode: true, selected: true });
    const view = await render(<ListDetailItemRow {...props} />);

    expect(view.getByText('checkbox')).toBeTruthy();
    await user.press(view.getByText('Milk'));
    expect(props.onToggleItem).toHaveBeenCalledWith(4);
    expect(props.onToggle).not.toHaveBeenCalled();
  });

  it('keeps the row ref callback stable across rerenders', async () => {
    const props = rowProps(makeItem());
    const view = await render(<ListDetailItemRow {...props} />);
    props.registerRow.mockClear();

    await view.rerender(<ListDetailItemRow {...props} />);

    expect(props.registerRow).not.toHaveBeenCalled();
  });

  it('routes numeric/amount-format props to the item row', async () => {
    const props = rowProps(
      makeItem({ amount_minor: 250, quantity: 2 }),
      {
        numeric: true,
        amountFormat: { currency: CURRENCY_NONE, amountFormat: AMOUNT_FORMATS.comma },
      },
    );
    const view = await render(<ListDetailItemRow {...props} />);

    expect(view.getByText('2,50 × 2')).toBeTruthy();
    expect(view.getByText('5,00')).toBeTruthy();
  });
});
