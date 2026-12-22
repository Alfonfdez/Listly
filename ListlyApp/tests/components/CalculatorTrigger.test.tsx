import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react-native';
import CalculatorTrigger from '../../src/components/CalculatorTrigger';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { FIELD_HEIGHT } from '../../src/constants/layout';
import { HIT_SLOP_LARGE } from '../../src/components/componentStyles';

describe('CalculatorTrigger', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders the field variant as a square button and fires onPress', async () => {
    const onPress = vi.fn();
    const view = await render(<CalculatorTrigger onPress={onPress} />);
    const button = view.getByLabelText('Open calculator');
    const style = flattenStyle(button.props.style);

    expect(style.height).toBe(FIELD_HEIGHT);
    expect(style.width).toBe(FIELD_HEIGHT);

    await fireEvent.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('renders the inline variant as a small icon with a large hit area', async () => {
    const onPress = vi.fn();
    const view = await render(<CalculatorTrigger variant="inline" onPress={onPress} />);
    const button = view.getByLabelText('Open calculator');
    const style = flattenStyle(button.props.style);

    expect(style.width).toBe(20);
    expect(style.height).toBe(20);
    expect(button.props.hitSlop).toBe(HIT_SLOP_LARGE);

    await fireEvent.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
