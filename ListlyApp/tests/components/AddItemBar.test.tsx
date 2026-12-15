import { flattenStyle } from '../helpers/style';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { act, fireEvent, render, userEvent, waitFor } from '@testing-library/react-native';
import { resetStub, setConfig } from '../helpers/configStub';
import { darkColors } from '../../src/constants/themes';
import AddItemBar from '../../src/components/AddItemBar';
import { itemRepo } from '../../src/database';
import type { Item } from '../../src/database/types';
import { CURRENCY_NONE, currencySuffixWidth } from '../../src/constants/currencies';
import { MAX_ITEM_NAME_LENGTH, MAX_ITEM_NOTE_LENGTH, AMOUNT_FORMATS, TEXT_SIZES } from '../../src/constants/types';
import { scaleFontSize } from '../../src/utils/formatters';
import {
  ADD_ITEM_NOTE_LINES,
  ADD_ITEM_NOTE_VERTICAL_PADDING,
  FIELD_HEIGHT,
  ITEM_FIELD_LINE_HEIGHT,
  LINE_TOTAL_SLOT_WIDTH,
  PHOTO_METRICS,
} from '../../src/constants/layout';

const NOTE_INPUT_HEIGHT = ITEM_FIELD_LINE_HEIGHT * ADD_ITEM_NOTE_LINES + ADD_ITEM_NOTE_VERTICAL_PADDING * 2;

vi.mock('../../src/hooks/useItemPhotos', () => ({
  useItemPhotos: () => ({
    photos: [],
    setPhotos: vi.fn(),
    handleTakePhoto: vi.fn(),
    handlePickFromGallery: vi.fn(),
    handleRemovePhoto: vi.fn(),
    finalizePhotos: vi.fn(async () => {}),
    discardPhotos: vi.fn(async () => {}),
    syncBaseline: vi.fn(),
  }),
}));

vi.mock('../../src/database', () => ({ itemRepo: { create: vi.fn() } }));

const baseProps = {
  listId: 1,
  existingNames: new Set<string>(),
  onAdded: () => {},
};

