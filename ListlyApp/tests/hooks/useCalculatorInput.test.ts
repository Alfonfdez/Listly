import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useCalculatorInput } from '../../src/hooks/useCalculatorInput';
import { CALC_KEYS } from '../../src/constants/types';

interface Props {
  visible: boolean;
  initialMinor: number | null;
}

async function renderInput(initialProps: Props) {
  return renderHook(
    (props: Props) => useCalculatorInput(props),
    { initialProps },
  );
}

async function press(result: { current: ReturnType<typeof useCalculatorInput> }, ...keys: string[]) {
  for (const key of keys) {
    await act(async () => {
      result.current.pressKey(key);
    });
  }
}

describe('useCalculatorInput', () => {
  it('seeds non-zero amounts on open, stays blank for zero and resets on reopen', async () => {
    const { result, rerender } = await renderInput({ visible: true, initialMinor: 1234 });

    expect(result.current.expression).toBe('12.34');
    expect(result.current.liveResult).toBe(12.34);

    await rerender({ visible: true, initialMinor: 1200 });
    expect(result.current.expression).toBe('12');

    await press(result, CALC_KEYS.add);
    expect(result.current.expression).toBe('12+');

    await rerender({ visible: false, initialMinor: 500 });
    expect(result.current.expression).toBe('12+');

    await rerender({ visible: true, initialMinor: null });
    expect(result.current.expression).toBe('');
    expect(result.current.liveResult).toBeNull();

    await rerender({ visible: true, initialMinor: 0 });
    expect(result.current.expression).toBe('');
  });

  it('edits digits, operators and decimals with the keypad rules', async () => {
    const { result } = await renderInput({ visible: false, initialMinor: null });

    await press(result, CALC_KEYS.add);
    expect(result.current.expression).toBe('');
    await press(result, CALC_KEYS.subtract, '1');
    expect(result.current.expression).toBe('-1');

    await press(
      result,
      CALC_KEYS.clear,
      '1',
      CALC_KEYS.decimal,
      CALC_KEYS.decimal,
      '2',
      CALC_KEYS.add,
      '3',
      CALC_KEYS.decimal,
      CALC_KEYS.decimal,
      '4',
    );
    expect(result.current.expression).toBe('1.2+3.4');

    await press(result, CALC_KEYS.multiply);
    expect(result.current.expression).toBe('1.2+3.4*');
    await press(result, CALC_KEYS.subtract);
    expect(result.current.expression).toBe('1.2+3.4-');
  });

  it('evaluates equals and starts or continues from the result', async () => {
    const { result } = await renderInput({ visible: false, initialMinor: null });

    await press(result, '1', CALC_KEYS.add, '2', CALC_KEYS.equals);
    expect(result.current.expression).toBe('3');
    expect(result.current.liveResult).toBe(3);
    expect(result.current.hasError).toBe(false);

    await press(result, CALC_KEYS.add, '4', CALC_KEYS.equals);
    expect(result.current.expression).toBe('7');

    await press(result, '9');
    expect(result.current.expression).toBe('9');

    await press(result, CALC_KEYS.clear, '1', CALC_KEYS.add, '2', CALC_KEYS.equals, CALC_KEYS.decimal);
    expect(result.current.expression).toBe('0.');
  });

  it('reports errors and recovers with clear and backspace', async () => {
    const { result } = await renderInput({ visible: false, initialMinor: null });

    await press(result, '5', CALC_KEYS.divide, '0', CALC_KEYS.equals);
    expect(result.current.hasError).toBe(true);
    expect(result.current.liveResult).toBeNull();
    expect(result.current.expression).toBe('5/0');

    await press(result, CALC_KEYS.clear);
    expect(result.current.expression).toBe('');
    expect(result.current.hasError).toBe(false);

    await press(result, '1', '2', '3', CALC_KEYS.backspace);
    expect(result.current.expression).toBe('12');
  });

  it('clears error and evaluated state when reopened with a new value', async () => {
    const { result, rerender } = await renderInput({ visible: true, initialMinor: null });

    await press(result, '5', CALC_KEYS.divide, '0', CALC_KEYS.equals);
    expect(result.current.hasError).toBe(true);

    await rerender({ visible: false, initialMinor: 250 });
    expect(result.current.hasError).toBe(true);
    expect(result.current.expression).toBe('5/0');

    await rerender({ visible: true, initialMinor: 250 });
    expect(result.current.expression).toBe('2.5');
    expect(result.current.hasError).toBe(false);
    expect(result.current.liveResult).toBe(2.5);
  });
});
