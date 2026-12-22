import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import DetailTitleRow from '../../src/components/DetailTitleRow';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { darkColors } from '../../src/constants/themes';
import { HIT_SLOP } from '../../src/components/componentStyles';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { FONT_WEIGHT } from '../../src/constants/typography';

function baseProps(overrides: Partial<Parameters<typeof DetailTitleRow>[0]> = {}) {
  return {
    icon: 'cart-outline' as const,
    color: '#22D3EE',
    name: 'Groceries',
    editAccessibilityLabel: 'Edit list',
    onEdit: vi.fn(),
    ...overrides,
  };
}

describe('DetailTitleRow', () => {
  beforeEach(() => resetStub());

  it('renders the icon badge and two-line ellipsized name', async () => {
    const view = await render(<DetailTitleRow {...baseProps()} />);
    const badge = view.getByTestId('entity-icon-badge');
    expect(flattenStyle(badge.props.style).backgroundColor).toBe('#22D3EE');

    const name = view.getByText('Groceries');
    expect(name.props.numberOfLines).toBe(2);
    expect(name.props.ellipsizeMode).toBe('tail');
    expect(flattenStyle(name.props.style).color).toBe(darkColors.text);
  });

  it('applies heading font scaling and bold flex name style', async () => {
    const view = await render(<DetailTitleRow {...baseProps()} />);
    const style = flattenStyle(view.getByText('Groceries').props.style);

    expect(style.flex).toBe(1);
    expect(style.fontWeight).toBe(FONT_WEIGHT.bold);
    expect(style.fontSize).toBeGreaterThan(0);
  });

  it('renders the edit button and calls onEdit when pressed', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<DetailTitleRow {...props} />);
    const button = view.getByLabelText('Edit list');

    expect(button.props.accessibilityRole).toBe('button');
    await user.press(button);
    expect(props.onEdit).toHaveBeenCalledTimes(1);
  });

  it('applies title row layout and edit button padding styles', async () => {
    const view = await render(<DetailTitleRow {...baseProps()} />);
    const name = view.getByText('Groceries');
    const row = flattenStyle(name.parent?.props.style);
    const edit = view.getByLabelText('Edit list');

    expect(row.flexDirection).toBe('row');
    expect(row.alignItems).toBe('center');
    expect(row.gap).toBe(12);
    expect(flattenStyle(edit.props.style).padding).toBe(6);
  });

  it('forwards hitSlop and renders the edit icon', async () => {
    const view = await render(<DetailTitleRow {...baseProps()} />);
    const button = view.getByLabelText('Edit list');

    expect(button.props.hitSlop).toEqual(HIT_SLOP);
    const icon = within(button).getByText(ICONS.edit);
    expect(icon.props.size).toBe(ICON_SIZES.md);
    expect(icon.props.color).toBe(darkColors.text);
  });
});