describe('AddItemBar', () => {
  beforeEach(() => resetStub());

  it('uses a distinct composer background with a top border', async () => {
    const view = await render(<AddItemBar {...baseProps} />);
    const root = flattenStyle(view.getByTestId('add-item-bar').props.style);
    expect(root.backgroundColor).toBe(darkColors.surface);
    expect(root.borderTopWidth).toBe(1);
    expect(root.borderTopColor).toBe(darkColors.border);

    const name = flattenStyle(view.getByLabelText('Add an item...').props.style);
    expect(name.backgroundColor).toBe(darkColors.background);
  });

  it('shows the details toggle and reveals note + photos by default', async () => {
    const user = userEvent.setup();
    const view = await render(<AddItemBar {...baseProps} />);

    const toggle = view.getByLabelText('Toggle details');
    await user.press(toggle);

    expect(view.getByLabelText('Note')).toBeTruthy();
    expect(view.getByLabelText('Add photo')).toBeTruthy();
  });

  it('calculates the amount from the compact numeric row', async () => {
    const user = userEvent.setup();
    const view = await render(
      <AddItemBar
        {...baseProps}
        numeric
        amountFormat={{ currency: CURRENCY_NONE, amountFormat: AMOUNT_FORMATS.comma }}
      />,
    );

    await user.press(view.getByLabelText('Open calculator'));
    await user.press(view.getByLabelText('2'));
    await user.press(view.getByLabelText('+'));
    await user.press(view.getByLabelText('3'));
    await user.press(view.getByLabelText('×'));
    await user.press(view.getByLabelText('4'));
    await user.press(view.getByLabelText('='));
    await user.press(view.getByLabelText('Accept'));

    expect(view.getByLabelText('Amount').props.value).toBe('14,00');
  });

  it('keeps the numeric fields and calculator usable in the stacked large-text layout', async () => {
    setConfig({ textSize: 'large' });
    const user = userEvent.setup();
    const view = await render(<AddItemBar {...baseProps} numeric />);

    expect(view.getByLabelText('Amount')).toBeTruthy();
    expect(view.getByLabelText('Quantity')).toBeTruthy();
    expect(view.getByLabelText('Open calculator')).toBeTruthy();

    await user.press(view.getByLabelText('Open calculator'));
    await user.press(view.getByLabelText('2'));
    await user.press(view.getByLabelText('='));
    await user.press(view.getByLabelText('Accept'));

    expect(view.getByLabelText('Amount').props.value).toBe('2.00');
  });

  it('keeps single-line composer controls at the shared field height at normal scale', async () => {
    const view = await render(<AddItemBar {...baseProps} numeric />);

    expect(flattenStyle(view.getByLabelText('Add an item...').props.style).height).toBe(FIELD_HEIGHT);
    expect(flattenStyle(view.getByLabelText('Toggle details').props.style).height).toBe(FIELD_HEIGHT);
    expect(flattenStyle(view.getByLabelText('Add').props.style).height).toBe(FIELD_HEIGHT);
    expect(flattenStyle(view.getByLabelText('Amount').props.style).height).toBe(FIELD_HEIGHT);
    expect(flattenStyle(view.getByLabelText('Quantity').props.style).height).toBe(FIELD_HEIGHT - 8);
  });

  it('lets the stacked line total wrap inside the bar and align right', async () => {
    setConfig({ textSize: 'large' });
    const view = await render(<AddItemBar {...baseProps} numeric />);
    const total = flattenStyle(view.getByLabelText(/^Total: /).props.style);

    expect(total.maxWidth).toBe('100%');
    expect(total.marginLeft).toBe('auto');
    expect(total.width).toBe(
      scaleFontSize(LINE_TOTAL_SLOT_WIDTH, TEXT_SIZES.large)
      + scaleFontSize(currencySuffixWidth(CURRENCY_NONE), TEXT_SIZES.large),
    );
  });

  it('uses a three-line note that starts at the top-left and compact photo tiles in the details area', async () => {
    const user = userEvent.setup();
    const view = await render(<AddItemBar {...baseProps} />);

    await user.press(view.getByLabelText('Toggle details'));

    const note = view.getByLabelText('Note');
    expect(note.props.numberOfLines).toBe(ADD_ITEM_NOTE_LINES);
    const noteStyle = flattenStyle(note.props.style);
    expect(noteStyle.height).toBe(NOTE_INPUT_HEIGHT);
    expect(noteStyle.textAlignVertical).toBe('top');
    expect(noteStyle.paddingVertical).toBe(ADD_ITEM_NOTE_VERTICAL_PADDING);
    expect(flattenStyle(view.getByLabelText('Add photo').props.style).width).toBe(PHOTO_METRICS.compact.size);
    // The counters are hidden here so the note sits next to the photo row.
    expect(view.queryByText('0/200')).toBeNull();
    expect(view.queryByText('0/2000')).toBeNull();
  });

  it('strips pasted line breaks from the item name', async () => {
    const view = await render(<AddItemBar {...baseProps} />);
    const input = () => view.getByLabelText('Add an item...');

    fireEvent.changeText(input(), 'Tea\nCoffee\tMilk');
    await waitFor(() => expect(input().props.value).toBe('Tea Coffee Milk'));
  });

  it('hints at the limit without error styling when a field reaches its maximum length', async () => {
    const user = userEvent.setup();
    const view = await render(<AddItemBar {...baseProps} />);

    const nameInput = () => view.getByLabelText('Add an item...');
    fireEvent.changeText(nameInput(), 'a'.repeat(MAX_ITEM_NAME_LENGTH));
    await waitFor(() => {
      // The name is still valid, so the border must not read as an error.
      expect(flattenStyle(nameInput().props.style).borderColor).toBe(darkColors.border);
      expect(nameInput().props.accessibilityHint).toBe('Maximum length reached');
    });

    fireEvent.changeText(nameInput(), 'a'.repeat(MAX_ITEM_NAME_LENGTH - 1));
    await waitFor(() => expect(nameInput().props.accessibilityHint).toBeUndefined());

    await user.press(view.getByLabelText('Toggle details'));
    const noteInput = () => view.getByLabelText('Note');
    fireEvent.changeText(noteInput(), 'b'.repeat(MAX_ITEM_NOTE_LENGTH));
    await waitFor(() => {
      expect(flattenStyle(noteInput().props.style).borderColor).toBe(darkColors.border);
      expect(noteInput().props.accessibilityHint).toBe('Maximum length reached');
    });
  });

  it('uses the compact details on numeric lists too', async () => {
    const user = userEvent.setup();
    const view = await render(<AddItemBar {...baseProps} numeric />);

    await user.press(view.getByLabelText('Toggle details'));

    expect(view.getByLabelText('Amount')).toBeTruthy();
    expect(view.getByLabelText('Note').props.numberOfLines).toBe(ADD_ITEM_NOTE_LINES);
    expect(flattenStyle(view.getByLabelText('Add photo').props.style).width).toBe(PHOTO_METRICS.compact.size);
  });

  it('hides the photo section when the list is locked (photosAllowed false)', async () => {
    const user = userEvent.setup();
    const view = await render(<AddItemBar {...baseProps} photosAllowed={false} />);

    await user.press(view.getByLabelText('Toggle details'));

    expect(view.getByLabelText('Note')).toBeTruthy();
    expect(view.queryByLabelText('Add photo')).toBeNull();
  });

  it('hides the note field but keeps photos when showNotes is off', async () => {
    setConfig({ showNotes: false });
    const user = userEvent.setup();
    const view = await render(<AddItemBar {...baseProps} />);

    await user.press(view.getByLabelText('Toggle details'));

    expect(view.queryByLabelText('Note')).toBeNull();
    expect(view.getByLabelText('Add photo')).toBeTruthy();
  });

  it('hides the photo section but keeps the note field when showPhotos is off', async () => {
    setConfig({ showPhotos: false });
    const user = userEvent.setup();
    const view = await render(<AddItemBar {...baseProps} />);

    await user.press(view.getByLabelText('Toggle details'));

    expect(view.getByLabelText('Note')).toBeTruthy();
    expect(view.queryByLabelText('Add photo')).toBeNull();
  });

  it('hides the details toggle when notes and photos are both off', async () => {
    setConfig({ showNotes: false, showPhotos: false });
    const view = await render(<AddItemBar {...baseProps} />);

    expect(view.queryByLabelText('Toggle details')).toBeNull();
    expect(view.queryByLabelText('Note')).toBeNull();
    expect(view.queryByLabelText('Add photo')).toBeNull();
  });

  it('keeps the amount and quantity fields on a numeric list while toggles are off', async () => {
    setConfig({ showNotesNumeric: false, showPhotosNumeric: false });
    const view = await render(<AddItemBar {...baseProps} numeric />);

    expect(view.getByLabelText('Amount')).toBeTruthy();
    expect(view.getByLabelText('Quantity').props.value).toBe('1');
    expect(view.queryByLabelText('Toggle details')).toBeNull();
  });

  it('keeps the numeric line total in a fixed slot', async () => {
    const user = userEvent.setup();
    const view = await render(<AddItemBar {...baseProps} numeric />);

    const total = view.getByLabelText(/^Total: /);
    const style = flattenStyle(total.props.style);
    expect(total.props.numberOfLines).toBe(1);
    expect(style.width).toBe(LINE_TOTAL_SLOT_WIDTH + currencySuffixWidth('none'));

    await user.type(view.getByLabelText('Amount'), '999999.99');

    expect(view.getByLabelText('Total: 999999.99')).toBeTruthy();
    expect(flattenStyle(view.getByLabelText(/^Total: /).props.style).width).toBe(style.width);
  });

  it('recomputes the line total from a typed quantity', async () => {
    const view = await render(<AddItemBar {...baseProps} numeric />);

    await fireEvent.changeText(view.getByLabelText('Amount'), '2.50');
    await fireEvent.changeText(view.getByLabelText('Quantity'), '99');

    expect(view.getByLabelText('Quantity').props.value).toBe('99');
    expect(view.getByLabelText('Total: 247.50')).toBeTruthy();
  });

  it('uses the configured currency and decimal separator', async () => {
    setConfig({ currency: 'currency_euro', amountFormat: 'comma' });
    const view = await render(<AddItemBar {...baseProps} numeric />);

    const total = view.getByLabelText('Total: 0,00 €');
    expect(flattenStyle(total.props.style).width).toBe(
      LINE_TOTAL_SLOT_WIDTH + currencySuffixWidth('currency_euro'),
    );
  });

  it('uses a per-list format override over the global config', async () => {
    const view = await render(
      <AddItemBar
        {...baseProps}
        numeric
        amountFormat={{ currency: 'currency_chf', amountFormat: 'comma' }}
      />,
    );

    expect(view.getByLabelText('Total: 0,00 CHF')).toBeTruthy();
  });

  it('applies the numeric toggles on a numeric list', async () => {
    setConfig({ showNotesNumeric: false });
    const user = userEvent.setup();
    const view = await render(<AddItemBar {...baseProps} numeric />);

    await user.press(view.getByLabelText('Toggle details'));

    expect(view.getByLabelText('Amount')).toBeTruthy();
    expect(view.queryByLabelText('Note')).toBeNull();
    expect(view.getByLabelText('Add photo')).toBeTruthy();
  });

  it('uses the standard toggles on a standard list independently of the numeric ones', async () => {
    setConfig({ showNotes: false, showNotesNumeric: true });
    const user = userEvent.setup();
    const view = await render(<AddItemBar {...baseProps} />);

    await user.press(view.getByLabelText('Toggle details'));

    expect(view.queryByLabelText('Note')).toBeNull();
  });

  it('does not compute the item position in the composer', async () => {
    const create = vi.mocked(itemRepo.create);
    create.mockClear();
    const user = userEvent.setup();
    const view = await render(<AddItemBar {...baseProps} />);
    const input = view.getByLabelText('Add an item...');

    fireEvent.changeText(input, 'Milk');
    await waitFor(() => expect(input.props.value).toBe('Milk'));
    await user.press(view.getByLabelText('Add'));

    await waitFor(() => expect(create).toHaveBeenCalledTimes(1));
    expect(create.mock.calls[0][0]).not.toHaveProperty('position');
  });

  it('ignores a second Add press while the insert is still running', async () => {
    let finish: () => void = () => {};
    const create = vi.mocked(itemRepo.create);
    create.mockImplementation(
      () =>
        new Promise<void>(resolve => {
          finish = () => resolve();
        }) as unknown as ReturnType<typeof itemRepo.create>,
    );
    const onAdded = vi.fn();
    const user = userEvent.setup();
    const view = await render(<AddItemBar {...baseProps} onAdded={onAdded} />);

    fireEvent.changeText(view.getByLabelText('Add an item...'), 'Milk');
    const add = view.getByLabelText('Add');
    await user.press(add);
    await user.press(add);

    expect(create).toHaveBeenCalledTimes(1);
    expect(view.getByLabelText('Add').props.accessibilityState).toMatchObject({ disabled: true });

    await act(async () => {
      finish();
    });
    await waitFor(() => expect(onAdded).toHaveBeenCalledTimes(1));
    expect(view.getByLabelText('Add').props.accessibilityState).toMatchObject({ disabled: false });
  });

  it('passes the created row to onAdded', async () => {
    const created: Item = {
      id: 42,
      list_id: 1,
      name: 'Milk',
      checked: 0,
      note: null,
      position: 3,
      created_at: 'x',
      updated_at: 'x',
      pictures: null,
      amount_minor: null,
      quantity: 0,
    };
    vi.mocked(itemRepo.create).mockResolvedValueOnce(created);
    const onAdded = vi.fn();
    const user = userEvent.setup();
    const view = await render(<AddItemBar {...baseProps} onAdded={onAdded} />);

    fireEvent.changeText(view.getByLabelText('Add an item...'), 'Milk');
    await user.press(view.getByLabelText('Add'));

    await waitFor(() => expect(onAdded).toHaveBeenCalledWith(created));
  });

  it('does not report a successful add when the insert fails', async () => {
    vi.mocked(itemRepo.create).mockRejectedValue(new Error('boom'));
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onAdded = vi.fn();
    const user = userEvent.setup();
    const view = await render(<AddItemBar {...baseProps} onAdded={onAdded} />);

    fireEvent.changeText(view.getByLabelText('Add an item...'), 'Milk');
    await user.press(view.getByLabelText('Add'));

    await waitFor(() => expect(errorSpy).toHaveBeenCalled());
    expect(onAdded).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});
