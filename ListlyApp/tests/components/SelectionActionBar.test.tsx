import { describe, expect, it, vi } from 'vitest';
import { render, fireEvent, within } from '@testing-library/react-native';
import { flattenStyle } from '../helpers/style';
import { resetStub, setConfig } from '../helpers/configStub';
import { resetFontScale, setFontScale } from '../helpers/dimensions';
import SelectionActionBar, {
  initialCompactSelectionBar,
  selectionBarNeedsCompact,
  selectionBarUsesStackedActions,
} from '../../src/components/SelectionActionBar';
import { TEXT_SIZES } from '../../src/constants/types';

function renderBar(overrides: Partial<React.ComponentProps<typeof SelectionActionBar>> = {}) {
  return render(
    <SelectionActionBar
      selectedCount={1}
      countLabel="1 selected"
      deleteLabel="Delete"
      cancelLabel="Cancel"
      onDelete={vi.fn()}
      onCancel={vi.fn()}
      {...overrides}
    />,
  );
}

describe('SelectionActionBar', () => {
  it('puts the selected count on its own row above the actions', async () => {
    const view = await renderBar();

    expect(view.getByTestId('selection-count')).toBeTruthy();
    expect(view.getByText('1 selected')).toBeTruthy();
    expect(view.getByTestId('selection-actions')).toBeTruthy();
  });

  it('keeps Delete first and the safe actions after it', async () => {
    const view = await renderBar({
      onPin: vi.fn(),
      pinLabel: 'Pin',
      pinAccessibilityLabel: 'Pin selection',
    });

    const actions = view.getByTestId('selection-actions');
    const labels = within(actions)
      .getAllByRole('button')
      .map(button => button.props.accessibilityLabel);
    expect(labels).toEqual(['Delete', 'Pin selection', 'Cancel']);
  });

  it('hides the pin button when onPin is not provided', async () => {
    const view = await renderBar();
    expect(view.queryByText('Pin')).toBeNull();
    expect(view.queryByText('star')).toBeNull();
  });

  it('shows the pin button when onPin is provided and calls it on press', async () => {
    const onPin = vi.fn();
    const view = await renderBar({
      onPin,
      pinLabel: 'Pin',
      pinIcon: 'star',
      pinAccessibilityLabel: 'Pin selection',
    });

    const button = view.getByLabelText('Pin selection');
    expect(button).toBeTruthy();
    expect(view.getByText('star')).toBeTruthy();

    fireEvent.press(button);
    expect(onPin).toHaveBeenCalledTimes(1);
  });

  it('disables the pin and delete buttons when nothing is selected', async () => {
    const onPin = vi.fn();
    const onDelete = vi.fn();
    const view = await renderBar({
      selectedCount: 0,
      onPin,
      onDelete,
      pinLabel: 'Pin',
      pinAccessibilityLabel: 'Pin selection',
    });

    const pin = view.getByLabelText('Pin selection');
    const del = view.getByLabelText('Delete');
    expect(pin.props.accessibilityState?.disabled).toBe(true);
    expect(del.props.accessibilityState?.disabled).toBe(true);

    fireEvent.press(pin);
    fireEvent.press(del);
    expect(onPin).not.toHaveBeenCalled();
    expect(onDelete).not.toHaveBeenCalled();
  });
});

describe('selection bar fit', () => {
  it('seeds the compact layout for narrow screens and large text', () => {
    expect(initialCompactSelectionBar(320, 1)).toBe(true);
    expect(initialCompactSelectionBar(375, 1.3)).toBe(true);
    expect(initialCompactSelectionBar(375, 1)).toBe(false);
  });

  it('keeps the natural layout while the buttons fit', () => {
    expect(selectionBarNeedsCompact(343, [96, 80, 88])).toBe(false);
  });

  it('asks for the compact layout when the buttons do not fit', () => {
    // German "Anheftung aufheben" on a 375px screen.
    expect(selectionBarNeedsCompact(343, [100, 160, 100])).toBe(true);
  });

  it('ignores the row until it has been measured', () => {
    expect(selectionBarNeedsCompact(0, [100, 100])).toBe(false);
  });

  it('stacks actions only above the large effective-scale threshold', () => {
    expect(selectionBarUsesStackedActions(TEXT_SIZES.medium, 1)).toBe(false);
    expect(selectionBarUsesStackedActions(TEXT_SIZES.large, 1)).toBe(false);
    expect(selectionBarUsesStackedActions(TEXT_SIZES.large, 1.3)).toBe(false);
    expect(selectionBarUsesStackedActions(TEXT_SIZES.large, 1.4)).toBe(true);
    expect(selectionBarUsesStackedActions(TEXT_SIZES.medium, 1.6)).toBe(true);
  });

  it('stacks compact actions vertically at very large effective scale', async () => {
    setConfig({ textSize: 'large' });
    setFontScale(1.4);
    const view = await renderBar({
      onPin: vi.fn(),
      pinLabel: 'Pin',
      pinIcon: 'star',
      pinAccessibilityLabel: 'Pin selection',
    });
    try {
      const actions = view.getByTestId('selection-actions');
      expect(flattenStyle(actions.props.style).flexDirection).toBe('column');
      const buttons = within(actions).getAllByRole('button');
      expect(buttons.map(button => button.props.accessibilityLabel)).toEqual([
        'Delete',
        'Pin selection',
        'Cancel',
      ]);
      for (const button of buttons) {
        const style = flattenStyle(button.props.style);
        expect(style.alignSelf).toBe('stretch');
        expect(style.flex).toBeUndefined();
      }
    } finally {
      view.unmount();
      resetFontScale();
      resetStub();
    }
  });
});
