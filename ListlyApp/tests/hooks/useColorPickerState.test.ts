import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useColorPickerState } from '../../src/hooks/useColorPickerState';

interface Props {
  visible: boolean;
  selectedColor: string | null;
  fallbackColor: string;
  onSelect: (color: string) => void;
  onClose: () => void;
}

function renderState(initial: Props) {
  return renderHook(
    (props: Props) => useColorPickerState(props),
    { initialProps: initial },
  );
}

describe('useColorPickerState', () => {
  it('uses selectedColor when present and falls back otherwise', async () => {
    const { result, rerender } = await renderState({
      visible: true,
      selectedColor: '#112233',
      fallbackColor: '#ffffff',
      onSelect: vi.fn(),
      onClose: vi.fn(),
    });
    expect(result.current.tempColor).toBe('#112233');

    await rerender({
      visible: true,
      selectedColor: null,
      fallbackColor: '#ffffff',
      onSelect: vi.fn(),
      onClose: vi.fn(),
    });
    expect(result.current.tempColor).toBe('#ffffff');
  });

  it('updates the draft color without confirming', async () => {
    const onSelect = vi.fn();
    const { result } = await renderState({
      visible: true,
      selectedColor: '#112233',
      fallbackColor: '#ffffff',
      onSelect,
      onClose: vi.fn(),
    });

    await act(async () => {
      result.current.selectColor('#445566');
    });
    expect(result.current.tempColor).toBe('#445566');
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('resets the draft when the modal opens', async () => {
    const { result, rerender } = await renderState({
      visible: false,
      selectedColor: '#112233',
      fallbackColor: '#ffffff',
      onSelect: vi.fn(),
      onClose: vi.fn(),
    });

    await act(async () => {
      result.current.selectColor('#000000');
    });
    expect(result.current.tempColor).toBe('#000000');

    await rerender({
      visible: true,
      selectedColor: '#112233',
      fallbackColor: '#ffffff',
      onSelect: vi.fn(),
      onClose: vi.fn(),
    });
    expect(result.current.tempColor).toBe('#112233');
  });

  it('resets the draft when selected or fallback colors change while visible', async () => {
    const { result, rerender } = await renderState({
      visible: true,
      selectedColor: '#111111',
      fallbackColor: '#ffffff',
      onSelect: vi.fn(),
      onClose: vi.fn(),
    });
    expect(result.current.tempColor).toBe('#111111');

    await act(async () => {
      result.current.selectColor('#222222');
    });
    await rerender({
      visible: true,
      selectedColor: '#333333',
      fallbackColor: '#ffffff',
      onSelect: vi.fn(),
      onClose: vi.fn(),
    });
    expect(result.current.tempColor).toBe('#333333');

    await rerender({
      visible: true,
      selectedColor: null,
      fallbackColor: '#444444',
      onSelect: vi.fn(),
      onClose: vi.fn(),
    });
    expect(result.current.tempColor).toBe('#444444');
  });

  it('confirms the draft before closing and uses updated callbacks', async () => {
    const firstSelect = vi.fn();
    const firstClose = vi.fn();
    const { result, rerender } = await renderState({
      visible: true,
      selectedColor: '#111111',
      fallbackColor: '#ffffff',
      onSelect: firstSelect,
      onClose: firstClose,
    });

    await act(async () => {
      result.current.selectColor('#222222');
    });
    await act(async () => {
      result.current.confirm();
    });
    expect(firstSelect).toHaveBeenCalledWith('#222222');
    expect(firstClose).toHaveBeenCalledTimes(1);
    expect(firstSelect.mock.invocationCallOrder[0]).toBeLessThan(firstClose.mock.invocationCallOrder[0]);

    const nextSelect = vi.fn();
    const nextClose = vi.fn();
    await rerender({
      visible: true,
      selectedColor: '#555555',
      fallbackColor: '#ffffff',
      onSelect: nextSelect,
      onClose: nextClose,
    });
    await act(async () => {
      result.current.selectColor('#666666');
    });
    await act(async () => {
      result.current.confirm();
    });
    expect(nextSelect).toHaveBeenCalledWith('#666666');
    expect(nextClose).toHaveBeenCalledTimes(1);
    expect(firstSelect).toHaveBeenCalledTimes(1);
    expect(firstClose).toHaveBeenCalledTimes(1);
  });
});
