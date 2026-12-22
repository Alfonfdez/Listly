import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useItemFormModal } from '../../src/hooks/useItemFormModal';
import { DuplicateItemNameError } from '../../src/constants/domainErrors';

const photoMocks = vi.hoisted(() => ({
  handleTakePhoto: vi.fn(),
  handlePickFromGallery: vi.fn(),
  handleRemovePhoto: vi.fn(),
  finalizePhotos: vi.fn(async () => {}),
  discardPhotos: vi.fn(async () => {}),
  syncBaseline: vi.fn(),
}));

vi.mock('../../src/hooks/useItemPhotos', async () => {
  const { useState } = await import('react');
  return {
    useItemPhotos: () => {
      const [photos, setPhotos] = useState<string[]>([]);
      return {
        photos,
        setPhotos,
        handleTakePhoto: photoMocks.handleTakePhoto,
        handlePickFromGallery: photoMocks.handlePickFromGallery,
        handleRemovePhoto: photoMocks.handleRemovePhoto,
        finalizePhotos: photoMocks.finalizePhotos,
        discardPhotos: photoMocks.discardPhotos,
        syncBaseline: photoMocks.syncBaseline,
      };
    },
  };
});

type Options = Parameters<typeof useItemFormModal>[0];

function makeOptions(overrides: Partial<Options> = {}): Options {
  return {
    visible: true,
    initialName: 'Milk',
    initialNote: 'whole',
    initialPhotos: [],
    existingNames: new Set<string>(),
    onSave: vi.fn(async () => {}),
    onDelete: vi.fn(async () => true),
    onCancel: vi.fn(),
    ...overrides,
  };
}

