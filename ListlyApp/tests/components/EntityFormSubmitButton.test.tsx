import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import EntityFormSubmitButton from '../../src/components/EntityFormSubmitButton';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import {
  BUTTON_BORDER_RADIUS,
  BUTTON_PADDING_VERTICAL,
  DISABLED_OPACITY,
} from '../../src/components/componentStyles';
import { FONT_WEIGHT } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof EntityFormSubmitButton>[0]> = {}) {
  return {
    label: 'Save',
    canSubmit: true,
    onSubmit: vi.fn(async () => {}),
    ...overrides,
  };
}

describe('EntityFormSubmitButton', () => {
  beforeEach(() => resetStub());

  it('renders the label with button role/label and invokes onSubmit', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<EntityFormSubmitButton {...props} />);
    const button = view.getByLabelText('Save');

    expect(button.props.accessibilityRole).toBe('button');
    expect(within(button).getByText('Save')).toBeTruthy();
    await user.press(button);
    expect(props.onSubmit).toHaveBeenCalledTimes(1);
  });

  it('applies primary background, background label, submit geometry and enabled state', async () => {
    const view = await render(<EntityFormSubmitButton {...baseProps()} />);
    const button = view.getByLabelText('Save');
    const style = flattenStyle(button.props.style);
    const label = within(button).getByText('Save');

    expect(style.backgroundColor).toBe(darkColors.primary);
    expect(style.marginTop).toBe(16);
    expect(style.borderRadius).toBe(BUTTON_BORDER_RADIUS);
    expect(style.paddingVertical).toBe(BUTTON_PADDING_VERTICAL);
    expect(style.alignItems).toBe('center');
    expect(flattenStyle(label.props.style).color).toBe(darkColors.background);
    expect(button.props.accessibilityState).toEqual({ disabled: false });
  });

  it('blocks presses and applies disabled state/opacity when cannot submit', async () => {
    const user = userEvent.setup();
    const props = baseProps({ canSubmit: false });
    const view = await render(<EntityFormSubmitButton {...props} />);
    const button = view.getByLabelText('Save');

    expect(button.props.accessibilityState).toEqual({ disabled: true });
    expect(flattenStyle(button.props.style).opacity).toBe(DISABLED_OPACITY);
    await user.press(button);
    expect(props.onSubmit).not.toHaveBeenCalled();
  });

  it('uses semibold control text styling for the label', async () => {
    const view = await render(<EntityFormSubmitButton {...baseProps()} />);
    const labelStyle = flattenStyle(within(view.getByLabelText('Save')).getByText('Save').props.style);

    expect(labelStyle.fontWeight).toBe(FONT_WEIGHT.semibold);
    expect(typeof labelStyle.fontSize).toBe('number');
  });

  it('updates label, enabled state and callback on rerender', async () => {
    const user = userEvent.setup();
    const firstPress = vi.fn(async () => {});
    const secondPress = vi.fn(async () => {});
    const view = await render(
      <EntityFormSubmitButton
        label="Saving"
        canSubmit={false}
        onSubmit={firstPress}
      />,
    );

    await view.rerender(
      <EntityFormSubmitButton
        label="Save changes"
        canSubmit
        onSubmit={secondPress}
      />,
    );
    const button = view.getByLabelText('Save changes');

    expect(view.queryByLabelText('Saving')).toBeNull();
    expect(button.props.accessibilityState).toEqual({ disabled: false });
    expect(flattenStyle(button.props.style).opacity).not.toBe(DISABLED_OPACITY);
    await user.press(button);
    expect(firstPress).not.toHaveBeenCalled();
    expect(secondPress).toHaveBeenCalledTimes(1);
  });
});
