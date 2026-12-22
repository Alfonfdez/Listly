import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import SelectSearchHeader from '../../src/components/SelectSearchHeader';
import { resetStub } from '../helpers/configStub';
import { ICONS } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';
import { en } from '../../src/i18n/en';

function baseProps(overrides: Partial<Parameters<typeof SelectSearchHeader>[0]> = {}) {
  return {
    selectMode: false,
    showSelect: true,
    searchActive: false,
    onToggleSelect: vi.fn(),
    onToggleSearch: vi.fn(),
    ...overrides,
  };
}

describe('SelectSearchHeader', () => {
  beforeEach(() => resetStub());

  it('renders the search action and toggles search when inactive', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<SelectSearchHeader {...props} />);
    const search = view.getByLabelText(en.common_search);
    const icon = within(search).getByText(ICONS.search);

    expect(search.props.accessibilityRole).toBe('button');
    expect(icon.props.color).toBe(darkColors.text);
    await user.press(search);
    expect(props.onToggleSearch).toHaveBeenCalledTimes(1);
  });

  it('shows the close icon and label while search is active', async () => {
    const user = userEvent.setup();
    const props = baseProps({ searchActive: true });
    const view = await render(<SelectSearchHeader {...props} />);
    const close = view.getByLabelText(en.common_close);
    const icon = within(close).getByText(ICONS.closeFilled);

    expect(view.queryByLabelText(en.common_search)).toBeNull();
    expect(icon.props.color).toBe(darkColors.primary);
    await user.press(close);
    expect(props.onToggleSearch).toHaveBeenCalledTimes(1);
  });

  it('shows and forwards the select toggle only when enabled', async () => {
    const user = userEvent.setup();
    const hidden = await render(<SelectSearchHeader {...baseProps({ showSelect: false })} />);
    expect(hidden.queryByLabelText(en.select_enter_mode)).toBeNull();

    const props = baseProps();
    const view = await render(<SelectSearchHeader {...props} />);
    await user.press(view.getByLabelText(en.select_enter_mode));
    expect(props.onToggleSelect).toHaveBeenCalledTimes(1);
  });
});
