import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react-native';
import ConfirmTextField from '../../src/components/settings/ConfirmTextField';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { FIELD_BOX } from '../../src/components/componentStyles';
import { FONT_WEIGHT } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof ConfirmTextField>[0]> = {}) {
  return {
    hint: 'Type DELETE to confirm',
    value: '',
    onChangeText: vi.fn(),
    placeholder: 'DELETE',
    editable: true,
    ...overrides,
  };
}

describe('ConfirmTextField', () => {
  beforeEach(() => resetStub());

  it('renders the hint and input placeholder/value and forwards text changes', async () => {
    const props = baseProps({ value: 'DEL' });
    const view = await render(<ConfirmTextField {...props} />);
    const input = view.getByLabelText('Type DELETE to confirm');

    expect(view.getByText('Type DELETE to confirm')).toBeTruthy();
    expect(input.props.value).toBe('DEL');
    expect(input.props.placeholder).toBe('DELETE');
    fireEvent.changeText(input, 'DELETE');
    expect(props.onChangeText).toHaveBeenCalledWith('DELETE');
  });

  it('applies field surface, theme text color, control font size and FIELD_BOX input geometry', async () => {
    const view = await render(<ConfirmTextField {...baseProps()} />);
    const style = flattenStyle(view.getByLabelText('Type DELETE to confirm').props.style);

    expect(style.backgroundColor).toBe(darkColors.background);
    expect(style.borderColor).toBe(darkColors.border);
    expect(style.color).toBe(darkColors.text);
    expect(typeof style.fontSize).toBe('number');
    expect(style.borderWidth).toBe(FIELD_BOX.borderWidth);
    expect(style.borderRadius).toBe(FIELD_BOX.borderRadius);
    expect(style.paddingHorizontal).toBe(FIELD_BOX.paddingHorizontal);
    expect(style.paddingVertical).toBe(FIELD_BOX.paddingVertical);
  });

  it('renders a centered medium-weight secondary hint with field spacing', async () => {
    const view = await render(<ConfirmTextField {...baseProps()} />);
    const hint = view.getByText('Type DELETE to confirm');
    const hintStyle = flattenStyle(hint.props.style);
    const fieldStyle = flattenStyle(hint.parent?.props.style);

    expect(hintStyle.color).toBe(darkColors.textSecondary);
    expect(hintStyle.fontWeight).toBe(FONT_WEIGHT.medium);
    expect(hintStyle.textAlign).toBe('center');
    expect(fieldStyle.marginTop).toBe(12);
    expect(fieldStyle.gap).toBe(8);
  });

  it('disables editing when editable is false', async () => {
    const view = await render(<ConfirmTextField {...baseProps({ editable: false })} />);
    expect(view.getByLabelText('Type DELETE to confirm').props.editable).toBe(false);
  });

  it('updates value, placeholder, editable state and callback on rerender', async () => {
    const firstChange = vi.fn();
    const secondChange = vi.fn();
    const view = await render(
      <ConfirmTextField {...baseProps({ onChangeText: firstChange, editable: false })} />,
    );

    await view.rerender(
      <ConfirmTextField
        hint="Confirm reset"
        value="RESET"
        onChangeText={secondChange}
        placeholder="RESET"
        editable
      />,
    );
    const input = view.getByLabelText('Confirm reset');

    expect(input.props.value).toBe('RESET');
    expect(input.props.placeholder).toBe('RESET');
    expect(input.props.editable).toBe(true);
    fireEvent.changeText(input, 'RESET2');
    expect(firstChange).not.toHaveBeenCalled();
    expect(secondChange).toHaveBeenCalledWith('RESET2');
  });
});
