import { flattenStyle } from '../helpers/style';
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { act, fireEvent, render, userEvent, waitFor } from '@testing-library/react-native';
import ItemFormModal from '../../src/components/ItemFormModal';
import { resetStub, setConfig } from '../helpers/configStub';
import { resetFontScale, setFontScale } from '../helpers/dimensions';
import { darkColors } from '../../src/constants/themes';
import { EDIT_ITEM_NAME_LINES, EDIT_ITEM_NOTE_LINES } from '../../src/constants/layout';
import { AMOUNT_FORMATS } from '../../src/constants/types';
import { CURRENCY_NONE } from '../../src/constants/currencies';

const setPhotosMock = vi.fn();
const photoMocks = vi.hoisted(() => ({
  photos: [] as string[],
  handleTakePhoto: vi.fn(),
  handlePickFromGallery: vi.fn(),
  handleRemovePhoto: vi.fn(),
  finalizePhotos: vi.fn(async () => {}),
  discardPhotos: vi.fn(async () => {}),
  syncBaseline: vi.fn(),
}));

vi.mock('../../src/hooks/useItemPhotos', () => ({
  useItemPhotos: () => ({
    photos: photoMocks.photos,
    setPhotos: setPhotosMock,
    handleTakePhoto: photoMocks.handleTakePhoto,
    handlePickFromGallery: photoMocks.handlePickFromGallery,
    handleRemovePhoto: photoMocks.handleRemovePhoto,
    finalizePhotos: photoMocks.finalizePhotos,
    discardPhotos: photoMocks.discardPhotos,
    syncBaseline: photoMocks.syncBaseline,
  }),
}));

const baseProps = {
  visible: true,
  title: 'Edit item',
  initialName: 'Milk',
  initialNote: 'whole',
  initialPhotos: [],
  existingNames: new Set<string>(),
  allowDelete: true,
  onCancel: () => {},
  onSave: async () => {},
  onDelete: async () => true,
};

