import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import { PickerRow } from '../../src/components/PickerModal';

describe('PickerRow', () => {
  it('allows labels and descriptions to wrap across lines at large text', async () => {
    const view = await render(
      <PickerRow
        label="Copy items to another list"
        description="Moves this list's items into another list and deletes this one"
        onPress={() => {}}
        accessibilityLabel="Copy items to another list"
      />,
    );

    expect(view.getByText('Copy items to another list').props.numberOfLines).toBe(2);
    expect(
      view.getByText("Moves this list's items into another list and deletes this one").props.numberOfLines,
    ).toBe(4);
  });
});
