import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import NumericFormatPicker from '../../src/components/NumericFormatPicker';
import { resetStub } from '../helpers/configStub';
import { ICONS } from '../../src/constants/icons';
import { en } from '../../src/i18n/en';

const OPTIONS: { label: string; value: 'EUR' | 'USD' }[] = [
  { label: 'Euro', value: 'EUR' },
  { label: 'Dollar', value: 'USD' },
];

function baseProps(
  overrides: Partial<Parameters<typeof NumericFormatPicker<'EUR' | 'USD'>>[0]> = {},
): Parameters<typeof NumericFormatPicker<'EUR' | 'USD'>>[0] {
  return {
    visible: true,
    title: 'Currency',
    icon: ICONS.cash,
    options: OPTIONS,
    selected: 'EUR',
    searchable: false,
    onSelect: vi.fn(),
    onClose: vi.fn(),
    ...overrides,
  };
}

describe('NumericFormatPicker', () => {
  beforeEach(() => resetStub());

  it('renders nothing while hidden', async () => {
    const view = await render(
      <NumericFormatPicker<'EUR' | 'USD'> {...baseProps({ visible: false })} />,
    );

    expect(view.queryByText('Currency')).toBeNull();
    expect(view.queryByText('Euro')).toBeNull();
  });

  it('renders title, options and localized Cancel/Select labels when visible', async () => {
    const view = await render(<NumericFormatPicker<'EUR' | 'USD'> {...baseProps()} />);

    expect(view.getByText('Currency')).toBeTruthy();
    expect(view.getByText('Euro')).toBeTruthy();
    expect(view.getByText('Dollar')).toBeTruthy();
    expect(view.getByLabelText(en.common_cancel)).toBeTruthy();
    expect(view.getByLabelText(en.common_select)).toBeTruthy();
  });

  it('shows the search field only when searchable and filters options by query', async () => {
    const user = userEvent.setup();
    const searchable = await render(
      <NumericFormatPicker<'EUR' | 'USD'> {...baseProps({ searchable: true })} />,
    );
    const input = searchable.getByPlaceholderText(en.common_search);
    expect(searchable.getByText('Dollar')).toBeTruthy();

    let scroll: ReturnType<typeof searchable.getByText> | null = searchable.getByText('Dollar');
    while (scroll && scroll.props.keyboardShouldPersistTaps === undefined) {
      scroll = scroll.parent;
    }
    let current: ReturnType<typeof searchable.getByText> | null = input;
    let insideScroll = false;
    while (current) {
      if (current === scroll) {
        insideScroll = true;
        break;
      }
      current = current.parent;
    }
    expect(insideScroll).toBe(false);

    await user.type(input, 'Dol');
    expect(searchable.queryByText('Euro')).toBeNull();
    expect(searchable.getByText('Dollar')).toBeTruthy();

    const plain = await render(<NumericFormatPicker<'EUR' | 'USD'> {...baseProps()} />);
    expect(plain.queryByPlaceholderText(en.common_search)).toBeNull();
  });

  it('clears the picker search without closing the modal', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const view = await render(
      <NumericFormatPicker<'EUR' | 'USD'>
        {...baseProps({ searchable: true, onClose })}
      />,
    );
    const input = view.getByPlaceholderText(en.common_search);
    await user.type(input, 'Dol');
    expect(view.queryByText('Euro')).toBeNull();
    expect(view.getByText('Dollar')).toBeTruthy();

    await user.press(view.getByLabelText(en.common_clear_search));
    expect(view.getByPlaceholderText(en.common_search).props.value).toBe('');
    expect(view.getByText('Euro')).toBeTruthy();
    expect(view.getByText('Dollar')).toBeTruthy();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('forwards selected option on confirm and cancel-only on close', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onClose = vi.fn();
    const view = await render(
      <NumericFormatPicker<'EUR' | 'USD'>
        {...baseProps({ onSelect, onClose })}
      />,
    );

    await user.press(view.getByText('Dollar'));
    await user.press(view.getByLabelText(en.common_select));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith('USD');
    expect(onClose).toHaveBeenCalledTimes(1);

    onSelect.mockClear();
    onClose.mockClear();
    await user.press(view.getByLabelText(en.common_cancel));
    expect(onSelect).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('disables confirm until a different option is picked and when returning to the original', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onClose = vi.fn();
    const view = await render(
      <NumericFormatPicker<'EUR' | 'USD'>
        {...baseProps({ onSelect, onClose })}
      />,
    );
    const select = () => view.getByLabelText(en.common_select);

    expect(select().props.accessibilityState?.disabled).toBe(true);
    await user.press(select());
    expect(onSelect).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();

    await user.press(view.getByText('Dollar'));
    expect(select().props.accessibilityState?.disabled).toBe(false);

    await user.press(view.getByText('Euro'));
    expect(select().props.accessibilityState?.disabled).toBe(true);
    await user.press(select());
    expect(onSelect).not.toHaveBeenCalled();

    await user.press(view.getByText('Dollar'));
    await user.press(select());
    expect(onSelect).toHaveBeenCalledWith('USD');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows the no-results state with the modal icon and disables confirm', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const view = await render(
      <NumericFormatPicker<'EUR' | 'USD'>
        {...baseProps({ searchable: true, onSelect })}
      />,
    );
    const input = view.getByPlaceholderText(en.common_search);

    await user.type(input, 'zzz');
    expect(view.queryByText('Euro')).toBeNull();
    expect(view.queryByText('Dollar')).toBeNull();
    expect(view.getByText(ICONS.cash)).toBeTruthy();
    expect(view.getByText(en.picker_no_results)).toBeTruthy();
    expect(view.getByText(en.picker_no_results_hint)).toBeTruthy();
    expect(view.getByLabelText(en.common_select).props.accessibilityState?.disabled).toBe(true);
    await user.press(view.getByLabelText(en.common_select));
    expect(onSelect).not.toHaveBeenCalled();

    await user.clear(input);
    expect(view.getByText('Euro')).toBeTruthy();
    expect(view.queryByText(en.picker_no_results)).toBeNull();
    expect(view.getByLabelText(en.common_select).props.accessibilityState?.disabled).toBe(true);
  });

  it('shows only the no-results message for a non-searchable picker with no options', async () => {
    const view = await render(
      <NumericFormatPicker<'EUR' | 'USD'>
        {...baseProps({ options: [], searchable: false })}
      />,
    );

    expect(view.getByText(en.picker_no_results)).toBeTruthy();
    expect(view.queryByText(en.picker_no_results_hint)).toBeNull();
    expect(view.getByLabelText(en.common_select).props.accessibilityState?.disabled).toBe(true);
  });

  it('updates visibility, title, options, selected value and callbacks on rerender', async () => {
    const user = userEvent.setup();
    const firstSelect = vi.fn();
    const firstClose = vi.fn();
    const secondSelect = vi.fn();
    const secondClose = vi.fn();
    const view = await render(
      <NumericFormatPicker<'EUR' | 'USD'>
        {...baseProps({ visible: false, onSelect: firstSelect, onClose: firstClose })}
      />,
    );
    expect(view.queryByText('Currency')).toBeNull();

    await view.rerender(
      <NumericFormatPicker<'EUR' | 'USD'>
        title="Decimal separator"
        icon={ICONS.numeric}
        options={[
          { label: 'Plain (1234.56)', value: 'EUR' },
          { label: 'Plain (1.234,56)', value: 'USD' },
        ]}
        selected="USD"
        onSelect={secondSelect}
        onClose={secondClose}
        visible
        searchable
      />,
    );
    expect(view.getByText('Decimal separator')).toBeTruthy();
    expect(view.queryByText('Euro')).toBeNull();
    expect(view.getByText('Plain (1.234,56)')).toBeTruthy();
    expect(view.getByPlaceholderText(en.common_search)).toBeTruthy();
    await user.press(view.getByText('Plain (1234.56)'));
    await user.press(view.getByLabelText(en.common_select));
    expect(firstSelect).not.toHaveBeenCalled();
    expect(firstClose).not.toHaveBeenCalled();
    expect(secondSelect).toHaveBeenCalledWith('EUR');
    expect(secondClose).toHaveBeenCalledTimes(1);

    await view.rerender(
      <NumericFormatPicker<'EUR' | 'USD'>
        {...baseProps({ visible: false, onSelect: secondSelect, onClose: secondClose })}
      />,
    );
    expect(view.queryByText('Currency')).toBeNull();
  });
});
