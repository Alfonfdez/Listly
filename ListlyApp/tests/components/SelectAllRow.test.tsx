import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react-native';
import { flattenStyle } from '../helpers/style';
import { resetStub, setConfig } from '../helpers/configStub';
import { resetFontScale, setFontScale } from '../helpers/dimensions';
import SelectAllRow from '../../src/components/SelectAllRow';

describe('SelectAllRow', () => {
  beforeEach(() => {
    resetStub();
    resetFontScale();
  });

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

  it('stacks the label above the count at very large effective scale', async () => {
    setConfig({ textSize: 'large' });
    setFontScale(1.4);
    const view = await render(
      <SelectAllRow
        allSelected={false}
        countLabel="18 items"
        selectAllLabel="Seleccionar todo"
        deselectAllLabel="Deseleccionar todo"
        onToggle={() => {}}
      />,
    );
    try {
      const label = view.getByText('Seleccionar todo');
      expect(label.props.numberOfLines).toBe(2);
      expect(flattenStyle(label.props.style).alignSelf).toBe('stretch');
      const content = flattenStyle(label.parent?.props.style);
      expect(content.flexDirection).toBe('column');
      expect(content.alignItems).toBe('flex-start');
      expect(view.getByText('18 items')).toBeTruthy();
    } finally {
      view.unmount();
      resetFontScale();
    }
  });
});
