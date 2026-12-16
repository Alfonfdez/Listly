import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import EntityFormActions from '../../src/components/EntityFormActions';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { darkColors } from '../../src/constants/themes';

describe('EntityFormActions', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders an enabled submit button and invokes onSubmit', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn(async () => {});
    const view = await render(
      <EntityFormActions submitLabel="Save" canSubmit onSubmit={onSubmit} />,
    );

    const button = view.getByLabelText('Save');
    expect(button.props.accessibilityState).toEqual({ disabled: false });
    await user.press(button);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('disables submit and ignores presses when canSubmit is false', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn(async () => {});
    const view = await render(
      <EntityFormActions submitLabel="Save" canSubmit={false} onSubmit={onSubmit} />,
    );

    const button = view.getByLabelText('Save');
    expect(button.props.accessibilityState).toEqual({ disabled: true });
    await user.press(button);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('renders delete only with label and handler and forwards presses', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    const view = await render(
      <EntityFormActions
        submitLabel="Save"
        canSubmit
        onSubmit={vi.fn(async () => {})}
        deleteLabel="Delete list"
        onDelete={onDelete}
      />,
    );

    const deleteButton = view.getByLabelText('Delete list');
    expect(flattenStyle(deleteButton.props.style).borderColor).toBe(darkColors.red);
    await user.press(deleteButton);
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('omits delete when no handler is provided', async () => {
    const view = await render(
      <EntityFormActions
        submitLabel="Save"
        canSubmit
        onSubmit={vi.fn(async () => {})}
        deleteLabel="Delete list"
      />,
    );
    expect(view.queryByLabelText('Delete list')).toBeNull();
  });

  it('renders secondary actions with tones, callbacks and spacing', async () => {
    const user = userEvent.setup();
    const duplicate = vi.fn();
    const merge = vi.fn();
    const view = await render(
      <EntityFormActions
        submitLabel="Save"
        canSubmit
        onSubmit={vi.fn(async () => {})}
        deleteLabel="Delete list"
        onDelete={vi.fn()}
        secondaryActions={[
          { key: 'duplicate', label: 'Duplicate', onPress: duplicate },
          { key: 'merge', label: 'Merge', onPress: merge, tone: 'warning' },
        ]}
      />,
    );

    const duplicateButton = view.getByLabelText('Duplicate');
    const mergeButton = view.getByLabelText('Merge');
    expect(flattenStyle(duplicateButton.props.style).borderColor).toBe(darkColors.primary);
    expect(flattenStyle(mergeButton.props.style).borderColor).toBe(darkColors.warning);
    expect(flattenStyle(duplicateButton.props.style).marginTop).toBe(12);

    await user.press(duplicateButton);
    await user.press(mergeButton);
    expect(duplicate).toHaveBeenCalledTimes(1);
    expect(merge).toHaveBeenCalledTimes(1);
  });
});
