import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useAddItemSubmit } from '../../src/hooks/useAddItemSubmit';
import { itemRepo } from '../../src/database';
import { DuplicateItemNameError } from '../../src/constants/domainErrors';
import type { Item } from '../../src/database/types';
import type { useItemDraft } from '../../src/hooks/useItemDraft';

vi.mock('../../src/database', () => ({ itemRepo: { create: vi.fn() } }));

const PAYLOAD = {
  name: 'Milk',
  note: null,
  photos: ['data:image/jpeg;base64,QUJD'],
  amountMinor: null,
  quantity: 0,
};

function makeItem(overrides: Partial<Item> = {}): Item {
  return {
    id: 42,
    list_id: 5,
    name: 'Milk',
    checked: 0,
    note: null,
    position: 3,
    created_at: 'x',
    updated_at: 'x',
    pictures: null,
    amount_minor: null,
    quantity: 0,
    ...overrides,
  };
}

function makeDraft(overrides: {
  validate?: () => string | null;
  payload?: typeof PAYLOAD;
  name?: string;
} = {}) {
  const validate = vi.fn(overrides.validate ?? (() => null));
  const buildPayload = vi.fn(() => overrides.payload ?? PAYLOAD);
  const finalizePhotos = vi.fn(async () => {});
  const reset = vi.fn();
  const setNameError = vi.fn();
  const draft = {
    name: overrides.name ?? 'Milk',
    validate,
    buildPayload,
    finalizePhotos,
    reset,
    setNameError,
  } as unknown as ReturnType<typeof useItemDraft>;
  return { draft, validate, buildPayload, finalizePhotos, reset, setNameError };
}

describe('useAddItemSubmit', () => {
  const create = vi.mocked(itemRepo.create);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates through the repo, then finalizes, resets and reports the row', async () => {
    const created = makeItem();
    create.mockResolvedValueOnce(created);
    const onAdded = vi.fn();
    const onSubmitted = vi.fn();
    const { draft, finalizePhotos, reset } = makeDraft();
    const { result } = await renderHook(() => useAddItemSubmit({
      listId: 5,
      draft,
      photosAllowed: true,
      onAdded,
      onSubmitted,
    }));

    await act(async () => {
      await result.current.submit();
    });

    expect(create).toHaveBeenCalledWith({
      list_id: 5,
      checked: 0,
      name: 'Milk',
      note: null,
      pictures: JSON.stringify(PAYLOAD.photos),
      amount_minor: null,
      quantity: 0,
    });
    expect(create.mock.calls[0][0]).not.toHaveProperty('position');
    expect(finalizePhotos).toHaveBeenCalledTimes(1);
    expect(reset).toHaveBeenCalledTimes(1);
    expect(onSubmitted).toHaveBeenCalledTimes(1);
    expect(onAdded).toHaveBeenCalledWith(created);
    expect(result.current.adding).toBe(false);
  });

  it('uses the override and drops photos when photos are not allowed', async () => {
    const created = makeItem({ pictures: null });
    const override = vi.fn(async () => created);
    const onAdded = vi.fn();
    const { draft } = makeDraft();
    const { result } = await renderHook(() => useAddItemSubmit({
      listId: 5,
      draft,
      photosAllowed: false,
      onAdded,
      onSubmitOverride: override,
    }));

    await act(async () => {
      await result.current.submit();
    });

    expect(override).toHaveBeenCalledWith({
      name: 'Milk',
      note: null,
      pictures: null,
      amount_minor: null,
      quantity: 0,
    });
    expect(create).not.toHaveBeenCalled();
    expect(onAdded).toHaveBeenCalledWith(created);
  });

  it('ignores a second submit while the first is still running', async () => {
    let finish: () => void = () => {};
    const created = makeItem();
    const override = vi.fn(
      () => new Promise<Item | null>(resolve => {
        finish = () => resolve(created);
      }),
    );
    const onAdded = vi.fn();
    const { draft } = makeDraft();
    const { result } = await renderHook(() => useAddItemSubmit({
      listId: 5,
      draft,
      photosAllowed: true,
      onAdded,
      onSubmitOverride: override,
    }));

    let first: Promise<void> = Promise.resolve();
    await act(async () => {
      first = result.current.submit();
      await result.current.submit();
    });

    expect(override).toHaveBeenCalledTimes(1);
    expect(result.current.adding).toBe(true);

    await act(async () => {
      finish();
      await first;
    });

    expect(onAdded).toHaveBeenCalledTimes(1);
    expect(result.current.adding).toBe(false);
  });

  it('logs a failed insert and keeps the draft untouched', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    create.mockRejectedValueOnce(new Error('boom'));
    const onAdded = vi.fn();
    const onSubmitted = vi.fn();
    const { draft, finalizePhotos, reset } = makeDraft();
    const { result } = await renderHook(() => useAddItemSubmit({
      listId: 5,
      draft,
      photosAllowed: true,
      onAdded,
      onSubmitted,
    }));

    await act(async () => {
      await result.current.submit();
    });

    expect(errorSpy).toHaveBeenCalled();
    expect(finalizePhotos).not.toHaveBeenCalled();
    expect(reset).not.toHaveBeenCalled();
    expect(onSubmitted).not.toHaveBeenCalled();
    expect(onAdded).not.toHaveBeenCalled();
    expect(result.current.adding).toBe(false);
    errorSpy.mockRestore();
  });

  it('maps a repository duplicate to the inline name error without logging', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    create.mockRejectedValueOnce(new DuplicateItemNameError());
    const onAdded = vi.fn();
    const { draft, setNameError, reset } = makeDraft();
    const { result } = await renderHook(() => useAddItemSubmit({
      listId: 5,
      draft,
      photosAllowed: true,
      onAdded,
    }));

    await act(async () => {
      await result.current.submit();
    });

    expect(setNameError).toHaveBeenCalledWith('item_name_duplicate');
    expect(reset).not.toHaveBeenCalled();
    expect(onAdded).not.toHaveBeenCalled();
    expect(result.current.adding).toBe(false);
    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('resets the draft and reports the row even when post-insert cleanup fails', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const created = makeItem();
    create.mockResolvedValueOnce(created);
    const onAdded = vi.fn();
    const { draft, finalizePhotos, reset } = makeDraft();
    finalizePhotos.mockRejectedValueOnce(new Error('photo cleanup failed'));
    const { result } = await renderHook(() => useAddItemSubmit({
      listId: 5,
      draft,
      photosAllowed: true,
      onAdded,
    }));

    await act(async () => {
      await result.current.submit();
    });

    expect(errorSpy).toHaveBeenCalled();
    expect(reset).toHaveBeenCalledTimes(1);
    expect(onAdded).toHaveBeenCalledWith(created);
    expect(result.current.adding).toBe(false);
    errorSpy.mockRestore();
  });

  it('blocks a rapid resubmit after success while the reset draft has not rendered', async () => {
    const created = makeItem();
    create.mockResolvedValueOnce(created);
    const onAdded = vi.fn();
    const { draft, reset } = makeDraft();
    const { result } = await renderHook(() => useAddItemSubmit({
      listId: 5,
      draft,
      photosAllowed: true,
      onAdded,
    }));

    await act(async () => {
      await result.current.submit();
      await result.current.submit();
    });

    expect(create).toHaveBeenCalledTimes(1);
    expect(reset).toHaveBeenCalledTimes(1);
    expect(onAdded).toHaveBeenCalledTimes(1);
  });
});
