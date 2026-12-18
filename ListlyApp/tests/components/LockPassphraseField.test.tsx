import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react-native';
import LockPassphraseField from '../../src/components/LockPassphraseField';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { FIELD_BOX } from '../../src/components/componentStyles';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof LockPassphraseField>[0]> = {}) {
  return {
    label: 'Passphrase',
    value: '',
    onChangeText: vi.fn(),
    invalid: false,
    placeholder: undefined,
    ...overrides,
  };
}

describe('LockPassphraseField', () => {
  beforeEach(() => resetStub());

  it('renders labeled secure input with value and forwards text changes', async () => {
    const props = baseProps({ value: 'secret1' });
    const view = await render(<LockPassphraseField {...props} />);
    const input = view.getByLabelText('Passphrase');

    expect(view.getByText('Passphrase')).toBeTruthy();
    expect(input.props.value).toBe('secret1');
    expect(input.props.secureTextEntry).toBe(true);
    expect(input.props.autoCapitalize).toBe('none');
    fireEvent.changeText(input, 'secret2');
    expect(props.onChangeText).toHaveBeenCalledWith('secret2');
  });

  it('uses the normal border when valid and red border when invalid', async () => {
    const view = await render(<LockPassphraseField {...baseProps()} />);
    expect(flattenStyle(view.getByLabelText('Passphrase').props.style).borderColor).toBe(
      darkColors.border,
    );

    await view.rerender(<LockPassphraseField {...baseProps({ invalid: true })} />);
    expect(flattenStyle(view.getByLabelText('Passphrase').props.style).borderColor).toBe(
      darkColors.red,
    );
  });

  it('forwards an optional placeholder with secondary color and omits it otherwise', async () => {
    const view = await render(
      <LockPassphraseField {...baseProps({ placeholder: 'At least 8 characters' })} />,
    );
    const input = view.getByLabelText('Passphrase');
    expect(input.props.placeholder).toBe('At least 8 characters');
    expect(input.props.placeholderTextColor).toBe(darkColors.textSecondary);

    await view.rerender(<LockPassphraseField {...baseProps()} />);
    expect(view.getByLabelText('Passphrase').props.placeholder).toBeUndefined();
  });

  it('applies the field box geometry, theme colors, control font size and top margin', async () => {
    const view = await render(<LockPassphraseField {...baseProps()} />);
    const input = view.getByLabelText('Passphrase');
    const style = flattenStyle(input.props.style);
    const fieldStyle = flattenStyle(input.parent?.props.style);

    expect(style.borderWidth).toBe(FIELD_BOX.borderWidth);
    expect(style.borderRadius).toBe(FIELD_BOX.borderRadius);
    expect(style.paddingHorizontal).toBe(FIELD_BOX.paddingHorizontal);
    expect(style.paddingVertical).toBe(FIELD_BOX.paddingVertical);
    expect(style.backgroundColor).toBe(darkColors.background);
    expect(style.color).toBe(darkColors.text);
    expect(typeof style.fontSize).toBe('number');
    expect(fieldStyle.marginTop).toBe(12);
  });

  it('updates value, invalid state, placeholder and callback on rerender', async () => {
    const firstChange = vi.fn();
    const secondChange = vi.fn();
    const view = await render(
      <LockPassphraseField {...baseProps({ onChangeText: firstChange })} />,
    );

    await view.rerender(
      <LockPassphraseField
        label="Confirm passphrase"
        value="new-secret"
        onChangeText={secondChange}
        invalid
        placeholder="Repeat it"
      />,
    );
    const input = view.getByLabelText('Confirm passphrase');

    expect(input.props.value).toBe('new-secret');
    expect(input.props.placeholder).toBe('Repeat it');
    expect(flattenStyle(input.props.style).borderColor).toBe(darkColors.red);
    fireEvent.changeText(input, 'changed');
    expect(firstChange).not.toHaveBeenCalled();
    expect(secondChange).toHaveBeenCalledWith('changed');
  });
});
