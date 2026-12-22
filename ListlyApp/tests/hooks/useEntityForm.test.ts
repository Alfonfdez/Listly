import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useEntityForm } from '../../src/hooks/useEntityForm';
import { validateListName } from '../../src/utils/validation';
import { DEBOUNCE_MS, MAX_LIST_NAME_LENGTH, type IconName } from '../../src/constants/types';

const INITIAL_ICON: IconName = 'list-outline';
const INITIAL_COLOR = '#22D3EE';
const OTHER_COLOR = '#FBBF24';
const CUSTOM_COLOR = '#123456';

interface FormOptions {
  initialName?: string;
  initialColor?: string;
  excludeId?: number;
  existsByName?: (name: string, excludeId?: number) => Promise<boolean>;
  onSubmit?: (data: { name: string; icon: IconName; color: string }) => Promise<void>;
}

async function renderForm(overrides: FormOptions = {}) {
  const existsByName = overrides.existsByName ?? vi.fn(async () => false);
  const onSubmit = overrides.onSubmit ?? vi.fn(async () => {});
  const rendered = await renderHook(() => useEntityForm({
    initialName: overrides.initialName ?? '',
    initialIcon: INITIAL_ICON,
    initialColor: overrides.initialColor ?? INITIAL_COLOR,
    maxNameLength: MAX_LIST_NAME_LENGTH,
    excludeId: overrides.excludeId,
    validate: validateListName,
    duplicateError: 'list_name_duplicate',
    existsByName,
    onSubmit,
  }));
  return { ...rendered, existsByName, onSubmit };
}