describe('ItemFormModal', () => {
  beforeEach(() => {
    resetStub();
    photoMocks.finalizePhotos.mockClear();
    photoMocks.discardPhotos.mockClear();
  });

  it('does not finalize photos when the vault save fails', async () => {
    const onSave = vi.fn(async () => {
      throw new Error('save failed');
    });
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    const view = await render(<ItemFormModal {...baseProps} onSave={onSave} />);

    await user.press(view.getByLabelText('Save'));

    await waitFor(() => expect(onSave).toHaveBeenCalled());
    expect(photoMocks.finalizePhotos).not.toHaveBeenCalled();
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('shows the note and photo fields by default', async () => {
    const view = await render(<ItemFormModal {...baseProps} />);
    expect(view.getByLabelText('Note')).toBeTruthy();
    expect(view.getByLabelText('Add photo')).toBeTruthy();
  });

  it('calculates the amount and keeps the shared field padding', async () => {
    const user = userEvent.setup();
    const view = await render(
      <ItemFormModal
        {...baseProps}
        numeric
        initialAmountMinor={1234}
        amountFormat={{ currency: CURRENCY_NONE, amountFormat: AMOUNT_FORMATS.comma }}
      />,
    );

    const amount = view.getByLabelText('Amount');
    expect(amount.props.value).toBe('12,34');
    expect(flattenStyle(amount.props.style).paddingHorizontal).toBe(12);

    await user.press(view.getByLabelText('Open calculator'));
    expect(view.getByText('12,34')).toBeTruthy();
    await user.press(view.getByLabelText('+'));
    await user.press(view.getByLabelText('1'));
    await user.press(view.getByLabelText('='));
    await user.press(view.getByLabelText('Accept'));

    expect(view.getByLabelText('Amount').props.value).toBe('13,34');
  });

  it('shows the record timestamps when provided', async () => {
    const view = await render(
      <ItemFormModal
        {...baseProps}
        createdAt="2026-03-04 18:20:00"
        updatedAt="2026-03-05 07:10:00"
      />,
    );
    expect(view.getByText('Created: 18:20 - 4 mar 2026')).toBeTruthy();
    expect(view.getByText('Updated: 07:10 - 5 mar 2026')).toBeTruthy();
  });

  it('opens the delete confirmation from the icon-only trigger', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn(async () => true);
    const view = await render(<ItemFormModal {...baseProps} onDelete={onDelete} />);

    const trigger = view.getByLabelText('Delete');
    expect(view.getByText('trash-outline')).toBeTruthy();
    await user.press(trigger);

    expect(view.getByText('Delete this item?')).toBeTruthy();
    await user.press(view.getByLabelText('Delete'));
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(photoMocks.discardPhotos).toHaveBeenCalledTimes(1);
  });

  it('keeps unsaved photos when the item delete fails', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn(async () => false);
    const view = await render(<ItemFormModal {...baseProps} onDelete={onDelete} />);

    await user.press(view.getByLabelText('Delete'));
    await user.press(view.getByLabelText('Delete'));

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(photoMocks.discardPhotos).not.toHaveBeenCalled();
    expect(view.getByText('Delete this item?')).toBeTruthy();
  });

  it('uses the configured name/note line counts in the edit form', async () => {
    const view = await render(<ItemFormModal {...baseProps} />);
    const name = view.getByLabelText('Name');
    expect(name.props.multiline).toBe(true);
    expect(name.props.numberOfLines).toBe(EDIT_ITEM_NAME_LINES);
    expect(view.getByLabelText('Note').props.numberOfLines).toBe(EDIT_ITEM_NOTE_LINES);
    expect(view.getByText('4/200')).toBeTruthy();
    expect(view.getByText('5/2000')).toBeTruthy();
  });

  it('shows the inline name error and a red border without duplicating the counter', async () => {
    const user = userEvent.setup();
    const view = await render(<ItemFormModal {...baseProps} existingNames={new Set(['bread'])} />);
    await user.clear(view.getByLabelText('Name'));

    expect(await view.findByText('Name is required')).toBeTruthy();
    expect(flattenStyle(view.getByLabelText('Name').props.style).borderColor).toBe(darkColors.red);

    await user.type(view.getByLabelText('Name'), 'Bread');
    expect(await view.findByText('An item with this name already exists')).toBeTruthy();
    expect(flattenStyle(view.getByLabelText('Name').props.style).borderColor).toBe(darkColors.red);
    expect(view.getByText('5/200')).toBeTruthy();
  });

  it('hides the note and photo fields when the edit-item toggles are off', async () => {
    setConfig({ editShowNotes: false, editShowPhotos: false });
    const view = await render(<ItemFormModal {...baseProps} />);
    expect(view.queryByLabelText('Note')).toBeNull();
    expect(view.queryByLabelText('Add photo')).toBeNull();
  });

  it('keeps the edit fields when only the list-detail toggles are off', async () => {
    setConfig({ showNotes: false, showPhotos: false });
    const view = await render(<ItemFormModal {...baseProps} />);
    expect(view.getByLabelText('Note')).toBeTruthy();
    expect(view.getByLabelText('Add photo')).toBeTruthy();
  });

  it('hides the photo field when photos are not allowed (locked list)', async () => {
    const view = await render(<ItemFormModal {...baseProps} photosAllowed={false} />);
    expect(view.getByLabelText('Note')).toBeTruthy();
    expect(view.queryByLabelText('Add photo')).toBeNull();
  });

  it('saves no photos when photos are not allowed', async () => {
    const onSave = vi.fn();
    const user = userEvent.setup();
    const view = await render(<ItemFormModal {...baseProps} initialPhotos={['a']} photosAllowed={false} onSave={onSave} />);
    await user.press(view.getByLabelText('Save'));
    expect(onSave).toHaveBeenCalledWith('Milk', 'whole', [], null, 0);
  });

  it('keeps the numeric edit fields when only the standard edit toggles are off', async () => {
    setConfig({ editShowNotes: false, editShowPhotos: false, editShowNotesNumeric: true, editShowPhotosNumeric: true });
    const view = await render(<ItemFormModal {...baseProps} numeric />);
    expect(view.getByLabelText('Note')).toBeTruthy();
    expect(view.getByLabelText('Add photo')).toBeTruthy();
  });

  it('hides the numeric edit fields when the numeric edit toggles are off', async () => {
    setConfig({ editShowNotes: true, editShowPhotos: true, editShowNotesNumeric: false, editShowPhotosNumeric: false });
    const view = await render(<ItemFormModal {...baseProps} numeric />);
    expect(view.queryByLabelText('Note')).toBeNull();
    expect(view.queryByLabelText('Add photo')).toBeNull();
  });

  it('does not reset typed input when the parent re-renders while open', async () => {
    setPhotosMock.mockClear();
    const user = userEvent.setup();
    const view = await render(<ItemFormModal {...baseProps} />);
    const input = view.getByLabelText('Name');
    await user.clear(input);
    await user.type(input, 'Bread');

    // Parent re-renders with a new initialPhotos array identity (same content).
    view.rerender(<ItemFormModal {...baseProps} initialPhotos={[]} />);

    expect(view.getByLabelText('Name').props.value).toBe('Bread');
    expect(setPhotosMock).toHaveBeenCalledTimes(1);
  });

  it('blanks a zero amount on focus so the user can type immediately', async () => {
    const view = await render(
      <ItemFormModal {...baseProps} numeric initialAmountMinor={0} initialQuantity={1} initialNote="" />,
    );
    expect(view.getByLabelText('Amount').props.value).toBe('0.00');
    await act(async () => {
      view.getByLabelText('Amount').props.onFocus();
    });
    expect(view.getByLabelText('Amount').props.value).toBe('');
  });

  it('shows a non-editable live total next to the numeric fields', async () => {
    const user = userEvent.setup();
    const view = await render(
      <ItemFormModal {...baseProps} numeric initialAmountMinor={120} initialQuantity={1} initialNote="" />,
    );

    expect(view.getByLabelText('Total: 1.20')).toBeTruthy();

    const amount = view.getByLabelText('Amount');
    await user.clear(amount);
    await user.type(amount, '2.50');
    await user.press(view.getByLabelText('Quantity +'));

    const total = view.getByLabelText('Total: 5.00');
    expect(total).toBeTruthy();
    expect(view.queryByDisplayValue('5.00')).toBeNull();
    // Same row as Amount/Quantity: a 40px plain-text slot, no input chrome.
    const totalBox = flattenStyle(total.parent?.props.style);
    expect(totalBox.height).toBe(40);
    expect(totalBox.borderWidth).toBeUndefined();
    expect(flattenStyle(total.props.style).width).toBe('100%');
  });

  it('updates the line total from a typed quantity', async () => {
    const view = await render(
      <ItemFormModal {...baseProps} numeric initialAmountMinor={120} initialQuantity={1} initialNote="" />,
    );

    await fireEvent.changeText(view.getByLabelText('Quantity'), '99');

    expect(view.getByLabelText('Quantity').props.value).toBe('99');
    expect(view.getByLabelText('Total: 118.80')).toBeTruthy();
  });

  it('keeps the numeric fields usable in the stacked large-text layout', async () => {
    setConfig({ textSize: 'large' });
    const view = await render(
      <ItemFormModal {...baseProps} numeric initialAmountMinor={120} initialQuantity={1} initialNote="" />,
    );

    expect(view.getByLabelText('Amount')).toBeTruthy();
    expect(view.getByLabelText('Quantity').props.value).toBe('1');
    await fireEvent.changeText(view.getByLabelText('Quantity'), '99');
    expect(view.getByLabelText('Total: 118.80')).toBeTruthy();
  });

  it('gives the numeric Total a full-width row at very large OS scale', async () => {
    setConfig({ textSize: 'large' });
    setFontScale(1.4);
    const view = await render(
      <ItemFormModal {...baseProps} numeric initialAmountMinor={120000} initialQuantity={1} initialNote="" />,
    );
    try {
      const total = view.getByLabelText('Total: 1200.00');
      const totalBox = total.parent;
      const fieldStyle = flattenStyle(totalBox?.parent?.props.style);
      expect(fieldStyle.alignSelf).toBe('stretch');
      expect(fieldStyle.width).toBeUndefined();
      expect(flattenStyle(total.props.style).width).toBe('100%');
    } finally {
      view.unmount();
      resetFontScale();
    }
  });

  it('shows a short currency symbol inline in the Total', async () => {
    setConfig({ currency: 'currency_euro', amountFormat: 'comma' });
    const view = await render(
      <ItemFormModal {...baseProps} numeric initialAmountMinor={123456} initialQuantity={1} initialNote="" />,
    );
    expect(view.getByLabelText('Total: 1.234,56 €')).toBeTruthy();
  });

  it('moves a 3-letter currency code to the Total label', async () => {
    setConfig({ currency: 'currency_chf', amountFormat: 'comma' });
    const view = await render(
      <ItemFormModal {...baseProps} numeric initialAmountMinor={123456} initialQuantity={1} initialNote="" />,
    );
    expect(view.getByText('Total (CHF)')).toBeTruthy();
    expect(view.getByLabelText('Total: 1.234,56')).toBeTruthy();
  });

  it('keeps a non-zero amount on focus', async () => {
    const view = await render(
      <ItemFormModal {...baseProps} numeric initialAmountMinor={120} initialQuantity={1} initialNote="" />,
    );
    expect(view.getByLabelText('Amount').props.value).toBe('1.20');
    await act(async () => {
      view.getByLabelText('Amount').props.onFocus();
    });
    expect(view.getByLabelText('Amount').props.value).toBe('1.20');
  });

  it('restores the zero amount when focused then blurred without typing', async () => {
    const view = await render(
      <ItemFormModal {...baseProps} numeric initialAmountMinor={0} initialQuantity={1} initialNote="" />,
    );
    await act(async () => {
      view.getByLabelText('Amount').props.onFocus();
    });
    expect(view.getByLabelText('Amount').props.value).toBe('');
    await act(async () => {
      view.getByLabelText('Amount').props.onBlur();
    });
    expect(view.getByLabelText('Amount').props.value).toBe('0.00');
  });

  it('persists the amount typed after focusing a zero field', async () => {
    const onSave = vi.fn();
    const user = userEvent.setup();
    const view = await render(
      <ItemFormModal
        {...baseProps}
        numeric
        initialAmountMinor={0}
        initialQuantity={1}
        initialNote=""
        onSave={onSave}
      />,
    );
    view.getByLabelText('Amount').props.onFocus();
    await user.type(view.getByLabelText('Amount'), '2.50');
    await user.press(view.getByLabelText('Save'));
    expect(onSave).toHaveBeenCalledWith('Milk', null, [], 250, 1);
  });
});
