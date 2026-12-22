import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useOptionPickerState, type OptionPickerStateOption } from '../../src/hooks/useOptionPickerState';

type Value = 'a' | 'b' | 'c' | 'd';

const OPTIONS: OptionPickerStateOption<Value>[] = [
  { label: 'Alpha', value: 'a' },
  { label: 'Beta', value: 'b' },
  { label: 'Gamma', value: 'c' },
];

interface Props {
  visible: boolean;
  options: OptionPickerStateOption<Value>[];
  selected: Value;
  searchable: boolean;
  onSelect: (value: Value) => void;
  onClose: () => void;
}

function renderState(initial: Props) {
  return renderHook(
    (props: Props) => useOptionPickerState<Value>(props),
    { initialProps: initial },
  );
}

describe('useOptionPickerState', () => {
  it('starts from the selected value and returns all options for a blank query', async () => {
    const onClose = vi.fn();
    const { result } = await renderState({
      visible: true,
      options: OPTIONS,
      selected: 'a',
      searchable: true,
      onSelect: vi.fn(),
      onClose,
    });

    expect(result.current.temp).toBe('a');
    expect(result.current.query).toBe('');
    expect(result.current.visibleOptions).toEqual(OPTIONS);
    expect(result.current.canConfirm).toBe(false);
  });

  it('filters options case-insensitively only when searchable', async () => {
    const { result, rerender } = await renderState({
      visible: true,
      options: OPTIONS,
      selected: 'a',
      searchable: true,
      onSelect: vi.fn(),
      onClose: vi.fn(),
    });

    await act(async () => {
      result.current.setQuery('  ET ');
    });
    expect(result.current.visibleOptions).toEqual([OPTIONS[1]]);

    await rerender({
      visible: true,
      options: OPTIONS,
      selected: 'a',
      searchable: false,
      onSelect: vi.fn(),
      onClose: vi.fn(),
    });
    expect(result.current.visibleOptions).toEqual(OPTIONS);
  });

  it('resets temp and query when the modal opens or the selected value changes', async () => {
    const { result, rerender } = await renderState({
      visible: false,
      options: OPTIONS,
      selected: 'a',
      searchable: true,
      onSelect: vi.fn(),
      onClose: vi.fn(),
    });

    await act(async () => {
      result.current.selectOption('c');
      result.current.setQuery('gam');
    });
    expect(result.current.temp).toBe('c');
    expect(result.current.query).toBe('gam');

    await rerender({
      visible: true,
      options: OPTIONS,
      selected: 'a',
      searchable: true,
      onSelect: vi.fn(),
      onClose: vi.fn(),
    });
    expect(result.current.temp).toBe('a');
    expect(result.current.query).toBe('');

    await act(async () => {
      result.current.selectOption('b');
    });
    await rerender({
      visible: true,
      options: OPTIONS,
      selected: 'c',
      searchable: true,
      onSelect: vi.fn(),
      onClose: vi.fn(),
    });
    expect(result.current.temp).toBe('c');
  });

  it('selects without confirming and confirms the draft before closing', async () => {
    const onSelect = vi.fn();
    const onClose = vi.fn();
    const { result } = await renderState({
      visible: true,
      options: OPTIONS,
      selected: 'a',
      searchable: false,
      onSelect,
      onClose,
    });

    await act(async () => {
      result.current.selectOption('b');
    });
    expect(result.current.temp).toBe('b');
    expect(onSelect).not.toHaveBeenCalled();

    await act(async () => {
      result.current.confirm();
    });
    expect(onSelect).toHaveBeenCalledWith('b');
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.invocationCallOrder[0]).toBeLessThan(onClose.mock.invocationCallOrder[0]);
  });

  it('allows confirming only a different visible draft option', async () => {
    const onSelect = vi.fn();
    const onClose = vi.fn();
    const { result } = await renderState({
      visible: true,
      options: OPTIONS,
      selected: 'a',
      searchable: true,
      onSelect,
      onClose,
    });

    expect(result.current.canConfirm).toBe(false);

    await act(async () => {
      result.current.selectOption('b');
    });
    expect(result.current.canConfirm).toBe(true);

    await act(async () => {
      result.current.selectOption('a');
    });
    expect(result.current.canConfirm).toBe(false);

    await act(async () => {
      result.current.confirm();
    });
    expect(onSelect).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('disables confirm when the search has no matches or hides the draft', async () => {
    const onSelect = vi.fn();
    const onClose = vi.fn();
    const { result } = await renderState({
      visible: true,
      options: OPTIONS,
      selected: 'a',
      searchable: true,
      onSelect,
      onClose,
    });

    await act(async () => {
      result.current.setQuery('zzz');
    });
    expect(result.current.visibleOptions).toEqual([]);
    expect(result.current.canConfirm).toBe(false);

    await act(async () => {
      result.current.setQuery('');
      result.current.selectOption('b');
    });
    expect(result.current.canConfirm).toBe(true);

    await act(async () => {
      result.current.setQuery('alp');
    });
    expect(result.current.visibleOptions).toEqual([OPTIONS[0]]);
    expect(result.current.canConfirm).toBe(false);

    await act(async () => {
      result.current.confirm();
    });
    expect(onSelect).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('uses updated options, selection and callbacks after rerender', async () => {
    const firstSelect = vi.fn();
    const firstClose = vi.fn();
    const { result, rerender } = await renderState({
      visible: true,
      options: OPTIONS,
      selected: 'a',
      searchable: true,
      onSelect: firstSelect,
      onClose: firstClose,
    });

    const nextOptions: OptionPickerStateOption<Value>[] = [
      { label: 'Alpha', value: 'a' },
      { label: 'Delta', value: 'd' },
    ];
    const nextSelect = vi.fn();
    const nextClose = vi.fn();
    await rerender({
      visible: true,
      options: nextOptions,
      selected: 'b',
      searchable: true,
      onSelect: nextSelect,
      onClose: nextClose,
    });
    expect(result.current.temp).toBe('b');

    await act(async () => {
      result.current.setQuery('del');
    });
    expect(result.current.visibleOptions).toEqual([nextOptions[1]]);

    await act(async () => {
      result.current.selectOption('a');
    });
    expect(result.current.canConfirm).toBe(false);
    await act(async () => {
      result.current.confirm();
    });
    expect(nextSelect).not.toHaveBeenCalled();

    await act(async () => {
      result.current.setQuery('');
    });
    expect(result.current.canConfirm).toBe(true);
    await act(async () => {
      result.current.confirm();
    });
    expect(nextSelect).toHaveBeenCalledWith('a');
    expect(nextClose).toHaveBeenCalledTimes(1);
    expect(firstSelect).not.toHaveBeenCalled();
    expect(firstClose).not.toHaveBeenCalled();
  });
});
