import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react-native';
import VaultUnlockFields from '../../src/components/VaultUnlockFields';
import { resetStub, setColors, setConfig } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { FIELD_BOX, fieldBorderColor } from '../../src/components/componentStyles';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { FONT_WEIGHT, TEXT_SIZE_SCALE, TYPE_SCALE } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';
import { en } from '../../src/i18n/en';

function baseProps(
  overrides: Partial<Parameters<typeof VaultUnlockFields>[0]> = {},
) {
  return {
    passphrase: '',
    onChangePassphrase: vi.fn(),
    wrongPassphrase: false,
    ...overrides,
  };
}

describe('VaultUnlockFields', () => {
  beforeEach(() => resetStub());

  it('renders the lock badge, title and hint', async () => {
    const view = await render(<VaultUnlockFields {...baseProps()} />);
    const glyph = view.getByText(ICONS.lockFilled);
    const badgeStyle = flattenStyle(glyph.parent?.props.style);
    const title = view.getByText(en.list_unlock_title);
    const hint = view.getByText(en.list_unlock_hint);

    expect(badgeStyle.width).toBe(72);
    expect(badgeStyle.height).toBe(72);
    expect(badgeStyle.borderRadius).toBe(36);
    expect(badgeStyle.backgroundColor).toBe(darkColors.surface);
    expect(badgeStyle.alignItems).toBe('center');
    expect(badgeStyle.justifyContent).toBe('center');
    expect(glyph.props.size).toBe(ICON_SIZES.hero);
    expect(glyph.props.color).toBe(darkColors.primary);

    const titleStyle = flattenStyle(title.props.style);
    expect(titleStyle.color).toBe(darkColors.text);
    expect(titleStyle.fontWeight).toBe(FONT_WEIGHT.bold);
    expect(titleStyle.fontSize).toBe(TYPE_SCALE.heading);

    const hintStyle = flattenStyle(hint.props.style);
    expect(hintStyle.color).toBe(darkColors.textSecondary);
    expect(hintStyle.fontWeight).toBe(FONT_WEIGHT.medium);
    expect(hintStyle.fontSize).toBe(TYPE_SCALE.label);
    expect(hintStyle.textAlign).toBe('center');
  });

  it('renders the secure passphrase input with label, placeholder and change forwarding', async () => {
    const onChange = vi.fn();
    const view = await render(
      <VaultUnlockFields {...baseProps({ passphrase: 'abc', onChangePassphrase: onChange })} />,
    );
    const input = view.getByLabelText(en.vault_passphrase_label);

    expect(input.props.value).toBe('abc');
    expect(input.props.placeholder).toBe(en.vault_passphrase_label);
    expect(input.props.placeholderTextColor).toBe(darkColors.textSecondary);
    expect(input.props.secureTextEntry).toBe(true);
    expect(input.props.autoCapitalize).toBe('none');
    input.props.onChangeText('secret');
    expect(onChange).toHaveBeenCalledWith('secret');
  });

  it('applies field surface geometry and toggles invalid border/error with wrongPassphrase', async () => {
    const valid = await render(<VaultUnlockFields {...baseProps()} />);
    const validInput = valid.getByLabelText(en.vault_passphrase_label);
    const validStyle = flattenStyle(validInput.props.style);

    expect(validStyle.alignSelf).toBe('stretch');
    expect(validStyle.backgroundColor).toBe(darkColors.background);
    expect(validStyle.color).toBe(darkColors.text);
    expect(validStyle.fontSize).toBe(TYPE_SCALE.control);
    expect(validStyle.borderColor).toBe(fieldBorderColor(darkColors, false));
    expect(validStyle.borderWidth).toBe(FIELD_BOX.borderWidth);
    expect(validStyle.borderRadius).toBe(FIELD_BOX.borderRadius);
    expect(validStyle.paddingHorizontal).toBe(FIELD_BOX.paddingHorizontal);
    expect(validStyle.paddingVertical).toBe(FIELD_BOX.paddingVertical);
    expect(validStyle.marginTop).toBe(4);
    expect(valid.queryByText(en.vault_wrong_passphrase)).toBeNull();

    const invalid = await render(
      <VaultUnlockFields {...baseProps({ wrongPassphrase: true })} />,
    );
    const invalidInput = invalid.getByLabelText(en.vault_passphrase_label);
    expect(flattenStyle(invalidInput.props.style).borderColor).toBe(
      fieldBorderColor(darkColors, true),
    );
    expect(invalid.getByText(en.vault_wrong_passphrase)).toBeTruthy();
  });

  it('uses active theme colors and configured text-size scaling', async () => {
    setConfig({ textSize: 'large' });
    setColors({
      background: '#101010',
      surface: '#303030',
      primary: '#30A0F0',
      text: '#F0F0F0',
      textSecondary: '#B0B0B0',
      border: '#404040',
      red: '#F87171',
    });
    const view = await render(<VaultUnlockFields {...baseProps({ wrongPassphrase: true })} />);
    const title = view.getByText(en.list_unlock_title);
    const hint = view.getByText(en.list_unlock_hint);
    const input = view.getByLabelText(en.vault_passphrase_label);
    const glyph = view.getByText(ICONS.lockFilled);
    const inputStyle = flattenStyle(input.props.style);

    expect(flattenStyle(title.props.style).color).toBe('#F0F0F0');
    expect(flattenStyle(title.props.style).fontSize).toBe(
      Math.round(TYPE_SCALE.heading * TEXT_SIZE_SCALE.large),
    );
    expect(flattenStyle(hint.props.style).color).toBe('#B0B0B0');
    expect(flattenStyle(hint.props.style).fontSize).toBe(
      Math.round(TYPE_SCALE.label * TEXT_SIZE_SCALE.large),
    );
    expect(inputStyle.backgroundColor).toBe('#101010');
    expect(inputStyle.color).toBe('#F0F0F0');
    expect(inputStyle.fontSize).toBe(Math.round(TYPE_SCALE.control * TEXT_SIZE_SCALE.large));
    expect(inputStyle.borderColor).toBe('#F87171');
    expect(flattenStyle(glyph.parent?.props.style).backgroundColor).toBe('#303030');
    expect(glyph.props.color).toBe('#30A0F0');
  });

  it('updates passphrase value and wrongPassphrase error on rerender', async () => {
    const props = baseProps();
    const view = await render(<VaultUnlockFields {...props} />);
    expect(view.getByLabelText(en.vault_passphrase_label).props.value).toBe('');

    await view.rerender(
      <VaultUnlockFields
        passphrase="typed"
        onChangePassphrase={props.onChangePassphrase}
        wrongPassphrase
      />,
    );
    const input = view.getByLabelText(en.vault_passphrase_label);

    expect(input.props.value).toBe('typed');
    expect(view.getByText(en.vault_wrong_passphrase)).toBeTruthy();
    expect(flattenStyle(input.props.style).borderColor).toBe(fieldBorderColor(darkColors, true));
    expect(flattenStyle(input.props.style).marginTop).toBe(4);

    await view.rerender(
      <VaultUnlockFields
        passphrase="typed"
        onChangePassphrase={props.onChangePassphrase}
        wrongPassphrase={false}
      />,
    );
    expect(view.queryByText(en.vault_wrong_passphrase)).toBeNull();
    expect(flattenStyle(view.getByLabelText(en.vault_passphrase_label).props.style).borderColor).toBe(
      fieldBorderColor(darkColors, false),
    );
  });
});
