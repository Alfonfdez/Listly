import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, within } from '@testing-library/react-native';
import ItemRowEditButton from '../../src/components/ItemRowEditButton';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ALPHA_SELECTED, HIT_SLOP } from '../../src/components/componentStyles';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';
import { withAlpha } from '../../src/utils/color';

describe('ItemRowEditButton', () => {
  beforeEach(() => resetStub());

  it('renders the edit icon with button role/label and calls onPress', async () => {
    const onPress = vi.fn();
    const view = await render(<ItemRowEditButton onPress={onPress} />);
    const button = view.getByLabelText('Edit item');

    expect(button.props.accessibilityRole).toBe('button');
    expect(within(button).getByText(ICONS.edit)).toBeTruthy();
    fireEvent.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('applies the 30px circular centered geometry and selected primary tint', async () => {
    const view = await render(<ItemRowEditButton onPress={vi.fn()} />);
    const style = flattenStyle(view.getByLabelText('Edit item').props.style);

    expect(style.width).toBe(30);
    expect(style.height).toBe(30);
    expect(style.borderRadius).toBe(15);
    expect(style.alignItems).toBe('center');
    expect(style.justifyContent).toBe('center');
    expect(style.backgroundColor).toBe(withAlpha(darkColors.primary, ALPHA_SELECTED));
  });

  it('uses the primary edit icon color and extra-small icon size', async () => {
    const view = await render(<ItemRowEditButton onPress={vi.fn()} />);
    const icon = within(view.getByLabelText('Edit item')).getByText(ICONS.edit);

    expect(icon.props.size).toBe(ICON_SIZES.xs);
    expect(icon.props.color).toBe(darkColors.primary);
  });

  it('forwards the shared hit slop and keeps the button icon-only', async () => {
    const view = await render(<ItemRowEditButton onPress={vi.fn()} />);
    const button = view.getByLabelText('Edit item');

    expect(button.props.hitSlop).toBe(HIT_SLOP);
    expect(within(button).queryByText('Edit item')).toBeNull();
  });

  it('invokes only the updated callback after rerender', async () => {
    const firstPress = vi.fn();
    const secondPress = vi.fn();
    const view = await render(<ItemRowEditButton onPress={firstPress} />);

    await view.rerender(<ItemRowEditButton onPress={secondPress} />);
    fireEvent.press(view.getByLabelText('Edit item'));
    expect(firstPress).not.toHaveBeenCalled();
    expect(secondPress).toHaveBeenCalledTimes(1);
  });
});