describe('useEntityForm', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('initializes the form and keeps errors hidden until touched', async () => {
    const { result } = await renderForm();

    expect(result.current.name).toBe('');
    expect(result.current.error).toBe('list_name_required');
    expect(result.current.showError).toBe(false);
    expect(result.current.canSubmit).toBe(false);

    await act(async () => {
      result.current.handleNameBlur();
    });
    expect(result.current.showError).toBe(true);

    await act(async () => {
      result.current.handleNameChange('Line\nBreak');
    });
    expect(result.current.name).toBe('Line Break');
    expect(result.current.error).toBeNull();
    expect(result.current.showError).toBe(false);
    expect(result.current.canSubmit).toBe(true);

    await act(async () => {
      result.current.handleNameChange('a'.repeat(MAX_LIST_NAME_LENGTH + 1));
    });
    expect(result.current.error).toBe('list_name_max');
    expect(result.current.showError).toBe(true);
    expect(result.current.canSubmit).toBe(false);
  });

  it('updates icon, color selection and color picker visibility', async () => {
    const { result } = await renderForm({ initialColor: CUSTOM_COLOR });

    expect(result.current.icon).toBe(INITIAL_ICON);
    expect(result.current.selectedColor).toBe(CUSTOM_COLOR);
    expect(result.current.customColor).toBe(CUSTOM_COLOR);
    expect(result.current.iconColor).toBe(CUSTOM_COLOR);
    expect(result.current.pickerVisible).toBe(false);

    await act(async () => {
      result.current.handleIconSelect('cart-outline');
      result.current.handleColorSelect(OTHER_COLOR);
    });
    expect(result.current.icon).toBe('cart-outline');
    expect(result.current.selectedColor).toBe(OTHER_COLOR);
    expect(result.current.iconColor).toBe(OTHER_COLOR);

    await act(async () => {
      result.current.handleColorSelect(CUSTOM_COLOR);
    });
    expect(result.current.customColor).toBe(CUSTOM_COLOR);
    expect(result.current.iconColor).toBe(CUSTOM_COLOR);

    await act(async () => {
      result.current.openPicker();
    });
    expect(result.current.pickerVisible).toBe(true);
    await act(async () => {
      result.current.closePicker();
    });
    expect(result.current.pickerVisible).toBe(false);
  });

  it('debounces duplicate checks and drops a duplicate hint when the name changes', async () => {
    const existsByName = vi.fn(async () => true);
    const { result } = await renderForm({ existsByName, excludeId: 5 });

    await act(async () => {
      result.current.handleNameChange('Groceries');
    });
    await act(async () => {
      vi.advanceTimersByTime(DEBOUNCE_MS - 1);
    });
    expect(existsByName).not.toHaveBeenCalled();

    await act(async () => {
      vi.advanceTimersByTime(1);
      await Promise.resolve();
    });
    expect(existsByName).toHaveBeenCalledWith('Groceries', 5);
    expect(result.current.error).toBe('list_name_duplicate');
    expect(result.current.showError).toBe(true);

    await act(async () => {
      result.current.handleNameChange('Groceries 2');
    });
    expect(result.current.error).toBeNull();
  });

  it('logs a failed debounced duplicate check without an unhandled rejection', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const existsByName = vi.fn()
      .mockRejectedValueOnce(new Error('db down'))
      .mockResolvedValueOnce(false);
    const { result } = await renderForm({ existsByName });

    await act(async () => {
      result.current.handleNameChange('Groceries');
    });
    await act(async () => {
      vi.advanceTimersByTime(DEBOUNCE_MS);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('Failed to check duplicate name'));
    expect(result.current.error).toBeNull();
    expect(result.current.canSubmit).toBe(true);

    await act(async () => {
      result.current.handleNameChange('Groceries 2');
    });
    await act(async () => {
      vi.advanceTimersByTime(DEBOUNCE_MS);
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(existsByName).toHaveBeenCalledTimes(2);
    expect(result.current.error).toBeNull();
    expect(result.current.canSubmit).toBe(true);
  });

  it('marks a submit-time duplicate and does not call onSubmit', async () => {
    const existsByName = vi.fn(async () => true);
    const onSubmit = vi.fn(async () => {});
    const { result } = await renderForm({ initialName: 'Groceries', existsByName, onSubmit });

    await act(async () => {
      await result.current.submit();
    });

    expect(existsByName).toHaveBeenCalledWith('Groceries', undefined);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(result.current.error).toBe('list_name_duplicate');
    expect(result.current.showError).toBe(true);
    expect(result.current.canSubmit).toBe(false);
  });

  it('submits trimmed name with the selected icon and color only once while pending', async () => {
    let resolveExists!: (value: boolean) => void;
    const existsByName = vi.fn(() => new Promise<boolean>(resolve => {
      resolveExists = resolve;
    }));
    let resolveSubmit!: () => void;
    const onSubmit = vi.fn(() => new Promise<void>(resolve => {
      resolveSubmit = resolve;
    }));
    const { result } = await renderForm({
      initialName: '  Weekend  ',
      excludeId: 4,
      existsByName,
      onSubmit,
    });

    await act(async () => {
      result.current.handleIconSelect('cart-outline');
      result.current.handleColorSelect(OTHER_COLOR);
    });

    let first!: Promise<void>;
    await act(async () => {
      first = result.current.submit();
    });
    expect(result.current.canSubmit).toBe(false);

    await act(async () => {
      await result.current.submit();
    });
    expect(existsByName).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveExists(false);
      await Promise.resolve();
    });
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Weekend',
      icon: 'cart-outline',
      color: OTHER_COLOR,
    });

    await act(async () => {
      resolveSubmit();
      await first;
    });
    expect(result.current.canSubmit).toBe(true);
  });

  it('ignores a second submit landing in the same tick', async () => {
    let resolveExists!: (value: boolean) => void;
    const existsByName = vi.fn(() => new Promise<boolean>(resolve => {
      resolveExists = resolve;
    }));
    const onSubmit = vi.fn(async () => {});
    const { result } = await renderForm({ initialName: 'Weekend', existsByName, onSubmit });

    let first!: Promise<void>;
    await act(async () => {
      first = result.current.submit();
      await result.current.submit();
      resolveExists(false);
      await first;
    });

    expect(existsByName).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('logs failures and restores submitting state', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onSubmit = vi.fn(async () => {
      throw new Error('disk full');
    });
    const { result } = await renderForm({ initialName: 'Weekend', onSubmit });

    await act(async () => {
      await result.current.submit();
    });

    expect(errorSpy).toHaveBeenCalled();
    expect(result.current.canSubmit).toBe(true);
  });
});
