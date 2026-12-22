import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import DetailEditButton from '../../src/components/DetailEditButton';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { HIT_SLOP } from '../../src/components/componentStyles';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof DetailEditButton>[0]> = {}) {
  return {
    accessibilityLabel: 'Edit list',
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('DetailEditButton', () => {
  beforeEach(() => resetStub());

  it('renders the edit icon with button role/label and calls onPress', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<DetailEditButton {...props} />);
    const button = view.getByLabelText('Edit list');

    expect(button.props.accessibilityRole).toBe('button');
    expect(within(button).getByText(ICONS.edit)).toBeTruthy();
    await user.press(button);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('applies 6px padding and the shared hit slop', async () => {
    const view = await render(<DetailEditButton {...baseProps()} />);
    const button = view.getByLabelText('Edit list');

    expect(flattenStyle(button.props.style).padding).toBe(6);
    expect(button.props.hitSlop).toBe(HIT_SLOP);
  });

  it('uses the medium edit icon in the theme text color', async () => {
    const view = await render(<DetailEditButton {...baseProps()} />);
    const icon = within(view.getByLabelText('Edit list')).getByText(ICONS.edit);

    expect(icon.props.size).toBe(ICON_SIZES.md);
    expect(icon.props.color).toBe(darkColors.text);
  });

  it('keeps the button icon-only with no visible label text', async () => {
    const view = await render(<DetailEditButton {...baseProps()} />);
    const button = view.getByLabelText('Edit list');

    expect(within(button).queryByText('Edit list')).toBeNull();
  });

  it('updates accessibility label and callback on rerender', async () => {
    const user = userEvent.setup();
    const firstPress = vi.fn();
    const secondPress = vi.fn();
    const view = await render(
      <DetailEditButton {...baseProps({ onPress: firstPress })} />,
    );

    await view.rerender(
      <DetailEditButton accessibilityLabel="Edit collection" onPress={secondPress} />,
    );
    const button = view.getByLabelText('Edit collection');

    expect(view.queryByLabelText('Edit list')).toBeNull();
    expect(within(button).getByText(ICONS.edit)).toBeTruthy();
    await user.press(button);
    expect(firstPress).not.toHaveBeenCalled();
    expect(secondPress).toHaveBeenCalledTimes(1);
  });
});
