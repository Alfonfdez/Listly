import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react-native';
import SelectAllRow from '../../src/components/SelectAllRow';

describe('SelectAllRow', () => {
  it('shows the select-all label and count, and toggles', async () => {
    const onToggle = vi.fn();
    const view = await render(
      <SelectAllRow
        allSelected={false}
        countLabel="3 photos"
        selectAllLabel="Select all photos"
        deselectAllLabel="Deselect all"
        onToggle={onToggle}
      />,
    );

    expect(view.getByText('Select all photos')).toBeTruthy();
    expect(view.getByText('3 photos')).toBeTruthy();
    expect(view.getByTestId('select-all-row').props.accessibilityState).toMatchObject({ checked: false });

    await fireEvent.press(view.getByTestId('select-all-row'));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('switches to deselect when everything is selected', async () => {
    const view = await render(
      <SelectAllRow
        allSelected
        countLabel="3 photos"
        selectAllLabel="Select all photos"
        deselectAllLabel="Deselect all"
        onToggle={() => {}}
      />,
    );

    expect(view.getByText('Deselect all')).toBeTruthy();
    expect(view.getByTestId('select-all-row').props.accessibilityState).toMatchObject({ checked: true });
  });
});
