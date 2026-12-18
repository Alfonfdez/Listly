import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import BatchActionButton from '../../src/components/BatchActionButton';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ICONS } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';
import { PILL_RADIUS } from '../../src/components/componentStyles';

function baseProps(overrides: Partial<Parameters<typeof BatchActionButton>[0]> = {}) {
  return {
    icon: ICONS.completeAll,
    label: 'All',
    accessibilityLabel: 'Complete all',
    disabled: false,
    tone: 'primary' as const,
    stacked: false,
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('BatchActionButton', () => {
  beforeEach(() => resetStub());

  it('renders the icon and single-line label and calls onPress', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<BatchActionButton {...props} />);
    const button = view.getByLabelText('Complete all');
    const text = within(button).getByText('All');

    expect(button.props.accessibilityRole).toBe('button');
    expect(within(button).getByText(ICONS.completeAll)).toBeTruthy();
    expect(text.props.numberOfLines).toBe(1);
    await user.press(button);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('blocks presses and uses the secondary color when disabled', async () => {
    const user = userEvent.setup();
    const props = baseProps({ disabled: true });
    const view = await render(<BatchActionButton {...props} />);
    const button = view.getByLabelText('Complete all');
    const icon = within(button).getByText(ICONS.completeAll);
    const text = within(button).getByText('All');

    expect(button.props.accessibilityState).toMatchObject({ disabled: true });
    expect(icon.props.color).toBe(darkColors.textSecondary);
    expect(flattenStyle(text.props.style).color).toBe(darkColors.textSecondary);
    await user.press(button);
    expect(props.onPress).not.toHaveBeenCalled();
  });

  it('uses primary and danger tone colors with the shared border color', async () => {
    const view = await render(<BatchActionButton {...baseProps()} />);
    const primaryButton = view.getByLabelText('Complete all');

    expect(flattenStyle(primaryButton.props.style).borderColor).toBe(darkColors.border);
    expect(within(primaryButton).getByText(ICONS.completeAll).props.color).toBe(darkColors.primary);
    expect(flattenStyle(within(primaryButton).getByText('All').props.style).color).toBe(darkColors.primary);

    await view.rerender(
      <BatchActionButton
        {...baseProps({
          icon: ICONS.clearCompleted,
          label: 'Clear',
          accessibilityLabel: 'Clear completed',
          tone: 'danger',
        })}
      />,
    );
    const dangerButton = view.getByLabelText('Clear completed');
    expect(within(dangerButton).getByText(ICONS.clearCompleted).props.color).toBe(darkColors.red);
    expect(flattenStyle(within(dangerButton).getByText('Clear').props.style).color).toBe(darkColors.red);
  });

  it('uses the shared pill and bulk-action geometry by default', async () => {
    const view = await render(<BatchActionButton {...baseProps()} />);
    const style = flattenStyle(view.getByLabelText('Complete all').props.style);

    expect(style.flex).toBe(1);
    expect(style.minWidth).toBe(0);
    expect(style.justifyContent).toBe('center');
    expect(style.paddingHorizontal).toBe(6);
    expect(style.paddingVertical).toBe(6);
    expect(style.borderWidth).toBe(1);
    expect(style.flexDirection).toBe('row');
    expect(style.alignItems).toBe('center');
    expect(style.gap).toBe(6);
    expect(style.flexBasis).toBeUndefined();
  });

  it('wraps with a wider basis when stacked', async () => {
    const view = await render(<BatchActionButton {...baseProps({ stacked: true })} />);
    const style = flattenStyle(view.getByLabelText('Complete all').props.style);

    expect(style.flexBasis).toBe('42%');
    expect(style.flexGrow).toBe(1);
    expect(style.flex).toBe(1);
    expect(style.borderRadius).toBe(PILL_RADIUS);
  });
});
