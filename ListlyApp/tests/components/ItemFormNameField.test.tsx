import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react-native';
import ItemFormNameField from '../../src/components/ItemFormNameField';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { darkColors } from '../../src/constants/themes';
import { MAX_ITEM_NAME_LENGTH } from '../../src/constants/types';
import { en } from '../../src/i18n/en';

type Draft = Parameters<typeof ItemFormNameField>[0]['draft'];

function baseProps(overrides: Partial<Parameters<typeof ItemFormNameField>[0]> = {}) {
  const draft: Draft = {
    name: 'Tomates',
    onNameChange: vi.fn(),
    error: null,
  };
  return {
    draft,
    fieldLineHeight: 24,
    nameInputHeight: 60,
    ...overrides,
  };
}

describe('ItemFormNameField', () => {
  beforeEach(() => resetStub());

  it('renders the name value, label/placeholder and character counter', async () => {
    const view = await render(<ItemFormNameField {...baseProps()} />);
    expect(view.getByText(en.item_name_label)).toBeTruthy();
    expect(view.getByText(`7/${MAX_ITEM_NAME_LENGTH}`)).toBeTruthy();

    const input = view.getByLabelText(en.item_name_label);
    expect(input.props.value).toBe('Tomates');
    expect(input.props.placeholder).toBe(en.item_name_label);
  });

  it('forwards name changes through the single-line input wrapper', async () => {
    const props = baseProps();
    const view = await render(<ItemFormNameField {...props} />);
    const input = view.getByLabelText(en.item_name_label);

    fireEvent.changeText(input, 'Milk\nBread');
    expect(props.draft.onNameChange).toHaveBeenCalledWith('Milk Bread');
  });

  it('shows the localized validation error and error border when invalid', async () => {
    const props = baseProps({
      draft: { name: '', onNameChange: vi.fn(), error: 'item_name_required' },
    });
    const view = await render(<ItemFormNameField {...props} />);
    const input = view.getByLabelText(en.item_name_label);

    expect(view.getByText(en.item_name_required)).toBeTruthy();
    expect(flattenStyle(input.props.style).borderColor).toBe(darkColors.red);
  });

  it('uses the normal border and shows no error text when valid', async () => {
    const view = await render(<ItemFormNameField {...baseProps()} />);
    const input = view.getByLabelText(en.item_name_label);

    expect(view.queryByText(en.item_name_required)).toBeNull();
    expect(flattenStyle(input.props.style).borderColor).toBe(darkColors.border);
  });

  it('applies multiline props and the provided height/line-height styles', async () => {
    const props = baseProps({ fieldLineHeight: 26, nameInputHeight: 64 });
    const view = await render(<ItemFormNameField {...props} />);
    const input = view.getByLabelText(en.item_name_label);
    const style = flattenStyle(input.props.style);

    expect(input.props.multiline).toBe(true);
    expect(style.height).toBe(64);
    expect(style.lineHeight).toBe(26);
    expect(style.paddingVertical).toBe(10);
  });
});
