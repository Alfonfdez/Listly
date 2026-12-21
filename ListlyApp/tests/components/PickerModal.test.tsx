import { describe, expect, it } from 'vitest';
import { Text } from 'react-native';
import { render } from '@testing-library/react-native';
import { PickerModal, PickerRow } from '../../src/components/PickerModal';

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

describe('PickerModal', () => {
  it('keeps row presses active while the search keyboard is open', async () => {
    const view = await render(
      <PickerModal visible title="Currency" onClose={() => {}}>
        <Text>Euro</Text>
      </PickerModal>,
    );

    let current: ReturnType<typeof view.getByText> | null = view.getByText('Euro');
    let persistTaps: unknown;
    while (current) {
      if (current.props.keyboardShouldPersistTaps !== undefined) {
        persistTaps = current.props.keyboardShouldPersistTaps;
        break;
      }
      current = current.parent;
    }
    expect(persistTaps).toBe('handled');
    expect(view.getByText('Euro')).toBeTruthy();
  });
});
