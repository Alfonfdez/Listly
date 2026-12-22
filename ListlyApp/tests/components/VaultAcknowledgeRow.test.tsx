import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import VaultAcknowledgeRow from '../../src/components/VaultAcknowledgeRow';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { darkColors } from '../../src/constants/themes';
import { FONT_WEIGHT, TYPE_SCALE } from '../../src/constants/typography';
import { en } from '../../src/i18n/en';

function baseProps(overrides: Partial<Parameters<typeof VaultAcknowledgeRow>[0]> = {}) {
  return {
    acknowledged: false,
    onToggle: vi.fn(),
    ...overrides,
  };
}

describe('VaultAcknowledgeRow', () => {
  beforeEach(() => resetStub());

  it('renders an unchecked checkbox row with the warning label and text', async () => {
    const view = await render(<VaultAcknowledgeRow {...baseProps()} />);
    const row = view.getByLabelText(en.vault_unrecoverable_warning);

    expect(row.props.accessibilityRole).toBe('checkbox');
    expect(row.props.accessibilityState).toEqual({ checked: false });
    expect(within(row).getByText(en.vault_unrecoverable_warning)).toBeTruthy();
  });

  it('reports the checked state when acknowledged', async () => {
    const view = await render(<VaultAcknowledgeRow {...baseProps({ acknowledged: true })} />);
    const row = view.getByLabelText(en.vault_unrecoverable_warning);

    expect(row.props.accessibilityState).toEqual({ checked: true });
    expect(within(row).getByText(en.vault_unrecoverable_warning)).toBeTruthy();
  });

  it('calls onToggle when pressed', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<VaultAcknowledgeRow {...props} />);

    await user.press(view.getByLabelText(en.vault_unrecoverable_warning));
    expect(props.onToggle).toHaveBeenCalledTimes(1);
  });

  it('applies the row layout and warning text styles', async () => {
    const view = await render(<VaultAcknowledgeRow {...baseProps()} />);
    const row = view.getByLabelText(en.vault_unrecoverable_warning);
    const rowStyle = flattenStyle(row.props.style);
    const textStyle = flattenStyle(
      within(row).getByText(en.vault_unrecoverable_warning).props.style,
    );

    expect(rowStyle.flexDirection).toBe('row');
    expect(rowStyle.alignItems).toBe('center');
    expect(rowStyle.gap).toBe(8);
    expect(rowStyle.marginTop).toBe(14);
    expect(textStyle.color).toBe(darkColors.text);
    expect(textStyle.fontSize).toBe(TYPE_SCALE.label);
    expect(textStyle.fontWeight).toBe(FONT_WEIGHT.medium);
  });

  it('updates state and callbacks on rerender', async () => {
    const user = userEvent.setup();
    const first = baseProps();
    const view = await render(<VaultAcknowledgeRow {...first} />);

    const nextToggle = vi.fn();
    await view.rerender(
      <VaultAcknowledgeRow acknowledged onToggle={nextToggle} />,
    );
    const row = view.getByLabelText(en.vault_unrecoverable_warning);
    expect(row.props.accessibilityState).toEqual({ checked: true });

    await user.press(row);
    expect(first.onToggle).not.toHaveBeenCalled();
    expect(nextToggle).toHaveBeenCalledTimes(1);
  });
});
