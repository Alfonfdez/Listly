import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useAddItemComposer } from '../../src/hooks/useAddItemComposer';
import { resetStub, setConfig } from '../helpers/configStub';
import { en } from '../../src/i18n/en';
import {
  AMOUNT_FORMATS,
  MAX_ITEM_NAME_LENGTH,
  MAX_ITEM_NOTE_LENGTH,
} from '../../src/constants/types';
import { CURRENCY_NONE } from '../../src/constants/currencies';
import type { Item } from '../../src/database/types';

const photoMocks = vi.hoisted(() => ({
  setPhotos: vi.fn(),
  handleTakePhoto: vi.fn(),
  handlePickFromGallery: vi.fn(),
  handleRemovePhoto: vi.fn(),
  finalizePhotos: vi.fn(async () => {}),
  discardPhotos: vi.fn(async () => {}),
  syncBaseline: vi.fn(),
}));

vi.mock('../../src/hooks/useItemPhotos', () => ({
  useItemPhotos: () => ({
    photos: [],
    setPhotos: photoMocks.setPhotos,
    handleTakePhoto: photoMocks.handleTakePhoto,
    handlePickFromGallery: photoMocks.handlePickFromGallery,
    handleRemovePhoto: photoMocks.handleRemovePhoto,
    finalizePhotos: photoMocks.finalizePhotos,
    discardPhotos: photoMocks.discardPhotos,
    syncBaseline: photoMocks.syncBaseline,
  }),
}));

vi.mock('../../src/database', () => ({
  itemRepo: { create: vi.fn() },
}));

const announceMock = vi.hoisted(() => vi.fn());

vi.mock('../../src/hooks/useLimitAnnouncement', () => ({
  useLimitAnnouncement: announceMock,
}));

type Options = Parameters<typeof useAddItemComposer>[0];

function makeOptions(overrides: Partial<Options> = {}): Options {
  return {
    listId: 5,
    existingNames: new Set<string>(),
    onAdded: vi.fn(),
    ...overrides,
  };
}

describe('useAddItemComposer', () => {
  beforeEach(() => {
    resetStub();
    announceMock.mockClear();
    photoMocks.finalizePhotos.mockResolvedValue(undefined);
    photoMocks.discardPhotos.mockResolvedValue(undefined);
  });

  it('resolves flags/format, toggles details and wires the calculator', async () => {
    const { result } = await renderHook(() => useAddItemComposer(makeOptions({
      amountFormat: { currency: CURRENCY_NONE, amountFormat: AMOUNT_FORMATS.comma },
    })));

    expect(result.current.format.amountFormat).toBe(AMOUNT_FORMATS.comma);
    expect(result.current.flags.showNotes).toBe(true);
    expect(result.current.showPhotos).toBe(true);
    expect(result.current.canAddDetails).toBe(true);
    expect(result.current.noteExpanded).toBe(false);
    expect(result.current.nameAtMax).toBe(false);
    expect(result.current.noteAtMax).toBe(false);
    expect(result.current.calculator.modalProps.visible).toBe(false);

    await act(async () => {
      result.current.toggleNoteExpanded();
    });
    expect(result.current.noteExpanded).toBe(true);
    await act(async () => {
      result.current.toggleNoteExpanded();
    });
    expect(result.current.noteExpanded).toBe(false);
  });

  it('honors numeric display flags and photosAllowed', async () => {
    setConfig({
      showNotes: true,
      showPhotos: true,
      showNotesNumeric: false,
      showPhotosNumeric: false,
    });
    const numeric = await renderHook(() => useAddItemComposer(makeOptions({ numeric: true })));

    expect(numeric.result.current.flags.showNotes).toBe(false);
    expect(numeric.result.current.flags.showPhotos).toBe(false);
    expect(numeric.result.current.showPhotos).toBe(false);
    expect(numeric.result.current.canAddDetails).toBe(false);

    resetStub();
    const locked = await renderHook(() => useAddItemComposer(makeOptions({ photosAllowed: false })));

    expect(locked.result.current.flags.showPhotos).toBe(true);
    expect(locked.result.current.showPhotos).toBe(false);
    expect(locked.result.current.canAddDetails).toBe(true);
  });

  it('collapses expanded details when display flags hide all details', async () => {
    const options = makeOptions();
    const { result, rerender } = await renderHook(
      (props: Options) => useAddItemComposer(props),
      { initialProps: options },
    );

    await act(async () => {
      result.current.toggleNoteExpanded();
    });
    expect(result.current.noteExpanded).toBe(true);

    setConfig({ showNotes: false, showPhotos: false });
    await rerender(options);

    expect(result.current.canAddDetails).toBe(false);
    expect(result.current.noteExpanded).toBe(false);
  });

  it('announces when the name or note reaches its limit', async () => {
    const { result } = await renderHook(() => useAddItemComposer(makeOptions()));
    announceMock.mockClear();

    await act(async () => {
      result.current.draft.onNameChange('a'.repeat(MAX_ITEM_NAME_LENGTH));
    });
    expect(result.current.nameAtMax).toBe(true);
    expect(announceMock).toHaveBeenCalledWith(true, en.item_max_length_reached);

    announceMock.mockClear();
    await act(async () => {
      result.current.draft.setNote('n'.repeat(MAX_ITEM_NOTE_LENGTH));
    });
    expect(result.current.noteAtMax).toBe(true);
    expect(announceMock).toHaveBeenCalledWith(true, en.item_max_length_reached);
  });

  it('wires calculator accept into the draft and resets details after submit', async () => {
    const onAdded = vi.fn();
    const created: Item = {
      id: 9,
      list_id: 5,
      name: 'Milk',
      checked: 0,
      note: null,
      position: 0,
      created_at: 'x',
      updated_at: 'x',
      pictures: null,
      amount_minor: 250,
      quantity: 2,
    };
    const onSubmitOverride = vi.fn(async () => created);
    const { result } = await renderHook(() => useAddItemComposer(makeOptions({
      numeric: true,
      onAdded,
      onSubmitOverride,
    })));

    await act(async () => {
      result.current.calculator.open();
    });
    expect(result.current.calculator.modalProps.visible).toBe(true);
    await act(async () => {
      result.current.calculator.modalProps.onAccept(250);
    });
    expect(result.current.draft.amountMinor).toBe(250);
    expect(result.current.calculator.modalProps.visible).toBe(false);

    await act(async () => {
      result.current.toggleNoteExpanded();
      result.current.draft.onNameChange('Milk');
      result.current.draft.setQuantity(2);
    });
    expect(result.current.noteExpanded).toBe(true);

    await act(async () => {
      await result.current.submit();
    });

    expect(onSubmitOverride).toHaveBeenCalledWith({
      name: 'Milk',
      note: null,
      pictures: null,
      amount_minor: 250,
      quantity: 2,
    });
    expect(onAdded).toHaveBeenCalledWith(created);
    expect(result.current.noteExpanded).toBe(false);
    expect(result.current.adding).toBe(false);
  });
});
