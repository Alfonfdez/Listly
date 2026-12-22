import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import SearchClearButton from '../../src/components/SearchClearButton';
import { resetStub, setColors } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { HIT_SLOP } from '../../src/components/componentStyles';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';
import { en } from '../../src/i18n/en';

describe('SearchClearButton', () => {
  beforeEach(() => resetStub());

  it('renders the clear icon, label, role and hit slop', async () => {
    const view = await render(<SearchClearButton onClear={vi.fn()} />);
    const button = view.getByLabelText(en.common_clear_search);
    const icon = within(button).getByText(ICONS.closeCircle);

    expect(button.props.accessibilityRole).toBe('button');
    expect(button.props.hitSlop).toBe(HIT_SLOP);
    expect(icon.props.size).toBe(ICON_SIZES.md);
    expect(icon.props.color).toBe(darkColors.textSecondary);
  });

  it('calls onClear when pressed', async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    const view = await render(<SearchClearButton onClear={onClear} />);

    await user.press(view.getByLabelText(en.common_clear_search));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('applies custom size/style and updates theme colors on rerender', async () => {
    const view = await render(
      <SearchClearButton onClear={vi.fn()} size={ICON_SIZES.sm} style={{ marginLeft: 4 }} />,
    );
    const button = view.getByLabelText(en.common_clear_search);
    const icon = within(button).getByText(ICONS.closeCircle);

    expect(icon.props.size).toBe(ICON_SIZES.sm);
    expect(flattenStyle(button.props.style).marginLeft).toBe(4);

    setColors({ textSecondary: '#B0B0B0' });
    await view.rerender(
      <SearchClearButton onClear={vi.fn()} size={ICON_SIZES.sm} style={{ marginLeft: 4 }} />,
    );
    const updatedIcon = within(view.getByLabelText(en.common_clear_search)).getByText(ICONS.closeCircle);
    expect(updatedIcon.props.color).toBe('#B0B0B0');
  });
});