describe('useItemFormModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    photoMocks.finalizePhotos.mockResolvedValue(undefined);
    photoMocks.discardPhotos.mockResolvedValue(undefined);
  });

  it('seeds on open, preserves edits across rerenders and re-seeds on reopen', async () => {
    const options = makeOptions({
      initialName: 'Milk\nshake',
      initialNote: ' whole ',
      initialPhotos: ['p1'],
      numeric: true,
      amountFormat: 'comma',
      initialAmountMinor: 250,
      initialQuantity: 2,
    });
    const { result, rerender } = await renderHook(
      (props: Options) => useItemFormModal(props),
      { initialProps: options },
    );

    expect(result.current.draft.name).toBe('Milk shake');
    expect(result.current.draft.note).toBe(' whole ');
    expect(result.current.draft.photos).toEqual(['p1']);
    expect(result.current.draft.amountDisplay).toBe('2,50');
    expect(result.current.draft.quantity).toBe(2);

    await act(async () => {
      result.current.draft.setName('Changed');
      result.current.draft.onAmountChange('3,00');
    });
    await rerender({
      ...options,
      initialName: 'Other',
      initialNote: 'changed',
      initialPhotos: ['p2'],
      initialAmountMinor: 500,
      initialQuantity: 5,
    });
    expect(result.current.draft.name).toBe('Changed');
    expect(result.current.draft.amountMinor).toBe(300);

    await rerender({ ...options, visible: false });
    await rerender({
      ...options,
      visible: true,
      initialName: 'Final',
      initialNote: 'note',
      initialPhotos: ['p3'],
      initialAmountMinor: 700,
      initialQuantity: 4,
    });
    expect(result.current.draft.name).toBe('Final');
    expect(result.current.draft.note).toBe('note');
    expect(result.current.draft.photos).toEqual(['p3']);
    expect(result.current.draft.amountMinor).toBe(700);
    expect(result.current.draft.quantity).toBe(4);
  });

  it('derives canSave from validation and toggles the delete confirmation', async () => {
    const options = makeOptions({
      initialName: 'Milk',
      existingNames: new Set(['milk']),
    });
    const { result } = await renderHook(() => useItemFormModal(options));

    await act(async () => {
      result.current.draft.onNameChange('milk');
    });
    expect(result.current.draft.error).toBe('item_name_duplicate');
    expect(result.current.canSave).toBe(false);

    await act(async () => {
      result.current.draft.onNameChange('Bread');
    });
    expect(result.current.draft.error).toBeNull();
    expect(result.current.canSave).toBe(true);

    await act(async () => {
      result.current.openDeleteConfirm();
    });
    expect(result.current.confirmDelete).toBe(true);
    await act(async () => {
      result.current.closeDeleteConfirm();
    });
    expect(result.current.confirmDelete).toBe(false);
  });

  it('submits the payload and drops photos when photos are not allowed', async () => {
    const onSave = vi.fn(async () => {});
    const options = makeOptions({
      initialName: ' Milk ',
      initialNote: ' whole ',
      initialPhotos: ['p1'],
      numeric: true,
      initialAmountMinor: 250,
      initialQuantity: 2,
      onSave,
    });
    const { result } = await renderHook(() => useItemFormModal(options));

    await act(async () => {
      await result.current.submit();
    });

    expect(onSave).toHaveBeenCalledWith('Milk', 'whole', ['p1'], 250, 2);
    expect(photoMocks.finalizePhotos).toHaveBeenCalledTimes(1);

    const lockedSave = vi.fn(async () => {});
    const locked = await renderHook(() => useItemFormModal(makeOptions({
      initialPhotos: ['p1'],
      photosAllowed: false,
      onSave: lockedSave,
    })));
    await act(async () => {
      await locked.result.current.submit();
    });
    expect(lockedSave).toHaveBeenCalledWith('Milk', 'whole', [], null, 0);
  });

  it('blocks invalid and concurrent submits', async () => {
    const invalidSave = vi.fn(async () => {});
    const invalid = await renderHook(() => useItemFormModal(makeOptions({
      initialName: '',
      onSave: invalidSave,
    })));
    await act(async () => {
      await invalid.result.current.submit();
    });
    expect(invalidSave).not.toHaveBeenCalled();
    expect(invalid.result.current.draft.error).toBe('item_name_required');
    expect(invalid.result.current.canSave).toBe(false);

    let resolveSave!: () => void;
    const onSave = vi.fn(() => new Promise<void>(resolve => {
      resolveSave = resolve;
    }));
    const { result } = await renderHook(() => useItemFormModal(makeOptions({ onSave })));

    let first!: Promise<void>;
    await act(async () => {
      first = result.current.submit();
    });
    expect(result.current.canSave).toBe(false);
    await act(async () => {
      await result.current.submit();
    });
    expect(onSave).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveSave();
      await first;
    });
    expect(result.current.canSave).toBe(true);
  });

  it('maps a duplicate save error to the inline name error without logging', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onSave = vi.fn(async () => {
      throw new DuplicateItemNameError();
    });
    const { result } = await renderHook(() => useItemFormModal(makeOptions({ onSave })));

    await act(async () => {
      await result.current.submit();
    });

    expect(result.current.draft.error).toBe('item_name_duplicate');
    expect(result.current.canSave).toBe(false);
    expect(photoMocks.finalizePhotos).not.toHaveBeenCalled();
    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('ignores a second submit landing in the same tick', async () => {
    let resolveSave!: () => void;
    const onSave = vi.fn(() => new Promise<void>(resolve => {
      resolveSave = resolve;
    }));
    const { result } = await renderHook(() => useItemFormModal(makeOptions({ onSave })));

    let first!: Promise<void>;
    await act(async () => {
      first = result.current.submit();
      await result.current.submit();
    });
    expect(onSave).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveSave();
      await first;
    });
  });

  it('logs save failures without finalizing photos and keeps the draft', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onSave = vi.fn(async () => {
      throw new Error('save failed');
    });
    const { result } = await renderHook(() => useItemFormModal(makeOptions({ onSave })));

    await act(async () => {
      await result.current.submit();
    });

    expect(errorSpy).toHaveBeenCalled();
    expect(photoMocks.finalizePhotos).not.toHaveBeenCalled();
    expect(result.current.draft.name).toBe('Milk');
    expect(result.current.canSave).toBe(true);
    errorSpy.mockRestore();
  });

  it('discards unsaved photos only after a successful delete', async () => {
    const onDelete = vi.fn(async () => true);
    const { result } = await renderHook(() => useItemFormModal(makeOptions({ onDelete })));

    await act(async () => {
      await result.current.deleteItem();
    });

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(photoMocks.discardPhotos).toHaveBeenCalledTimes(1);
    expect(photoMocks.finalizePhotos).not.toHaveBeenCalled();
  });

  it('keeps photos when the delete fails and logs unexpected rejections', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const failed = vi.fn(async () => false);
    const { result } = await renderHook(() => useItemFormModal(makeOptions({ onDelete: failed })));

    await act(async () => {
      await result.current.deleteItem();
    });
    expect(failed).toHaveBeenCalledTimes(1);
    expect(photoMocks.discardPhotos).not.toHaveBeenCalled();

    const rejecting = vi.fn(async () => {
      throw new Error('delete failed');
    });
    const second = await renderHook(() => useItemFormModal(makeOptions({ onDelete: rejecting })));
    await act(async () => {
      await second.result.current.deleteItem();
    });
    expect(photoMocks.discardPhotos).not.toHaveBeenCalled();
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('ignores a concurrent delete and cancel while deleting', async () => {
    let resolveDelete!: (value: boolean) => void;
    const onDelete = vi.fn(() => new Promise<boolean>(resolve => {
      resolveDelete = resolve;
    }));
    const onCancel = vi.fn();
    const { result } = await renderHook(() => useItemFormModal(makeOptions({ onDelete, onCancel })));

    let first!: Promise<void>;
    await act(async () => {
      first = result.current.deleteItem();
      await result.current.deleteItem();
    });
    expect(onDelete).toHaveBeenCalledTimes(1);
    await act(async () => {
      result.current.cancel();
    });
    expect(photoMocks.discardPhotos).not.toHaveBeenCalled();
    expect(onCancel).not.toHaveBeenCalled();

    await act(async () => {
      resolveDelete(true);
      await first;
    });
    expect(photoMocks.discardPhotos).toHaveBeenCalledTimes(1);
  });

  it('cancels by discarding photos and ignores cancel while saving', async () => {
    const onCancel = vi.fn();
    const { result } = await renderHook(() => useItemFormModal(makeOptions({ onCancel })));

    await act(async () => {
      result.current.cancel();
    });
    expect(photoMocks.discardPhotos).toHaveBeenCalledTimes(1);
    expect(onCancel).toHaveBeenCalledTimes(1);

    vi.clearAllMocks();
    photoMocks.discardPhotos.mockResolvedValue(undefined);
    let resolveSave!: () => void;
    const onSave = vi.fn(() => new Promise<void>(resolve => {
      resolveSave = resolve;
    }));
    const saving = await renderHook(() => useItemFormModal(makeOptions({ onSave, onCancel })));

    let first!: Promise<void>;
    await act(async () => {
      first = saving.result.current.submit();
    });
    await act(async () => {
      saving.result.current.cancel();
    });
    expect(photoMocks.discardPhotos).not.toHaveBeenCalled();
    expect(onCancel).not.toHaveBeenCalled();

    await act(async () => {
      resolveSave();
      await first;
    });
    await act(async () => {
      saving.result.current.cancel();
    });
    expect(photoMocks.discardPhotos).toHaveBeenCalledTimes(1);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
