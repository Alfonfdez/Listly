import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import EntityFormOutlineButton from '../../src/components/EntityFormOutlineButton';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import {
  BUTTON_BORDER_RADIUS,
  BUTTON_PADDING_VERTICAL,
} from '../../src/components/componentStyles';
import { FONT_WEIGHT } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof EntityFormOutlineButton>[0]> = {}) {
  return {
    label: 'Delete list',
    tone: 'danger' as const,
    marginTop: 28,
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('EntityFormOutlineButton', () => {
  beforeEach(() => resetStub());

  it('renders the label with button role and label and calls onPress', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<EntityFormOutlineButton {...props} />);
    const button = view.getByLabelText('Delete list');

    expect(button.props.accessibilityRole).toBe('button');
    expect(within(button).getByText('Delete list')).toBeTruthy();
    await user.press(button);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('applies the red border and text color for the danger tone', async () => {
    const view = await render(<EntityFormOutlineButton {...baseProps()} />);
    const button = view.getByLabelText('Delete list');
    const text = within(button).getByText('Delete list');

    expect(flattenStyle(button.props.style).borderColor).toBe(darkColors.red);
    expect(flattenStyle(text.props.style).color).toBe(darkColors.red);
  });

  it('applies primary and warning tone colors on rerender', async () => {
    const view = await render(
      <EntityFormOutlineButton {...baseProps({ label: 'Duplicate', tone: 'primary' })} />,
    );
    const primaryButton = view.getByLabelText('Duplicate');

    expect(flattenStyle(primaryButton.props.style).borderColor).toBe(darkColors.primary);
    expect(flattenStyle(within(primaryButton).getByText('Duplicate').props.style).color).toBe(darkColors.primary);

    await view.rerender(
      <EntityFormOutlineButton {...baseProps({ label: 'Merge', tone: 'warning' })} />,
    );
    const warningButton = view.getByLabelText('Merge');
    expect(flattenStyle(warningButton.props.style).borderColor).toBe(darkColors.warning);
    expect(flattenStyle(within(warningButton).getByText('Merge').props.style).color).toBe(darkColors.warning);
  });

  it('applies the marginTop prop and outlined button geometry', async () => {
    const view = await render(<EntityFormOutlineButton {...baseProps({ marginTop: 12 })} />);
    const style = flattenStyle(view.getByLabelText('Delete list').props.style);

    expect(style.marginTop).toBe(12);
    expect(style.borderWidth).toBe(1);
    expect(style.borderRadius).toBe(BUTTON_BORDER_RADIUS);
    expect(style.paddingVertical).toBe(BUTTON_PADDING_VERTICAL);
    expect(style.alignItems).toBe('center');
  });

  it('uses the semibold control label style and keeps the label press target', async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    const view = await render(
      <EntityFormOutlineButton {...baseProps({ label: 'Duplicate', tone: 'primary', onPress })} />,
    );
    const button = view.getByLabelText('Duplicate');
    const style = flattenStyle(within(button).getByText('Duplicate').props.style);

    expect(style.fontWeight).toBe(FONT_WEIGHT.semibold);
    await user.press(within(button).getByText('Duplicate'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
